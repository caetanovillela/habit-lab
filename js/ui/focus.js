// Câmara de foco: o tempo é medido pelo relógio, então continua certo com a tela
// bloqueada, a aba em segundo plano ou o app fechado.
import * as R from '../core/rules.js';
import { local } from '../core/store.js';
import { newId } from '../core/state.js';
import { KINDS, PRESETS, kindOf, kindOfHabit } from '../core/kinds.js';
import { icon } from '../art/icons.js';
import { t } from '../core/i18n.js';
import { monsterHtml, lookOf, propHtml } from '../art/monster.js';
import { esc, confirmBox, toast, buzz } from './dom.js';
import { play } from './sound.js';
import { coins } from './workshop.js';

const key = (app) => `focus:${app.store.space}`;
export const session = (app) => local.get(key(app));
const left = (s) => Math.max(0, s.paused ?? s.end - Date.now());
export const clock = (ms) => { const n = Math.ceil(ms / 1000); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };
export const running = (app) => { const s = app.store.space && session(app); return s ? { ...s, left: left(s), text: clock(left(s)) } : null; };

const MAX = 180;
const SAMPLE = { 1: 25, 2: 45, 3: 60, 4: 90 }; // o que cada fase marca ao ser tocada
const prefs = () => { const p = { min: 25, target: '', mins: {}, ...local.get('focusPrefs', {}) }; return { ...p, kind: kindOf(p.kind), min: Math.max(5, Math.min(MAX, p.min)) }; };

function targetInfo(app, target) {
  const { docs } = app.store, id = target.slice(2);
  const h = target.startsWith('h:') && docs.habits[id], x = target.startsWith('t:') && docs.tasks[id];
  if (h && !h.del && !h.archived) return { habit: id, task: null, name: h.name, kind: kindOfHabit(h) };
  if (x && !x.del && !x.done) return { habit: null, task: id, name: x.text };
  return { habit: null, task: null };
}

// ---------- a câmara ----------
const spread = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const steam = `<div class="steam">${spread(5, (i) => `<i style="left:${18 + i * 16}%;--d:${7 + i * 1.3}s;--w:${-i * 2.1}s"></i>`)}</div>`;
const bee = '<svg viewBox="-20 -14 40 28" aria-hidden="true"><g class="wings"><ellipse cx="-3" cy="-7" rx="5" ry="9" transform="rotate(-24 -3 -7)"/><ellipse cx="4" cy="-7" rx="4" ry="8" transform="rotate(20 4 -7)"/></g><ellipse cx="-5" cy="2" rx="9" ry="5.6" fill="#a8661c"/><path d="M-9 -3v10M-4.5 -3.600v11.2" stroke="#150d07" stroke-width="2.6"/><circle cx="5" cy="1" r="5" fill="#2b1b0e"/><circle cx="11" cy="2" r="3.4" fill="#120b07"/><path d="M-14 3l-5 1.500M2 6l-2 5M6 6l1 5" stroke="#120b07" stroke-width="1.2"/></svg>';

/** Cada fase: o que o monstro segura, o que se move na parede (`wall`) e o que passa na frente dele (`front`). */
const LAYERS = {
  1: { prop: 'jar', front: steam },
  2: { prop: 'honey', front: `<div class="bees">${spread(4, (i) => `<i style="left:${[20, 70, 34, 60][i]}%;top:${[30, 22, 58, 64][i]}%;--d:${(5.2 + i * 1.7).toFixed(1)}s;--w:${(-i * 2.3).toFixed(1)}s;--s:${[1, 0.8, 0.7, 1.1][i]}"><b>${bee}</b></i>`)}</div>` },
  3: { prop: 'hourglass', wall: '<svg class="hands" viewBox="-200 -200 400 400" aria-hidden="true"><path class="h" d="M-6 24L-7 -70L0 -104L7 -70L6 24Z"/><path class="m" d="M-4.5 34L-5 -120L0 -152L5 -120L4.5 34Z"/><path class="s" d="M-1.5 46H1.500L.8 -156H-.8Z"/><circle r="10"/></svg>' },
  4: { prop: 'flask', front: `${steam}<div class="embers">${spread(14, (i) => `<i style="left:${4 + ((i * 41) % 92)}%;--d:${(6 + rnd(i) * 6).toFixed(1)}s;--w:${(-rnd(i + 9) * 9).toFixed(1)}s;--x:${((rnd(i + 20) - 0.5) * 70).toFixed(0)}px;--s:${(2 + rnd(i + 30) * 3).toFixed(1)}px"></i>`)}</div>` },
};

// Meditação: a chama em dois desenhos que se revezam e um mostrador que se completa com o tempo.
const aura = '<div class="aura"><i></i><i></i></div><div class="seal"><i></i><i></i></div>';

function chamber(app, phase, s, brk, kind) {
  const { docs } = app.store, L = brk ? {} : LAYERS[phase.id], pose = brk ? '' : KINDS[kind].pose || 'hold', prop = { hold: L.prop, read: 'book' }[pose];
  return `<div class="lab chamber" data-key="chamber"><div class="room"><img src="art/chamber-${phase.id}.webp" alt="" draggable="false" data-key="room-${phase.id}">${L.wall || ''}<i class="haze"></i><b class="beam"></b></div>
    <div class="monster" data-key="m-${prop || pose || 'n'}" data-pose="${pose}" role="img" aria-label="${esc(app.monsterName())}">${monsterHtml(lookOf(docs), { pose, closed: pose === 'lotus', prop: prop ? propHtml(prop) : '', back: pose === 'lotus' ? aura : '' })}</div>${L.front || ''}
    <p class="phase-tag" data-key="tag-${brk ? 0 : phase.id}">${brk ? t('Pausa') : `<b>${t(phase.name)}</b>${phase.bonus ? `<span>+${Math.round(phase.bonus * 100)}%</span>` : ''}`}</p></div>`;
}

export function focus(app) {
  const { store: { docs } } = app, s = running(app), p = prefs(), brk = s?.kind === 'break';
  const fill = s ? 1 - s.left / (s.min * 60000) : 0.72, min = s ? s.min : p.min, phase = brk ? R.PHASES[0] : R.phaseOf(min), kind = s ? kindOf(s.cat) : p.kind, K = KINDS[kind];
  const info = s ? { habit: s.habit, task: s.task, name: docs.habits[s.habit]?.name || docs.tasks[s.task]?.text } : targetInfo(app, p.target);
  const habits = R.habitList(docs), todo = R.tasksOf(docs, app.today, app.today).filter((x) => !x.done);
  const opt = (v, name) => `<option value="${v}"${p.target === v ? ' selected' : ''}>${esc(name)}</option>`;
  const next = R.PHASES[phase.id]; // a fase seguinte, para mostrar o que falta
  return `<section class="reactor ph${brk ? 0 : phase.id}${s && s.paused == null ? ' on' : ''}${s ? '' : ' idle'}" style="--fill:${fill.toFixed(4)}">
    ${chamber(app, phase, s, brk, kind)}
    <div class="panel reactor-ctl">
      <h1${s ? '' : ' class="sr"'}>${s ? (brk ? t('Pausa') : s.paused != null ? t('Em espera') : kind === 'livre' ? t('Em foco') : t(K.name)) : t('Câmara de foco')}</h1>
      <div class="digits" role="timer" aria-label="${t('Tempo restante')}">${[...(s ? s.text : clock(p.min * 60000))].map((c) => `<span${c === ':' ? ' class="sep"' : ''}>${c}</span>`).join('')}</div>
      ${s ? `<p class="hint">${brk ? t('Levante e beba água. Ele espera.') : `${info.name ? `${t('Foco em')} <b>${esc(info.name)}</b>. ` : ''}${t('Ao terminar:')} ${reward(s.min)}`}</p>
      <div class="row center">${s.paused != null ? `<button class="btn" data-act="focus-resume">${icon('play')}${t('Retomar')}</button>` : `<button class="btn paper" data-act="focus-pause">${icon('pausa')}${t('Pausar')}</button>`}<button class="btn quiet" data-act="focus-stop">${brk ? t('Pular pausa') : t('Encerrar')}</button></div>`
      : `<div class="kinds" role="group" aria-label="${t('Categoria')}">${Object.entries(KINDS).map(([id, k]) => `<button data-act="focus-kind" data-kind="${id}" aria-pressed="${id === kind}">${icon(k.icon)}<span>${t(k.name)}</span></button>`).join('')}</div>
      <div class="presets" role="group" aria-label="${t('Duração')}">${(K.presets || PRESETS).map((m) => `<button data-act="focus-min" data-min="${m}" aria-pressed="${p.min === m}">${m}<small>min</small></button>`).join('')}</div>
      <input type="range" min="5" max="${MAX}" step="5" value="${p.min}" style="--at:${(((p.min - 5) / (MAX - 5)) * 100).toFixed(1)}%" data-input="focus-range" aria-label="${t('Ajuste fino da duração, em minutos')}" aria-valuetext="${t('{0} minutos', p.min)}">
      <label class="field feed">${t('Focar em')}<select data-input="focus-target">${opt('', t('Nada específico'))}${habits.length ? `<optgroup label="${t('Um hábito')}">${habits.map((h) => opt(`h:${h.id}`, h.name)).join('')}</optgroup>` : ''}${todo.length ? `<optgroup label="${t('Uma tarefa de hoje')}">${todo.map((x) => opt(`t:${x.id}`, x.text)).join('')}</optgroup>` : ''}</select></label>
      <button class="btn big wide start" data-act="focus-start">${t('Iniciar foco')}</button>
      <p class="hint">${t('Rende')} ${reward(p.min)}${info.habit ? ` ${t('e marca o hábito uma vez hoje')}` : info.task ? ` ${t('e conclui a tarefa')}` : ''}. ${next ? t('A partir de {0} min: {1}, +{2}%.', Math.ceil((phase.upTo + 1) / 5) * 5, t(next.name), Math.round(next.bonus * 100)) : t('Rendimento máximo.')}</p>
      <div class="phases" role="group" aria-label="${t('Fases da câmara')}">${R.PHASES.map((x, i) => `<button data-act="focus-min" data-min="${SAMPLE[x.id]}" aria-pressed="${x.id === phase.id}"><img src="art/chamber-${x.id}-mini.webp" alt="" draggable="false"><b>${t(x.name)}</b><small>${i === 0 ? t('até 25 min') : i === 3 ? `${R.PHASES[2].upTo + 1}+` : `${R.PHASES[i - 1].upTo + 1}–${x.upTo}`}${x.bonus ? ` · +${Math.round(x.bonus * 100)}%` : ''}</small></button>`).join('')}</div>
      ${'Notification' in window && Notification.permission === 'default' ? `<button class="btn quiet slim" data-act="focus-notify">${t('Avisar quando acabar')}</button>` : ''}`}
    </div></section>`;
}
const reward = (min) => coins(`+${R.focusReward(min)}`);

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
  const changes = [{ doc: R.focusDoc(day), key: s.id, value: { min, cat: kindOf(s.cat), habit: s.habit || null, day, r: { c: R.focusReward(min) }, at } }];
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
  if (document.hidden) notify(s.kind === 'break' ? t('Pausa encerrada') : t('Foco completo'), s.kind === 'break' ? t('A câmara está pronta para outra rodada.') : t('{0} minutos viraram moedas.', s.min));
  if (s.kind === 'break') { toast(t('Pausa encerrada. A câmara está pronta.')); app.render(); return; }
  const r = credit(app, s, s.min, s.end);
  app.celebrate({ type: 'focus', min: s.min, kind: kindOf(s.cat), ...r }, 0);
}

async function notify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opt = { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'foco' };
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.showNotification(title, opt); else new Notification(title, opt); } catch { /* sem permissão do sistema */ }
}

/** O tempo escolhido fica guardado por categoria: quem medita 10 e estuda 60 não precisa ajustar toda vez. */
const setPrefs = (app, v) => { const p = { ...prefs(), ...v }; local.set('focusPrefs', { ...p, ...(v.min && { mins: { ...p.mins, [p.kind]: v.min } }) }); app.render(); };
const pickKind = (kind) => { const { mins } = prefs(); return { kind, min: mins[kind] || KINDS[kind].start || PRESETS[0] }; };

export const startBreak = (app, min = 5) => begin(app, { kind: 'break', min, habit: null });

export const focusActions = {
  'focus-min': (app, d) => setPrefs(app, { min: Number(d.min) }),
  'focus-range': (app, d, el) => setPrefs(app, { min: Number(el.value) }),
  'focus-kind': (app, d) => setPrefs(app, pickKind(kindOf(d.kind))),
  'focus-target': (app, d, el) => { const { kind } = targetInfo(app, el.value); setPrefs(app, { target: el.value, ...(kind && kind !== prefs().kind && pickKind(kind)) }); }, // "Ler 10 páginas" já leva para Leitura
  'focus-start': (app) => { const p = prefs(), x = targetInfo(app, p.target); play('lever'); begin(app, { kind: 'focus', cat: p.kind, min: p.min, habit: x.habit, task: x.task }); },
  'focus-pause': (app) => { const s = session(app); if (s && s.paused == null) { local.set(key(app), { ...s, paused: left(s) }); wake(false); app.render(); } },
  'focus-resume': (app) => { const s = session(app); if (s?.paused != null) { local.set(key(app), { ...s, end: Date.now() + s.paused, paused: null }); wake(true); app.render(); } },
  'focus-stop': async (app) => {
    const s = session(app);
    if (!s) return;
    const done = Math.floor((s.min * 60000 - left(s)) / 60000), worth = s.kind === 'focus' && done >= 5;
    if (s.kind === 'focus' && !(await confirmBox({ title: t('Encerrar o foco?'), text: worth ? t('Você fez {0} minutos. Eles ainda rendem {1} moedas.', done, R.focusReward(done)) : t('Com menos de 5 minutos a câmara não rende moedas.'), ok: t('Encerrar'), cancel: t('Continuar focado') }))) return;
    if (session(app)?.id !== s.id) return; // acabou enquanto a pergunta estava aberta
    local.del(key(app));
    wake(false);
    if (worth) { credit(app, s, done, Date.now()); toast(t('{0} minutos de foco guardados.', done)); }
    app.render();
  },
  'focus-notify': async (app) => { const r = await Notification.requestPermission(); toast(r === 'granted' ? t('Aviso ligado.') : t('Sem permissão para avisar. Dá para mudar nas configurações do navegador.')); app.render(); },
};
