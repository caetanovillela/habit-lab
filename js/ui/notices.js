// Avisos: o fim do timer e os hábitos com horário. Com o app aberto, ele mesmo avisa. Com o app fechado quem avisa é o serviço da pasta push/,
// que recebe daqui a agenda pronta (hora e texto) e só entrega. Sem `pushUrl` em config.js, os avisos saem apenas com o app aberto.
import { pushUrl } from '../config.js';
import * as R from '../core/rules.js';
import { local } from '../core/store.js';
import { reminders, due } from '../core/notices.js';
import { KINDS, kindOf } from '../core/kinds.js';
import { t, lang, timeText } from '../core/i18n.js';
import { icon } from '../art/icons.js';
import { toast } from './dom.js';
import { session } from './focus.js';

const can = () => 'Notification' in window;
export const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export const installed = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
export const allowed = () => can() && Notification.permission === 'granted';
const prefs = () => ({ timer: true, habits: true, ...local.get('notices', {}) });
/** Os avisos deste tipo ('timer' ou 'habits') estão valendo neste aparelho? */
export const noticeOn = (kind) => allowed() && prefs()[kind];

// ---------- o que cada aviso diz ----------
export function timerText(app, s) {
  if (s.kind === 'break') return { title: t('Pausa encerrada'), body: t('A câmara está pronta para outra rodada.') };
  const kind = kindOf(s.cat);
  return { title: kind === 'livre' ? t('Deu o tempo: {0} min de foco', s.min) : t('Deu o tempo: {0} min de {1}', s.min, t(KINDS[kind].name)), body: t('{0} terminou. Abra para receber {1} moedas.', app.monsterName(), R.focusReward(s.min)) };
}
function habitText(app, r) {
  const names = r.habits.map((h) => h.name), at = timeText(r.time);
  return names.length === 1 ? { title: names[0], body: t('Deu {0}. {1} está esperando.', at, app.monsterName()) } : { title: t('{0} hábitos às {1}', names.length, at), body: names.join(', ') };
}

/** Mostra já, por este aparelho. O fim do timer fica na tela até a pessoa tocar. */
export async function show(title, { body, tag, url = './' }) {
  if (!allowed()) return;
  const timer = tag === 'timer', opt = { body, tag, icon: 'icons/eye-192.png', badge: 'icons/badge.png', data: { url }, requireInteraction: timer, vibrate: timer ? [400, 150, 400, 150, 800] : [200, 100, 200] };
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.showNotification(title, opt); else Object.assign(new Notification(title, opt), { onclick: () => focus() }); } catch { /* sem permissão do sistema */ }
}
export const timerDone = (app, s) => { if (document.hidden && noticeOn('timer')) { const x = timerText(app, s); show(x.title, { body: x.body, tag: 'timer', url: './#focus' }); } };

// ---------- lembretes com o app aberto ----------
let seen = Date.now(), list = [], made = null;
export function remind(app) {
  const now = Date.now(), { docs } = app.store;
  if (made?.docs !== docs || made.today !== app.today) { made = { docs, today: app.today }; list = reminders(docs, app.today, 2); }
  const from = seen;
  seen = now;
  for (const r of due(list, from, now)) {
    const x = habitText(app, r);
    if (!document.hidden) toast(`${x.title}. ${timeText(r.time)}`);
    if (noticeOn('habits') && !linked(app)) show(x.title, { body: x.body, tag: `h-${r.day}-${r.time}`, url: './#home' });
  }
}

// ---------- ligação com o serviço ----------
const KEY = 'push';
const state = () => local.get(KEY, {});
/** Este aparelho já está ligado ao serviço com esta conta? */
const linked = (app) => { const s = state(); return !!s.sub && s.room === app.store.docs.profile.push?.v; };
/** Endereço que só diz se há foco rodando: é o que a automação do iPhone consulta para bloquear os apps. */
export const blockUrl = (app) => { const s = state(); return pushUrl && s.bell && s.room === app.store.docs.profile.push?.v ? `${pushUrl}/foco/${s.bell}` : ''; };
export const bell = (app) => (blockUrl(app) ? state().bell : '');
const device = () => { let d = local.get('device'); if (!d) local.set('device', d = crypto.randomUUID()); return d; };
const call = (path, method, body) => fetch(`${pushUrl}${path}`, { method, body: body && JSON.stringify(body), headers: body && { 'Content-Type': 'application/json' } }).then(async (r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
const digest = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i); return `${s.length}.${h >>> 0}`; };
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function subscribe() {
  if (!allowed() || !('serviceWorker' in navigator)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg?.pushManager) return null;
  const { key } = await call('/chave', 'GET'), have = await reg.pushManager.getSubscription();
  if (have && local.get('pushKey') === key) return have.toJSON();
  await have?.unsubscribe();
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) });
  local.set('pushKey', key);
  return sub.toJSON();
}

let timer = 0, busy = false;
/** Manda a agenda ao serviço quando ela muda. Pode ser chamada à vontade. `wait` junta mudanças seguidas num envio só. */
export function syncNotices(app, wait = 1200) {
  if (!pushUrl || !app.store.space) return;
  clearTimeout(timer);
  timer = setTimeout(() => push(app), wait);
}
async function push(app) {
  const { store } = app;
  if (busy) return syncNotices(app);
  if (!store.space || !store.docs.profile.starter || (store.cloud && !store.ready)) return;
  const was = state(), wants = allowed() || store.docs.profile.blocker?.v;
  if (!wants && !was.room) return;
  busy = true;
  try {
    // O endereço secreto da agenda é da conta: todos os aparelhos dela dividem o mesmo.
    let room = store.docs.profile.push?.v;
    if (!room) { room = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); store.apply([{ doc: 'profile', key: 'push', value: { v: room } }]); }
    if (was.room && was.room !== room) await call(`/a/${was.room}?device=${device()}`, 'DELETE').catch(() => {});
    const s = session(app), p = prefs(), sub = was.room === room && was.sub && Date.now() - was.at < 864e5 && was.allowed === allowed() ? was.sub : await subscribe().catch(() => null);
    const body = {
      device: device(), lang, sub, timer: p.timer, habits: p.habits,
      run: s && s.paused == null ? { at: s.end, block: s.kind !== 'break', ...timerText(app, s) } : null,
      list: reminders(store.docs, app.today).map((r) => ({ at: r.at, tag: `h-${r.day}-${r.time}`, ...habitText(app, r) })),
    };
    const print = digest(JSON.stringify(body));
    if (was.print === print && was.room === room && Date.now() - was.at < 864e5) return;
    const { bell: b } = await call(`/a/${room}`, 'PUT', body), first = !was.bell;
    local.set(KEY, { room, bell: b, sub, print, at: Date.now(), allowed: allowed() });
    if (first) app.render();
  } catch (e) { console.warn('Serviço de avisos fora do ar', e); clearTimeout(timer); timer = setTimeout(() => push(app), 60000); } finally { busy = false; }
}
/** Saiu da conta: este aparelho para de receber os avisos dela. */
export function leaveNotices() { const s = state(); local.del(KEY); if (pushUrl && s.room) call(`/a/${s.room}?device=${device()}`, 'DELETE').catch(() => {}); }
/** Quando o celular consultou o foco pela última vez, ou 0. */
export const blockSeen = (app) => { const s = state(); return blockUrl(app) ? call(`/a/${s.room}`, 'GET').then((r) => r.seen || 0) : Promise.resolve(0); };
export const ring = (to, name) => (pushUrl && to ? call(`/chamar/${to}`, 'POST', { name }).catch(() => {}) : undefined);

// ---------- permissão ----------
/** Precisa vir de um toque. Devolve true se os avisos ficaram ligados. */
export async function askNotices(app, { quiet = false } = {}) {
  if (!can()) { if (!quiet) toast(ios() ? t('No iPhone, os avisos só funcionam com o app na Tela de Início: no Safari, Compartilhar e "Adicionar à Tela de Início".') : t('Este navegador não mostra avisos.')); return false; }
  local.set('asked', true);
  const r = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (!quiet || r === 'granted') toast(r === 'granted' ? t('Avisos ligados.') : t('Os avisos estão bloqueados. Libere o Habit Lab nas configurações de notificação do aparelho.'));
  if (r === 'granted') syncNotices(app, 0);
  app.render();
  return r === 'granted';
}
/** Na primeira vez que o timer ou um horário é usado, pergunta uma vez só. */
export const askOnce = (app) => { if (can() && Notification.permission === 'default' && !local.get('asked')) askNotices(app, { quiet: true }); };

// ---------- cartão da tela Conta ----------
export function noticesCard() {
  const p = prefs(), row = (id, name) => `<label class="switch"><input type="checkbox" data-input="notice" data-kind="${id}"${p[id] ? ' checked' : ''}><span></span>${name}</label>`;
  const body = !can() ? `<p class="hint">${ios() ? t('No iPhone, os avisos só funcionam com o app na Tela de Início: no Safari, Compartilhar e "Adicionar à Tela de Início".') : t('Este navegador não mostra avisos.')}</p>`
    : Notification.permission === 'denied' ? `<p class="hint">${t('Os avisos estão bloqueados. Libere o Habit Lab nas configurações de notificação do aparelho.')}</p>`
      : !allowed() ? `<p class="hint">${t('Receba um aviso quando o timer acabar e na hora dos hábitos com horário.')}</p><button class="btn" data-act="notices">${icon('sino')}${t('Ligar avisos')}</button>`
        : `${row('timer', t('Fim do timer'))}${row('habits', t('Hábitos com horário'))}${pushUrl ? '' : `<p class="hint">${t('Por enquanto os avisos só saem com o app aberto, mesmo em segundo plano.')}</p>`}<button class="btn paper" data-act="notice-test">${t('Testar aviso')}</button>`;
  return `<div class="card" data-key="avisos"><h2>${t('Avisos')}</h2>${body}</div>`;
}

export const noticeActions = {
  notices: (app) => askNotices(app),
  notice: (app, d, el) => { local.set('notices', { ...prefs(), [d.kind]: el.checked }); syncNotices(app); app.render(); },
  'notice-test': async (app) => {
    const s = state(), x = { title: t('Aviso de teste'), body: t('É assim que {0} vai chamar você.', app.monsterName()) };
    if (linked(app)) { try { await call(`/a/${s.room}/teste`, 'POST', { device: device(), ...x }); return toast(t('Enviado. Pode sair do app: ele chega em alguns segundos.')); } catch { /* mostra por aqui mesmo */ } }
    show(x.title, { body: x.body, tag: 'teste' });
  },
};
