// Vida própria: de tempos em tempos o monstro olha em volta, estica os braços, estala o pescoço.
// Usa a Web Animations API em modo aditivo: o gesto se soma à respiração, sem tranco ao começar nem ao terminar.
import { SPIN, TURN } from './rig.js';
const FRONT = (TURN.frames - 1) / 2, LAST = TURN.frames - 1; // quadros da tira da cabeça: 0 = um lado, FRONT = frente, LAST = o outro
const shift = (f) => `translateX(${(-f * 100) / TURN.frames}%)`;
const rand = (a, b) => a + Math.random() * (b - a);
const soft = (x) => x * x * x * (x * (6 * x - 15) + 10); // parte e chega devagar

/** Vira a cabeça passando pelos pontos [quadro, tempo parado]. Cada quadro dura o que a curva pedir, então o meio é rápido e as pontas, lentas. */
function turn(m, stops) {
  const strips = m.querySelectorAll('.strip'); // o cabelo de trás é outra tira, no mesmo compasso
  if (!strips.length) return;
  const steps = [];
  let f = FRONT;
  for (const [to, hold] of [...stops, [FRONT, 40]]) {
    const n = Math.abs(to - f), dir = Math.sign(to - f), ms = 260 + n * 46, when = [];
    for (let i = 1, x = 0; i <= n; i++) { while (soft(x) < (i - 0.5) / n) x += 0.004; when.push(x * ms); }
    when.forEach((at, i) => { if (steps.length) steps.at(-1)[1] += i ? at - when[i - 1] : at; else steps.push([f, at]); steps.push([f + dir * (i + 1), 0]); });
    if (n) steps.at(-1)[1] += ms - when.at(-1) + hold; else if (steps.length) steps.at(-1)[1] += hold; else steps.push([f, hold]);
    f = to;
  }
  const total = steps.reduce((n, s) => n + s[1], 0);
  let t = 0;
  const keys = steps.map(([k, ms]) => { const key = { transform: shift(k), offset: Math.min(1, t / total), easing: 'step-end' }; t += ms; return key; });
  strips.forEach((el) => el.animate([...keys, { transform: shift(FRONT), offset: 1 }], { duration: total }));
}

/** Curva suave que passa por todos os pontos [[momento de 0 a 1, ângulo], …], sem parar em cada um. O lado esquerdo é espelhado. */
function swing(el, side, duration, points, { delay = 0 } = {}) {
  if (!el) return;
  if (el.length !== undefined) return el.forEach((x) => swing(x, side, duration, points, { delay }));
  const n = points.length, slope = points.map(([x, y], i) => (i && i < n - 1 ? (points[i + 1][1] - points[i - 1][1]) / (points[i + 1][0] - points[i - 1][0]) : 0));
  points.forEach(([, y], i) => { if (i && i < n - 1 && (y - points[i - 1][1]) * (points[i + 1][1] - y) <= 0) slope[i] = 0; }); // no ponto mais alto a curva fica plana
  const keys = [];
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i], [x1, y1] = points[i + 1], w = x1 - x0, parts = Math.max(3, Math.round(w * 24));
    for (let k = 0; k < parts; k++) { const u = k / parts, a = (1 + 2 * u) * (1 - u) ** 2, b = u * (1 - u) ** 2, c = u * u * (3 - 2 * u), d = u * u * (u - 1); keys.push({ offset: x0 + w * u, rotate: `${((a * y0 + b * w * slope[i] + c * y1 + d * w * slope[i + 1]) * side).toFixed(3)}deg` }); }
  }
  keys.push({ offset: 1, rotate: `${points[n - 1][1] * side}deg` });
  el.animate(keys, { duration, delay, composite: 'add' });
}
const sides = (m) => { const right = Math.random() < 0.5, arm = m.querySelector(right ? '.armR' : '.armL'); return { side: right ? 1 : -1, arm, fore: arm?.querySelector('.fore') }; };

/** Com o corpo virado, a cabeça ainda espia para os lados usando as vistas vizinhas do giro. */
function glance(m) {
  const at = (n) => Number(m.style.getPropertyValue(n)), frame = at('--row') * SPIN.cols + at('--col'), side = Math.random() < 0.5 ? 1 : -1;
  const steps = [[0, 40], [side, 80], [2 * side, rand(900, 1900)], [side, 80], [0, 80], ...(Math.random() < 0.5 ? [[-side, 80], [-2 * side, rand(700, 1300)], [-side, 80]] : [])];
  const total = steps.reduce((n, s) => n + s[1], 0);
  let t = 0;
  const keys = steps.map(([k, ms]) => { const f = (frame + k + SPIN.frames) % SPIN.frames, key = { transform: `translate(${(-(f % SPIN.cols) * 100) / SPIN.cols}%, ${(-Math.floor(f / SPIN.cols) * 100) / SPIN.rows}%)`, offset: t / total, easing: 'step-end' }; t += ms; return key; });
  m.querySelectorAll('.head .spin > *').forEach((el) => el.animate([...keys, { ...keys[0], offset: 1 }], { duration: total }));
}

export const GESTURES = {
  look: (m) => turn(m, [[Math.random() < 0.5 ? 0 : LAST, rand(900, 2200)]]),
  scan: (m) => { const a = Math.random() < 0.5 ? 0 : LAST; turn(m, [[a, rand(600, 1300)], [LAST - a, rand(700, 1600)]]); },
  /** Mão na barriga, sobre a costura. O antebraço chega um pouco depois do braço. */
  belly: (m) => {
    const { side, arm, fore } = sides(m), ms = 4200;
    swing(arm, side, ms, [[0, 0], [0.24, -15], [0.5, -14], [0.72, -15], [1, 0]]);
    swing(fore, side, ms, [[0, 0], [0.32, 97], [0.44, 91], [0.56, 98], [0.68, 92], [1, 0]]);
    swing(m.querySelectorAll('.head'), side, ms, [[0, 0], [0.36, 6], [0.7, 5], [1, 0]]);
  },
  /** Abre os braços e solta. */
  stretch: (m) => {
    for (const [slot, side] of [['.armR', 1], ['.armL', -1]]) { const arm = m.querySelector(slot); swing(arm, side, 3800, [[0, 0], [0.38, -24], [0.56, -26], [1, 0]], { delay: side > 0 ? 0 : 120 }); swing(arm?.querySelector('.fore'), side, 3800, [[0, 0], [0.24, 10], [0.5, -16], [0.62, -14], [1, 0]], { delay: side > 0 ? 80 : 200 }); }
    swing(m.querySelectorAll('.head'), Math.random() < 0.5 ? 1 : -1, 3800, [[0, 0], [0.42, 9], [0.6, 8], [1, 0]]);
  },
  /** Dobra um antebraço e olha para a própria mão. */
  fists: (m) => {
    const { side, arm, fore } = sides(m), ms = 4400;
    swing(arm, side, ms, [[0, 0], [0.26, -10], [0.7, -9], [1, 0]]);
    swing(fore, side, ms, [[0, 0], [0.3, 44], [0.42, 38], [0.5, 47], [0.6, 39], [0.7, 45], [1, 0]]);
    turn(m, [[FRONT, 500], [side > 0 ? LAST - 3 : 3, 1500]]);
  },
  neck: (m) => swing(m.querySelectorAll('.head'), Math.random() < 0.5 ? 1 : -1, 2600, [[0, 0], [0.26, -9], [0.4, -8], [0.64, 10], [0.76, 9], [1, 0]]),
  lean: (m) => { const s = Math.random() < 0.5 ? 1 : -1; swing(m.querySelector('.upper'), s, 5200, [[0, 0], [0.32, 2.6], [0.66, 2.4], [1, 0]]); swing(m.querySelectorAll('.head'), s, 5200, [[0, 0], [0.4, -5], [0.7, -4], [1, 0]]); for (const x of ['.armR', '.armL']) swing(m.querySelector(x), s, 5200, [[0, 0], [0.42, -3.4], [0.72, -3], [1, 0]]); },
  /** Um espasmo curto, como corrente passando. */
  twitch: (m) => { const { side, arm, fore } = sides(m); swing(m.querySelectorAll('.head'), side, 900, [[0, 0], [0.16, 7], [0.32, -4], [0.5, 3], [1, 0]]); swing(arm, side, 900, [[0, 0], [0.2, -6], [0.45, 2], [1, 0]]); swing(fore, side, 900, [[0, 0], [0.26, 15], [0.55, -4], [1, 0]]); },
};
const ODDS = ['look', 'look', 'look', 'scan', 'scan', 'belly', 'stretch', 'fists', 'neck', 'lean', 'lean', 'twitch'];

const gestures = (m) => m.getAnimations({ subtree: true }).filter((a) => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition));
const awake = (m) => ['', 'rise'].includes(m.dataset.pose || '') && m.checkVisibility() && !gestures(m).some((a) => a.playState === 'running');
export const stopGestures = (m) => gestures(m).forEach((a) => a.cancel());
/** O movimento do monstro é calmo e faz parte do app: quem manda é a chave em Conta, não o ajuste do sistema. */
export const motionOn = () => document.documentElement.dataset.motion !== 'off';
let last = '';

export function gesture(m, name) {
  if (!motionOn() || !awake(m)) return;
  if (m.dataset.far) return glance(m);
  if (!name) do name = ODDS[Math.floor(Math.random() * ODDS.length)]; while (name === last);
  last = name;
  GESTURES[name](m);
}

export function startIdle() {
  const next = (ms) => setTimeout(() => {
    if (!document.hidden) document.querySelectorAll('.monster:not(.mini)').forEach((m) => gesture(m));
    next(rand(2600, 5600));
  }, ms);
  next(1000);
  // Peça trocada ou tranco no meio da respiração: a animação nova entra no mesmo compasso das outras.
  addEventListener('animationstart', (e) => { if (e.target.closest?.('.monster')) for (const a of e.target.getAnimations()) if (a instanceof CSSAnimation) a.startTime = 0; });
  // Tocar no monstro provoca um gesto.
  addEventListener('click', (e) => { const m = e.target.closest?.('.monster:not(.mini)'); if (m) gesture(m); });
}
