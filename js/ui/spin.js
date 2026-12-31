// Mesa giratória: arrastar o monstro para o lado, ou tocar nas setas, mostra os outros ângulos.
// Cada peça tem uma folha com 24 vistas; girar é só trocar a vista de todas ao mesmo tempo.
import { SPIN } from '../art/rig.js';
import { spinView, spinUrls } from '../art/monster.js';
import { stopGestures, motionOn } from '../art/idle.js';
import { icon } from '../art/icons.js';
import { t } from '../core/i18n.js';
import { toast } from './dom.js';

const N = SPIN.frames, wrap = (n) => ((Math.round(n) % N) + N) % N;
const loads = new Map(), done = new Set();
const load = (url) => {
  if (!loads.has(url)) loads.set(url, new Promise((ok, no) => { const i = new Image(); i.onload = () => { done.add(url); ok(); }; i.onerror = () => { loads.delete(url); no(); }; i.src = url; }));
  return loads.get(url);
};
const loadAll = (look) => Promise.all(spinUrls(look).map(load));
const isReady = (look) => spinUrls(look).every((u) => done.has(u));

let pos = 0, goal = 0, raf = 0, shown = null, waiting = false; // pos: ângulo atual em vistas, com fração; goal: onde o giro em curso termina

/** Setas e legenda do palco. Chamado a cada desenho da tela Monstro. */
export function spinControls(app, look) {
  shown = look;
  loadAll(look).catch(() => {});
  const { frame } = app.ui;
  return `<button class="turn left" data-act="turn" data-by="-3" aria-label="${t('Girar para a esquerda')}">${icon('giraE')}</button>
    <button class="turn right" data-act="turn" data-by="3" aria-label="${t('Girar para a direita')}">${icon('giraD')}</button>
    <button class="face" data-act="turn" data-by="0"${frame ? '' : ' disabled'}>${faceText(frame)}</button>`;
}
const faceText = (frame) => (frame ? t('Ver de frente') : t('Arraste para girar'));

const failed = (app) => { halt(); pos = 0; app.ui.frame = 0; app.render(); toast(t('Sem internet, este monstro só aparece de frente.')); };

/** Mostra a vista mais próxima de `pos`, mexendo só no que muda. */
function show(app) {
  const frame = wrap(pos);
  if (frame === app.ui.frame) return;
  if (!isReady(shown)) {
    if (!waiting) { waiting = true; loadAll(shown).then(() => { waiting = false; show(app); }, () => { waiting = false; failed(app); }); }
    return;
  }
  app.ui.frame = frame;
  const m = document.querySelector('.workshop .lab .monster'), face = document.querySelector('.face'), v = spinView(frame);
  if (!m) return;
  stopGestures(m);
  if (v) { m.dataset.far = v.far; m.setAttribute('style', v.style); } else { m.removeAttribute('data-far'); m.removeAttribute('style'); }
  if (face) { face.textContent = faceText(frame); face.disabled = !frame; }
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

/** Troca de peça com o monstro virado: espera a folha nova carregar para nenhum pedaço sumir. */
export function whenReady(app, look, change) {
  if (!app.ui.frame || isReady(look)) return change();
  loadAll(look).then(change, () => { failed(app); change(); });
}

export const resetSpin = (app) => { halt(); pos = 0; app.ui.frame = 0; };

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
    const stage = e.target.closest?.('.workshop .lab');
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
