// Câmara de foco: o tempo é medido pelo relógio, então continua certo com a tela
// bloqueada, a aba em segundo plano ou o app fechado.
import * as R from '../core/rules.js';
import { local } from '../core/store.js';
import { newId } from '../core/state.js';
import { icon } from '../art/icons.js';
import { t } from '../core/i18n.js';
import { tankFront } from '../art/scene.js';
import { monsterHtml, lookOf, jarHtml } from '../art/monster.js';
import { esc, confirmBox, toast, buzz } from './dom.js';
import { play } from './sound.js';

const key = (app) => `focus:${app.store.space}`;
export const session = (app) => local.get(key(app));
const left = (s) => Math.max(0, s.paused ?? s.end - Date.now());
export const clock = (ms) => { const n = Math.ceil(ms / 1000); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };
export const running = (app) => { const s = app.store.space && session(app); return s ? { ...s, left: left(s), text: clock(left(s)) } : null; };

const PRESETS = [25, 45, 60, 90], MAX = 180;
const SAMPLE = { 1: 25, 2: 45, 3: 75, 4: 120 }; // o que cada fase marca ao ser tocada
const prefs = () => { const p = { min: 25, target: 'mec', ...local.get('focusPrefs', {}) }; return { ...p, min: Math.max(5, Math.min(MAX, p.min)) }; };

function targetInfo(app, target) {
  const { docs } = app.store, id = target.slice(2);
  const h = target.startsWith('h:') && docs.habits[id], x = target.startsWith('t:') && docs.tasks[id];
  if (h && !h.del && !h.archived) return { sci: h.sci, habit: id, task: null, name: h.name };
  if (x && !x.del && !x.done) return { sci: 'mec', habit: null, task: id, name: x.text };
  return { sci: R.SCIENCES[target] ? target : 'mec', habit: null, task: null };
}

// ---------- a câmara ----------
const spread = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Raio quebrado entre dois pontos do palco (640 × 864). */
const bolt = (x0, y0, x1, y1, seed) => spread(9, (i) => { const k = i / 8, w = i && i < 8 ? 46 : 0; return `${(x0 + (x1 - x0) * k + (rnd(seed + i) - 0.5) * w).toFixed(0)},${(y0 + (y1 - y0) * k + (rnd(seed + i + 40) - 0.5) * w).toFixed(0)} `; });
const BOLTS = [[58, 262, 232, 300], [582, 262, 408, 300], [58, 262, 296, 120], [582, 262, 344, 120], [58, 262, 186, 560], [582, 262, 454, 560]];

const LAYERS = {
  1: { front: () => `<div class="steam">${spread(5, (i) => `<i style="left:${18 + i * 16}%;--d:${7 + i * 1.3}s;--w:${-i * 2.1}s"></i>`)}</div>` },
  2: {
    back: () => '<div class="vat-back"></div>',
    front: () => `<div class="vat"><div class="goo"><svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10Q25 0 50 10T100 10T150 10T200 10T250 10T300 10T350 10T400 10V20H0Z"/></svg><div>${spread(12, (i) => `<i style="left:${6 + ((i * 37) % 86)}%;--d:${4 + (i % 4)}s;--w:${-(i * 0.8).toFixed(1)}s;--s:${7 + ((i * 5) % 12)}px"></i>`)}</div></div><b class="glass"></b>${tankFront()}</div>`,
  },
  3: { front: () => `<svg class="bolts" viewBox="0 0 640 864" aria-hidden="true">${BOLTS.map((b, i) => { const pts = bolt(...b, i * 13 + 5); return `<g style="--w:${(-i * 0.37).toFixed(2)}s;--d:${(1.1 + rnd(i) * 0.9).toFixed(2)}s"><polyline class="halo" points="${pts}"/><polyline points="${pts}"/></g>`; }).join('')}</svg>` },
  4: {
    back: () => `<svg class="sigil" viewBox="-200 -200 400 400" aria-hidden="true"><circle r="190"/><circle r="164"/>${spread(24, (i) => { const a = (i * Math.PI) / 12, c = Math.cos(a), n = Math.sin(a); return `<path d="M${(c * 166).toFixed(1)} ${(n * 166).toFixed(1)}L${(c * (i % 3 ? 178 : 188)).toFixed(1)} ${(n * (i % 3 ? 178 : 188)).toFixed(1)}"/>`; })}<path d="M0 -164L142 82L-142 82Z"/><path d="M0 164L-142 -82L142 -82Z"/></svg>`,
    front: () => `<div class="embers">${spread(16, (i) => `<i style="left:${4 + ((i * 41) % 92)}%;--d:${(5 + rnd(i) * 5).toFixed(1)}s;--w:${(-rnd(i + 9) * 9).toFixed(1)}s;--x:${((rnd(i + 20) - 0.5) * 70).toFixed(0)}px;--s:${(2 + rnd(i + 30) * 4).toFixed(1)}px"></i>`)}</div>`,
  },
};

function chamber(app, phase, s, brk) {
  const { docs } = app.store, L = brk ? {} : LAYERS[phase.id], hold = !brk && phase.id === 1, pose = brk ? '' : { 1: 'hold', 2: 'float', 3: 'charge', 4: 'float' }[phase.id];
  return `<div class="lab chamber" data-key="chamber"><div class="room"><img src="art/chamber-${phase.id}.webp" alt="" draggable="false" data-key="room-${phase.id}"><i class="haze"></i><b class="beam"></b></div>
    ${L.back?.() || ''}<div class="monster" data-key="m-${hold ? 'h' : 'n'}" data-pose="${pose}" role="img" aria-label="${esc(app.monsterName())}">${monsterHtml(lookOf(docs), { closed: !!s && !brk && phase.id % 2 === 0, hold, prop: hold ? jarHtml() : '' })}</div>${L.front?.() || ''}
    <p class="phase-tag" data-key="tag-${brk ? 0 : phase.id}">${brk ? t('Pausa') : `<b>${t(phase.name)}</b>${phase.bonus ? `<span>+${Math.round(phase.bonus * 100)}%</span>` : ''}`}</p></div>`;
}

export function focus(app) {
  const { store: { docs } } = app, s = running(app), p = prefs(), brk = s?.kind === 'break';
  const fill = s ? 1 - s.left / (s.min * 60000) : 0.72, min = s ? s.min : p.min, phase = brk ? R.PHASES[0] : R.phaseOf(min);
  const info = s ? { sci: s.sci, habit: s.habit, task: s.task, name: docs.habits[s.habit]?.name || docs.tasks[s.task]?.text } : targetInfo(app, p.target);
  const habits = R.habitList(docs), todo = R.tasksOf(docs, app.today, app.today).filter((x) => !x.done);
  const opt = (v, name) => `<option value="${v}"${p.target === v ? ' selected' : ''}>${esc(name)}</option>`;
  const next = R.PHASES[phase.id]; // a fase seguinte, para mostrar o que falta
  return `<section class="reactor ${brk ? 'alq' : info.sci} ph${brk ? 0 : phase.id}${s && s.paused == null ? ' on' : ''}${s ? '' : ' idle'}" style="--fill:${fill.toFixed(4)}">
    ${chamber(app, phase, s, brk)}
    <div class="panel reactor-ctl">
      <h1${s ? '' : ' class="sr"'}>${s ? (brk ? t('Pausa') : s.paused != null ? t('Em espera') : t('Em foco')) : t('Câmara de foco')}</h1>
      <div class="digits" role="timer" aria-label="${t('Tempo restante')}">${[...(s ? s.text : clock(p.min * 60000))].map((c) => `<span${c === ':' ? ' class="sep"' : ''}>${c}</span>`).join('')}</div>
      ${s ? `<p class="hint">${brk ? t('Levante e beba água. Ele espera.') : `${info.name ? `${t('Foco em')} <b>${esc(info.name)}</b>. ` : ''}${t('Ao terminar:')} ${reward(info.sci, s.min)}`}</p>
      <div class="row center">${s.paused != null ? `<button class="btn" data-act="focus-resume">${icon('play')}${t('Retomar')}</button>` : `<button class="btn paper" data-act="focus-pause">${icon('pausa')}${t('Pausar')}</button>`}<button class="btn quiet" data-act="focus-stop">${brk ? t('Pular pausa') : t('Encerrar')}</button></div>`
      : `<div class="presets" role="group" aria-label="${t('Duração')}">${PRESETS.map((m) => `<button data-act="focus-min" data-min="${m}" aria-pressed="${p.min === m}">${m}<small>min</small></button>`).join('')}</div>
      <input type="range" min="5" max="${MAX}" step="5" value="${p.min}" style="--at:${(((p.min - 5) / (MAX - 5)) * 100).toFixed(1)}%" data-input="focus-range" aria-label="${t('Ajuste fino da duração, em minutos')}" aria-valuetext="${t('{0} minutos', p.min)}">
      <label class="field feed">${t('Alimentar')}<select data-input="focus-target"><optgroup label="${t('Uma ciência')}">${R.SCI.map((k) => opt(k, `${t(R.SCIENCES[k].name)} (${t(R.SCIENCES[k].area).toLowerCase()})`)).join('')}</optgroup>${habits.length ? `<optgroup label="${t('Um hábito')}">${habits.map((h) => opt(`h:${h.id}`, h.name)).join('')}</optgroup>` : ''}${todo.length ? `<optgroup label="${t('Uma tarefa de hoje')}">${todo.map((x) => opt(`t:${x.id}`, x.text)).join('')}</optgroup>` : ''}</select></label>
      <button class="btn big wide" data-act="focus-start">${t('Iniciar foco')}</button>
      <p class="hint">${t('Rende')} ${reward(info.sci, p.min)}${info.habit ? ` ${t('e marca o hábito uma vez hoje')}` : info.task ? ` ${t('e conclui a tarefa')}` : ''}. ${next ? t('A partir de {0} min: {1}, +{2}%.', phase.upTo + 5, t(next.name), Math.round(next.bonus * 100)) : t('Rendimento máximo.')}</p>
      <div class="phases" role="group" aria-label="${t('Fases da câmara')}">${R.PHASES.map((x, i) => `<button data-act="focus-min" data-min="${SAMPLE[x.id]}" aria-pressed="${x.id === phase.id}"><img src="art/chamber-${x.id}-mini.webp" alt="" draggable="false"><b>${t(x.name)}</b><small>${i === 0 ? t('até 25 min') : i === 3 ? '91+' : `${R.PHASES[i - 1].upTo + 1}–${x.upTo}`}${x.bonus ? ` · +${Math.round(x.bonus * 100)}%` : ''}</small></button>`).join('')}</div>
      ${'Notification' in window && Notification.permission === 'default' ? `<button class="btn quiet slim" data-act="focus-notify">${t('Avisar quando acabar')}</button>` : ''}`}
    </div></section>`;
}
const reward = (sci, min) => `<span class="cost ${sci}">${icon(sci)}+${R.focusReward(min)}</span>`;

// ---------- tela acesa durante o foco ----------
let lock = null;
async function wake(on) {
  try {
    if (on && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); }
    else if (!on && lock) { await lock.release(); lock = null; }
  } catch { /* aparelho sem suporte ou bateria fraca */ }
}

function begin(app, s) { local.set(key(app), { id: newId(), start: Date.now(), end: Date.now() + s.min * 60000, paused: null, ...s }); wake(true); app.render(); }

/** Credita minutos de foco. `at` é quando o tempo acabou de verdade. */
function credit(app, s, min, at) {
  const day = R.dayKey(new Date(at)), before = R.wallet(app.store.docs).level;
  const changes = [{ doc: R.focusDoc(day), key: s.id, value: { min, sci: s.sci, habit: s.habit || null, day, r: { [s.sci]: R.focusReward(min) }, at } }];
  let marked = '';
  const h = s.habit && app.store.docs.habits[s.habit];
  if (h && !h.del && min >= s.min) {
    const habit = { id: s.habit, ...h }, e = R.logEntry(app.store.docs, day, s.habit);
    if (!e?.done && R.isScheduled(habit, day)) { changes.push(...R.setProgress(app.store.docs, habit, day, (e?.n || 0) + 1).changes); marked = h.name; }
  }
  const x = s.task && app.store.docs.tasks[s.task];
  if (x && !x.del && !x.done && min >= s.min) { changes.push(...R.toggleTask(app.store.docs, s.task, day).changes); marked = x.text; }
  app.store.apply(changes);
  const level = R.wallet(app.store.docs).level;
  return { marked, level: level > before ? level : 0 };
}

export function tick(app) {
  if (!app.store.space) return;
  const s = session(app);
  if (!s) return;
  if (s.paused == null) wake(true);
  if (left(s) > 0) return;
  local.del(key(app));
  wake(false);
  play('bell');
  buzz([200, 100, 200]);
  if (document.hidden) notify(s.kind === 'break' ? t('Pausa encerrada') : t('Foco completo'), s.kind === 'break' ? t('A câmara está pronta para outra rodada.') : t('{0} minutos viraram essência.', s.min));
  if (s.kind === 'break') { toast(t('Pausa encerrada. A câmara está pronta.')); app.render(); return; }
  const r = credit(app, s, s.min, s.end);
  app.celebrate({ type: 'focus', min: s.min, sci: s.sci, ...r }, 0);
}

async function notify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opt = { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'foco' };
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.showNotification(title, opt); else new Notification(title, opt); } catch { /* sem permissão do sistema */ }
}

const setPrefs = (app, v) => { local.set('focusPrefs', { ...prefs(), ...v }); app.render(); };

export const startBreak = (app, min = 5) => begin(app, { kind: 'break', min, sci: 'alq', habit: null });

export const focusActions = {
  'focus-min': (app, d) => setPrefs(app, { min: Number(d.min) }),
  'focus-range': (app, d, el) => setPrefs(app, { min: Number(el.value) }),
  'focus-target': (app, d, el) => setPrefs(app, { target: el.value }),
  'focus-start': (app) => { const p = prefs(), x = targetInfo(app, p.target); play('lever'); begin(app, { kind: 'focus', min: p.min, sci: x.sci, habit: x.habit, task: x.task }); },
  'focus-pause': (app) => { const s = session(app); if (s && s.paused == null) { local.set(key(app), { ...s, paused: left(s) }); wake(false); app.render(); } },
  'focus-resume': (app) => { const s = session(app); if (s?.paused != null) { local.set(key(app), { ...s, end: Date.now() + s.paused, paused: null }); wake(true); app.render(); } },
  'focus-stop': async (app) => {
    const s = session(app);
    if (!s) return;
    const done = Math.floor((s.min * 60000 - left(s)) / 60000), worth = s.kind === 'focus' && done >= 5;
    if (s.kind === 'focus' && !(await confirmBox({ title: t('Encerrar o foco?'), text: worth ? t('Você fez {0} minutos. Eles ainda rendem {1} de {2}.', done, R.focusReward(done), t(R.SCIENCES[s.sci].essence)) : t('Com menos de 5 minutos a câmara não rende essência.'), ok: t('Encerrar'), cancel: t('Continuar focado') }))) return;
    if (session(app)?.id !== s.id) return; // acabou enquanto a pergunta estava aberta
    local.del(key(app));
    wake(false);
    if (worth) { credit(app, s, done, Date.now()); toast(t('{0} minutos de foco guardados.', done)); }
    app.render();
  },
  'focus-notify': async (app) => { const r = await Notification.requestPermission(); toast(r === 'granted' ? t('Aviso ligado.') : t('Sem permissão para avisar. Dá para mudar nas configurações do navegador.')); app.render(); },
};
