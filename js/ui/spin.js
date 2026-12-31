// Mesa giratória: arrastar o monstro para o lado, ou tocar nas setas, mostra os outros ângulos.
// Cada peça tem uma folha com 24 vistas; girar é só trocar a vista de todas ao mesmo tempo.
// As folhas são pesadas (perto de 1 MB por monstro): só vêm quando a pessoa gira ou para um pouco para olhar.
import { SPIN } from '../art/rig.js';
import { spinView, lookUrls, maskUrls, inkReady, isInked } from '../art/monster.js';
import { stopGestures, motionOn } from '../art/idle.js';
import { icon } from '../art/icons.js';
import { t } from '../core/i18n.js';
import { toast } from './dom.js';

const N = SPIN.frames, wrap = (n) => ((Math.round(n) % N) + N) % N, SPUN = { spin: true };
const loads = new Map(), done = new Set();
const load = (url, low) => {
  if (!loads.has(url)) loads.set(url, new Promise((ok, no) => { const i = new Image(); if (low === true) i.fetchPriority = 'low'; i.onload = () => { done.add(url); ok(); }; i.onerror = () => { loads.delete(url); no(new Error(url)); }; i.src = url; }));
  return loads.get(url);
};
const prepare = (look, opt) => Promise.all([...lookUrls(look, opt).map((u) => load(u)), inkReady(look, opt)]);
const isReady = (look, opt) => lookUrls(look, opt).every((u) => done.has(u)) && isInked(look, opt);

let pos = 0, goal = 0, raf = 0, shown = null, waiting = false, idle = 0, idleKey = ''; // pos: ângulo atual em vistas, com fração; goal: onde o giro em curso termina

/** Setas e legenda do palco. Chamado a cada desenho da tela. */
export function spinControls(app, look) {
  shown = look;
  const key = JSON.stringify(look), net = navigator.connection;
  if (key !== idleKey) {
    idleKey = key;
    clearTimeout(idle);
    const ahead = !net?.saveData && !/[23]g/.test(net?.effectiveType || '');
    idle = setTimeout(async () => {
      await Promise.all([...lookUrls(look), ...maskUrls(look)].map((u) => load(u))).catch(() => {});
      if (ahead && idleKey === key) idle = setTimeout(() => { lookUrls(look, SPUN).forEach((u) => load(u, true).catch(() => {})); inkReady(look, SPUN).catch(() => {}); }, 1500);
    }, 200);
  }
  const { frame } = app.ui;
  return `<button class="turn left" data-act="turn" data-by="-3" aria-label="${t('Girar para a esquerda')}">${icon('giraE')}</button>
    <button class="turn right" data-act="turn" data-by="3" aria-label="${t('Girar para a direita')}">${icon('giraD')}</button>
    <button class="face" data-act="turn" data-by="0"${frame ? '' : ' disabled'}>${faceText(frame)}</button>`;
}
const faceText = (frame) => (waiting ? t('Preparando o giro…') : frame ? t('Ver de frente') : t('Arraste para girar'));
const label = (frame) => { const face = document.querySelector('.face'); if (face) { face.textContent = faceText(frame); face.disabled = !frame; } };

const failed = (app) => { halt(); pos = 0; app.ui.frame = 0; app.render(); toast(t('Sem internet, este monstro só aparece de frente.')); };

/** Mostra a vista mais próxima de `pos`, mexendo só no que muda. */
function show(app) {
  const frame = wrap(pos);
  if (frame === app.ui.frame) return;
  if (!isReady(shown, SPUN)) {
    if (!waiting) { waiting = true; label(app.ui.frame); prepare(shown, SPUN).then(() => { waiting = false; label(app.ui.frame); show(app); }, () => { waiting = false; failed(app); }); }
    return;
  }
  if (!app.ui.spin) { app.ui.spin = true; app.paint(); } // só agora as folhas entram na tela
  app.ui.frame = frame;
  const m = document.querySelector('.shop .lab .monster'), v = spinView(frame);
  if (!m) return;
  stopGestures(m);
  if (v) { m.dataset.far = v.far; m.setAttribute('style', v.style); } else { m.removeAttribute('data-far'); m.removeAttribute('style'); }
  label(frame);
}

const halt = () => { cancelAnimationFrame(raf); raf = 0; };

function glide(app, to, ms) {
  halt();
  goal = to;
  if (!motionOn()) { pos = to; return show(app); }
  const from = pos, t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, Math.max(0, (now - t0) / ms));
    pos = from + (to - from) * (1 - (1 - k) ** 2);
    show(app);
    raf = k < 1 ? requestAnimationFrame(step) : 0;
  };
  raf = requestAnimationFrame(step);
}
const front = () => Math.round(pos / N) * N;

/** Depois de soltar, gira mais um pouco e, se parou quase de frente, termina de frente. */
function release(app, speed) {
  const to = pos + (motionOn() ? Math.max(-9, Math.min(9, speed * 160)) : 0), home = Math.round(to / N) * N;
  glide(app, Math.abs(to - home) < 1.6 ? home : to, 180 + Math.abs(to - pos) * 60);
}

const turns = new Map();
/**
 * Troca de peça ou de cor: só muda na tela quando tudo já chegou, para nada sumir nem aparecer pela metade.
 * Enquanto espera, `mark` fica em `ui.busy` (a tela mostra um anel girando nele). Vale o último toque em cada `slot`.
 */
export function whenReady(app, look, change, { slot = '*', mark = '' } = {}) {
  const opt = { spin: !!app.ui.frame }, mine = (turns.get(slot) || 0) + 1;
  turns.set(slot, mine);
  if (isReady(look, opt)) { app.ui.busy = ''; return change(); }
  app.ui.busy = mark;
  app.render();
  const last = () => { if (turns.get(slot) !== mine) return false; app.ui.busy = ''; return true; };
  prepare(look, opt).then(() => last() && change(), () => { if (!last()) return; app.render(); toast(t('Isso ainda não chegou da internet. Tente de novo em instantes.'), 'bad'); });
}

export const resetSpin = (app) => { halt(); clearTimeout(idle); idleKey = ''; pos = 0; Object.assign(app.ui, { frame: 0, spin: false }); };

export const spinActions = {
  turn: (app, d) => {
    const by = Number(d.by);
    if (!by) return glide(app, front(), 90 + Math.abs(pos - front()) * 45);
    const from = raf ? goal : pos; // toques rápidos se somam
    glide(app, (Math.round(from / 3) + Math.sign(by)) * 3, 260);
  },
};

export function startSpin(app) {
  let drag = null;
  addEventListener('pointerdown', (e) => {
    const stage = e.target.closest?.('.shop .lab');
    if (!stage || e.button || e.target.closest('button')) return;
    halt();
    drag = { id: e.pointerId, stage, x: e.clientX, from: pos, unit: Math.max(12, Math.min(22, stage.clientWidth / 28)), moved: false, last: e.clientX, t: e.timeStamp, speed: 0 };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) { if (Math.abs(dx) < 6) return; drag.moved = true; drag.stage.setPointerCapture?.(e.pointerId); }
    const dt = e.timeStamp - drag.t;
    if (dt > 0) { drag.speed = 0.6 * drag.speed + (0.4 * (e.clientX - drag.last)) / drag.unit / dt; drag.last = e.clientX; drag.t = e.timeStamp; }
    pos = drag.from + dx / drag.unit;
    show(app);
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    release(app, e.timeStamp - d.t > 90 ? 0 : d.speed);
    const eat = (c) => c.stopPropagation(); // o clique no fim do arrasto não conta como toque no monstro
    addEventListener('click', eat, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', eat, { capture: true }), 60);
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
}
