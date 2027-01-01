// Amigos e foco em conjunto. Só quem escolhe um nome aqui aparece para alguém: antes disso nada é publicado.
import * as R from '../core/rules.js';
import * as F from '../core/friends.js';
import { local, GUEST } from '../core/store.js';
import { newId } from '../core/state.js';
import { KINDS, kindOf } from '../core/kinds.js';
import { t } from '../core/i18n.js';
import { icon } from '../art/icons.js';
import { PART, SLOTS, BASE, lookOf, partThumb } from '../art/monster.js';
import { esc, dialog, confirmBox, toast, buzz } from './dom.js';
import { play } from './sound.js';
import { session, prefs, begin, clock } from './focus.js';
import { bell, ring } from './notices.js';

const SITE = 'https://caetanovillela.github.io/habit-lab/';
const blank = () => ({ space: null, links: null, people: {}, rooms: [], off: false, stops: {} });
let net = blank();
const meOf = (app) => app.store.space;
const nick = (app) => app.store.docs.profile.nick?.v;
const code = (app) => app.store.docs.profile.code?.v;
const ready = (app) => !!(nick(app) && code(app));
const online = (app) => !!app.cloud?.auth && app.store.space !== GUEST;

/** O visual vem de outra pessoa: só passa o que é peça conhecida e cor de verdade. */
function safeLook(look) {
  return Object.fromEntries(Object.entries(SLOTS).map(([slot, s]) => {
    const e = look?.[slot], ok = e && Object.hasOwn(PART, e.v) && PART[e.v].kind === s.kind;
    return [slot, { v: ok ? e.v : `${BASE}-${s.kind}`, dye: ok && /^#[0-9a-f]{6}$/i.test(e.dye || '') ? e.dye : null }];
  }));
}
const face = (look) => `<span class="pic">${partThumb(safeLook(look).head.v)}</span>`;

// ---------- dados ----------
const friends = (app) => (net.links || []).filter((l) => l.ok).map((l) => F.otherOf(l, meOf(app)));
const person = (app, uid) => { const p = net.people[uid]; return { uid, name: p?.name || net.links?.find((l) => l.ids.includes(uid))?.names?.[uid] || t('Amigo'), look: p?.look, level: p?.level, run: p?.run, bell: p?.bell }; };
export const waitingCount = (app) => (net.links || []).filter((l) => !l.ok && l.from !== meOf(app)).length;

/** Liga e desliga as escutas conforme a conta aberta. Chamada a cada mudança dos dados. */
export function syncFriends(app) {
  const want = online(app) && app.store.cloud && app.store.ready && ready(app) ? app.store.space : null;
  if (net.space !== want) {
    Object.values(net.stops).forEach((f) => f());
    net = { ...blank(), space: want };
    if (want) {
      const fail = () => { net.off = true; app.render(); };
      net.stops.links = app.cloud.watchMine('friends', want, (list) => { net.links = list; net.off = false; watchPeople(app); app.render(); }, fail);
      net.stops.rooms = app.cloud.watchMine('rooms', want, (list) => gotRooms(app, list), () => {});
    }
  }
  if (want) publish(app);
}
function watchPeople(app) {
  const now = friends(app);
  for (const uid of now) net.stops[uid] ||= app.cloud.watch(`people/${uid}`, (p) => { net.people[uid] = p; app.render(); });
  for (const uid of Object.keys(net.people)) if (!now.includes(uid)) { net.stops[uid]?.(); delete net.stops[uid]; delete net.people[uid]; }
}

let waiting = 0;
function publish(app) {
  clearTimeout(waiting);
  waiting = setTimeout(async () => {
    const uid = net.space, s = session(app);
    if (!uid || uid !== app.store.space) return;
    const run = s && s.kind !== 'break' && s.paused == null ? { cat: kindOf(s.cat), end: s.end } : null;
    const card = { name: nick(app), look: lookOf(app.store.docs), level: R.wallet(app.store.docs).level, bell: bell(app), run }, print = JSON.stringify(card);
    if (local.get(`card:${uid}`) === print) return;
    try { await app.cloud.put(`people/${uid}`, { ...card, at: Date.now() }); local.set(`card:${uid}`, print); } catch { /* sem conexão ou regras antigas: tenta na próxima mudança */ }
  }, 900);
}

// ---------- sala ----------
const roomOf = (app) => { const id = session(app)?.room || app.ui.room; return id ? net.rooms.find((r) => r.id === id) || null : null; };
const nameIn = (app, r, uid) => r.people?.[uid]?.name?.slice(0, 24) || person(app, uid).name;
const others = (app, r, state) => r.ids.filter((id) => id !== meOf(app) && (!state || F.seat(r, id) === state));
const sit = (app, r, value) => app.cloud.patch(`rooms/${r.id}`, { [`people.${meOf(app)}`]: value });
const mySeat = (app) => ({ name: nick(app), look: lookOf(app.store.docs), in: Date.now() });

function gotRooms(app, list) {
  const me = meOf(app), was = roomOf(app);
  net.rooms = list.filter((r) => F.roomState(r) !== 'over' || r.id === session(app)?.room);
  for (const r of list) if (r.host === me && F.roomState(r) === 'over' && Date.now() - (r.end || r.at) > 60000) app.cloud.drop(`rooms/${r.id}`).catch(() => {});
  const now = roomOf(app);
  if (app.ui.room && !now) { app.ui.room = null; if (was && !session(app)) toast(t('A sala foi fechada.')); }
  if (now && was) for (const uid of others(app, now)) {
    const a = F.seat(was, uid), b = F.seat(now, uid);
    if (a !== b && b === 'in') { toast(t('{0} entrou na sala.', nameIn(app, now, uid))); play('pulse'); } else if (a === 'in' && b === 'out') toast(t('{0} saiu da sala.', nameIn(app, now, uid)));
  }
  if (now && !session(app)) enterRun(app, now);
  app.render();
}
/** A sala começou: o timer de cada um corre até a mesma hora. Quem chega depois ganha pelos minutos que pegou. */
function enterRun(app, r) {
  if (F.roomState(r) !== 'on' || F.seat(r, meOf(app)) !== 'in') return;
  const late = Date.now() - r.start > 60000, min = late ? Math.floor((r.end - Date.now()) / 60000) : r.min;
  app.ui.room = null;
  play('lever'); buzz(60);
  begin(app, { kind: 'focus', cat: kindOf(r.cat), min, start: r.start, end: r.end, room: r.id });
  Object.assign(app.ui, { screen: 'focus' });
}
async function openRoom(app, uids) {
  const p = prefs(), me = meOf(app), id = newId(), ids = [me, ...uids].slice(0, F.MAX_ROOM);
  app.ui.room = id;
  app.ui.screen = 'focus';
  try {
    await app.cloud.put(`rooms/${id}`, { host: me, ids, cat: p.kind, min: p.min, start: null, end: null, at: Date.now(), people: { [me]: mySeat(app) } });
    uids.forEach((uid) => ring(person(app, uid).bell, nick(app)));
    play('lever');
  } catch { app.ui.room = null; toast(t('Não consegui abrir a sala. Confira a internet e tente de novo.'), 'bad'); }
  app.render();
  scrollTo(0, 0);
}
/** Para a tela de foco: os monstros dos amigos que estão na sala comigo, e os nomes. */
export function mates(app) {
  const r = roomOf(app);
  return r ? others(app, r, 'in').map((uid) => ({ uid, name: nameIn(app, r, uid), look: safeLook(r.people[uid].look) })) : [];
}
export const inRoom = (app) => (session(app) ? null : roomOf(app));
/** Encerrou antes: os outros continuam. */
export function leaveRun(app, s) { const r = s.room && net.rooms.find((x) => x.id === s.room); if (r) sit(app, r, { ...mySeat(app), out: Date.now() }).catch(() => {}); }

export function lobby(app, r) {
  const me = meOf(app), host = r.host === me, K = KINDS[kindOf(r.cat)], here = others(app, r, 'in').length;
  const row = (uid) => { const s = F.seat(r, uid); return `<li data-key="p-${uid}" class="${s}">${face(uid === me ? lookOf(app.store.docs) : r.people?.[uid]?.look || person(app, uid).look)}<b>${uid === me ? t('Você') : esc(nameIn(app, r, uid))}</b><small>${{ in: t('na sala'), called: t('chamando…'), out: t('não vem') }[s]}</small></li>`; };
  return `<h1>${t('Sala de foco')}</h1>
    <div class="digits">${[...clock(r.min * 60000)].map((c) => `<span${c === ':' ? ' class="sep"' : ''}>${c}</span>`).join('')}</div>
    ${K.pose || r.cat === 'trabalho' ? `<p class="hint">${icon(K.icon)} ${t(K.name)}</p>` : ''}
    <ul class="seats">${[me, ...others(app, r)].map(row).join('')}</ul>
    ${host ? `<button class="btn big wide" data-act="room-start"${here ? '' : ' aria-disabled="true"'}>${here ? t('Começar juntos') : t('Esperando alguém entrar')}</button><button class="btn quiet" data-act="room-leave">${t('Fechar a sala')}</button>`
      : `<p class="lead">${t('{0} vai dar a partida.', esc(nameIn(app, r, r.host)))}</p><button class="btn quiet" data-act="room-leave">${t('Sair da sala')}</button>`}`;
}

/** O chamado de um amigo, por cima de qualquer tela. */
export function callCard(app) {
  if (!net.space || session(app) || app.ui.room) return '';
  const r = F.calls(net.rooms, meOf(app), friends(app))[0];
  if (!r) return '';
  const left = r.end ? Math.floor((r.end - Date.now()) / 60000) : r.min;
  return `<aside class="call" data-key="call-${r.id}" role="alert">${face(r.people?.[r.host]?.look)}<p><b>${t('{0} está chamando para focar', esc(nameIn(app, r, r.host)))}</b><small>${kindOf(r.cat) === 'livre' ? '' : `${t(KINDS[kindOf(r.cat)].name)}, `}${r.end ? t('mais {0} min', left) : t('{0} minutos', r.min)}</small></p>
    <div class="row"><button class="btn slim quiet" data-act="call-no" data-id="${r.id}">${t('Agora não')}</button><button class="btn slim" data-act="call-yes" data-id="${r.id}">${t('Entrar na sala')}</button></div></aside>`;
}

// ---------- tela ----------
export function friendsView(app) {
  const top = `<div class="head back-head"><button class="back" data-act="go" data-to="focus" aria-label="${t('Voltar')}">${icon('volta')}</button><h1>${t('Amigos')}</h1></div>`, wrap = (html) => `<section class="page narrow friends-page">${top}${html}</section>`;
  if (app.store.space === GUEST) return wrap(`<div class="empty"><p>${t('Para focar com amigos, cada um precisa de uma conta. Seu progresso de visitante vai junto.')}</p><button class="btn" data-act="auth" data-mode="up">${t('Criar conta')}</button></div>`);
  if (!ready(app)) return wrap(`<form class="card form" data-submit="nick"><h2>${t('Como seus amigos vão ver você?')}</h2><label class="field">${t('Seu nome')}<input name="nick" required maxlength="24" autocomplete="nickname" value="${esc(nick(app) || '')}"></label><p class="hint">${t('Só quem você aceitar vê seu nome, seu monstro, seu nível e quando você está em foco. Hábitos, metas e registros continuam só seus.')}</p><button class="btn">${t('Continuar')}</button></form>`);
  if (net.off) return wrap(`<div class="empty"><p>${t('A parte de amigos ainda não foi ligada neste site.')}</p></div>`);
  const me = meOf(app), list = net.links || [], asks = list.filter((l) => !l.ok && l.from !== me), sent = list.filter((l) => !l.ok && l.from === me), mine = friends(app).map((uid) => person(app, uid)).sort((a, b) => a.name.localeCompare(b.name));
  const live = (p) => p.run?.end > Date.now();
  return wrap(`
    ${asks.length ? `<div class="card"><h2>${t('Querem ser seus amigos')}</h2><ul class="people">${asks.map((l) => { const uid = l.from; return `<li data-key="a-${l.id}"><b>${esc(person(app, uid).name)}</b><div class="row"><button class="btn slim quiet" data-act="friend-drop" data-id="${l.id}">${t('Recusar')}</button><button class="btn slim" data-act="friend-yes" data-id="${l.id}">${t('Aceitar')}</button></div></li>`; }).join('')}</ul></div>` : ''}
    ${mine.length ? `<ul class="people cards">${mine.map((p) => `<li data-key="f-${p.uid}">${face(p.look)}<button class="who" data-act="friend-edit" data-id="${p.uid}"><b>${esc(p.name)}</b><small>${live(p) ? `<span class="live">${t('Em foco por mais {0} min', Math.max(1, Math.ceil((p.run.end - Date.now()) / 60000)))}</span>` : p.level ? t('Nível {0}', Number(p.level) || 1) : ''}</small></button><button class="btn slim soft" data-act="friend-call" data-id="${p.uid}"${live(p) ? ' disabled' : ''}>${t('Chamar')}</button></li>`).join('')}</ul>` : ''}
    <div class="card"><h2>${mine.length ? t('Adicionar outro amigo') : t('Adicionar um amigo')}</h2><form class="task-add" data-submit="friend-add"><input name="code" required maxlength="80" placeholder="${t('Código do amigo')}" aria-label="${t('Código do amigo')}" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"><button class="btn" aria-label="${t('Enviar pedido')}">${icon('mais')}</button></form>
      ${sent.length ? `<ul class="people sent">${sent.map((l) => `<li data-key="s-${l.id}"><small>${t('Pedido enviado. Falta a pessoa aceitar.')}</small><button class="btn slim quiet" data-act="friend-drop" data-id="${l.id}">${t('Cancelar')}</button></li>`).join('')}</ul>` : ''}</div>
    <div class="card my-code"><h2>${t('Seu código')}</h2><p class="code-big">${F.showCode(code(app))}</p><div class="row"><button class="btn" data-act="code-share">${icon('enviar')}${t('Mandar para alguém')}</button><button class="btn paper" data-act="code-copy">${icon('copiar')}${t('Copiar')}</button></div><p class="hint">${t('Você aparece como {0}.', `<b>${esc(nick(app))}</b>`)} <button class="link" data-act="nick-edit">${t('Mudar nome')}</button></p></div>`);
}

async function add(app, text) {
  const c = F.readCode(text), me = meOf(app);
  if (!c) return toast(t('O código tem 8 letras e números, como {0}.', 'K7PM-3XQA'), 'bad');
  if (c === code(app)) return toast(t('Esse código é o seu. Mande para o seu amigo.'));
  try {
    const uid = (await app.cloud.read(`codes/${c}`))?.uid;
    if (!uid) return toast(t('Esse código não existe. Confira as letras.'), 'bad');
    const have = net.links?.find((l) => l.ids.includes(uid));
    if (have?.ok) return toast(t('Vocês já são amigos.'));
    if (have && have.from !== me) return friendActions['friend-yes'](app, { id: have.id });
    if (have) return toast(t('Pedido enviado. Falta a pessoa aceitar.'));
    await app.cloud.put(`friends/${F.pairId(me, uid)}`, { ids: F.pairOf(me, uid), from: me, ok: false, names: { [me]: nick(app) }, at: Date.now() });
    toast(t('Pedido enviado. Falta a pessoa aceitar.'));
    return true;
  } catch { toast(t('Não deu certo. Confira a internet e tente de novo.'), 'bad'); }
}

/** Chegou por um link de convite: guarda o código até a conta estar pronta. */
export const invited = (c) => { if (F.readCode(c)) local.set('invite', F.readCode(c)); };
let inviting = false;
export async function useInvite(app) {
  const c = local.get('invite');
  if (!c || inviting || app.mode() !== 'main' || document.querySelector('dialog[open]')) return;
  if (!net.space || net.links === null) { if (app.ui.invited !== c) { app.ui.invited = c; app.ui.screen = 'friends'; app.render(); } return; }
  inviting = true;
  local.del('invite');
  await add(app, c);
  inviting = false;
}

const invitation = (app) => t('{0} quer focar com você no Habit Lab. Crie sua conta e adicione o código {1}:', nick(app), F.showCode(code(app)));
const pickFriends = (app) => {
  const mine = friends(app).map((uid) => person(app, uid)), p = prefs();
  const d = dialog(`<form method="dialog" class="form"><div class="dlg-head"><h2>${t('Focar com amigos')}</h2><button type="button" class="x" data-close="" aria-label="${t('Fechar')}">${icon('fechar')}</button></div>
    <p>${p.kind === 'livre' ? t('{0} minutos', p.min) : t('{0} de {1}', t('{0} minutos', p.min), t(KINDS[p.kind].name))}. ${t('Todos começam e terminam juntos.')}</p>
    <div class="friend-pick">${mine.map((x) => `<label><input type="checkbox" name="f" value="${x.uid}"><span>${face(x.look)}<b>${esc(x.name)}</b></span></label>`).join('')}</div>
    <p class="error" role="alert" hidden></p><div class="row end"><button type="button" class="btn quiet" data-manage>${t('Ver amigos')}</button><button class="btn">${t('Chamar')}</button></div></form>`, { cls: 'small' });
  const f = d.querySelector('form'), err = d.querySelector('.error');
  d.querySelector('[data-manage]').onclick = () => { d.close(); app.ui.screen = 'friends'; app.render(); };
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const uids = new FormData(f).getAll('f');
    if (!uids.length || uids.length >= F.MAX_ROOM) { err.textContent = uids.length ? t('Cabem até {0} amigos na sala.', F.MAX_ROOM - 1) : t('Escolha pelo menos um amigo.'); err.hidden = false; return; }
    d.close();
    openRoom(app, uids);
  });
};

async function saveNick(app, name) {
  const c = code(app) || F.newCode();
  try {
    if (!code(app)) await app.cloud.put(`codes/${c}`, { uid: meOf(app) });
    app.store.apply([{ doc: 'profile', key: 'nick', value: { v: name } }, ...(code(app) ? [] : [{ doc: 'profile', key: 'code', value: { v: c } }])]);
  } catch (e) { toast(e?.code === 'permission-denied' ? t('A parte de amigos ainda não foi ligada neste site.') : t('Não deu certo. Confira a internet e tente de novo.'), 'bad'); }
}

export const friendActions = {
  /** Da câmara: quem já tem amigos escolhe na hora; quem não tem vai para a tela de amigos. */
  'focus-together': (app) => { if (net.space && friends(app).length) return pickFriends(app); app.ui.screen = 'friends'; app.render(); scrollTo(0, 0); },
  nick: (app, form) => { const v = form.get('nick').trim(); if (v) return saveNick(app, v); },
  'nick-edit': (app) => {
    const d = dialog(`<form method="dialog" class="form"><h2>${t('Seu nome')}</h2><label class="field">${t('Nome')}<input name="n" required maxlength="24" value="${esc(nick(app))}" autocomplete="nickname"></label><div class="row end"><button type="button" class="btn quiet" data-close="">${t('Cancelar')}</button><button class="btn">${t('Salvar')}</button></div></form>`, { cls: 'small' }), f = d.querySelector('form');
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = f.elements.n.value.trim(); if (v) { saveNick(app, v); d.close(); } });
  },
  'code-copy': async (app) => { try { await navigator.clipboard.writeText(F.showCode(code(app))); toast(t('Código copiado.')); } catch { toast(F.showCode(code(app))); } },
  'code-share': async (app) => {
    const url = `${SITE}#amigo=${code(app)}`, text = invitation(app);
    if (!navigator.share) { try { await navigator.clipboard.writeText(`${text} ${url}`); toast(t('Convite copiado. Cole na conversa com seu amigo.')); } catch { toast(F.showCode(code(app))); } return; }
    await navigator.share({ text, url }).catch(() => {});
  },
  'friend-add': async (app, form, el) => { if (await add(app, form.get('code'))) el.reset(); },
  'friend-yes': async (app, d) => { try { await app.cloud.patch(`friends/${d.id}`, { ok: true }); play('pulse'); toast(t('Agora vocês são amigos.')); } catch { toast(t('Não deu certo. Confira a internet e tente de novo.'), 'bad'); } },
  'friend-drop': (app, d) => app.cloud.drop(`friends/${d.id}`).catch(() => toast(t('Não deu certo. Confira a internet e tente de novo.'), 'bad')),
  'friend-edit': async (app, d) => {
    if (await confirmBox({ title: person(app, d.id).name, text: t('Desfazer a amizade? Vocês deixam de ver um ao outro e de focar juntos.'), ok: t('Desfazer amizade'), danger: true })) friendActions['friend-drop'](app, { id: F.pairId(meOf(app), d.id) });
  },
  'friend-call': (app, d) => openRoom(app, [d.id]),
  'call-yes': async (app, d) => {
    const r = net.rooms.find((x) => x.id === d.id);
    if (!r) return;
    app.ui.room = r.id;
    Object.assign(app.ui, { screen: 'focus' });
    app.render();
    try { await sit(app, r, mySeat(app)); } catch { app.ui.room = null; toast(t('Essa sala já fechou.')); app.render(); }
  },
  'call-no': (app, d) => { const r = net.rooms.find((x) => x.id === d.id); if (r) sit(app, r, { ...mySeat(app), out: Date.now() }).catch(() => {}); },
  'room-start': async (app, d, el) => {
    const r = inRoom(app);
    if (!r || el.hasAttribute('aria-disabled')) return toast(t('Espere alguém entrar, ou feche a sala e foque sozinho.'));
    const now = Date.now();
    try { await app.cloud.patch(`rooms/${r.id}`, { start: now, end: now + r.min * 60000 }); } catch { toast(t('Não deu certo. Confira a internet e tente de novo.'), 'bad'); }
  },
  'room-leave': (app) => {
    const r = inRoom(app);
    app.ui.room = null;
    if (r) (r.host === meOf(app) ? app.cloud.drop(`rooms/${r.id}`) : sit(app, r, { ...mySeat(app), out: Date.now() })).catch(() => {});
    app.render();
  },
};
