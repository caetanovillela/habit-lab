// Renderiza as peças em ladrilhos (para não travar a placa de vídeo) e devolve um canvas.
import { HEAD, TAIL } from './common.glsl.js';

const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
const VS = '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }';
const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
const hex = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const programs = new Map();
export const stats = { compile: 0, draw: 0, tiles: 0, worst: 0 };

/** `src` é o shader inteiro; sem ele, monta uma peça a partir de `body`. */
/** Desliga os materiais que a peça não usa: o compilador da placa de vídeo leva muito menos tempo. */
const ALWAYS = new Set(['FLESH2', 'GORE', 'THREAD', 'RUST', 'BRASS', 'WAX', 'RING']); // costuras e pálpebras
const lean = (tail, body, nape) => tail.replace(/\b(id|raw)==([A-Z][A-Z0-9]*)\b/g, (all, v, m) => (ALWAYS.has(m) || m === nape || new RegExp(`\\b${m}\\b`).test(body) ? all : 'false'));
const FIRST = 'float h11(float p){'; // antes da primeira função, já depois dos materiais
function program(body, cut, nape, src = HEAD + body + lean(TAIL, body, nape)) {
  src = src.replace(FIRST, () => `const float CUT=${cut.toFixed(3)}, NAPE=${nape};\n${FIRST}`);
  if (programs.has(src)) return programs.get(src);
  const p = gl.createProgram(), vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, src);
  gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const log = gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(p), n = Number(/ERROR: 0:(\d+)/.exec(log)?.[1]), lines = src.split('\n');
    throw new Error(`${log}\n>> ${lines.slice(n - 2, n + 1).join('\n>> ')}`);
  }
  programs.set(src, p);
  return p;
}

/**
 * O braço que segura, visto da junta do ombro (1 unidade = 100 px): a mão sai do lado do pote, no ângulo `from` (0 = de lado, para a frente cresce), a `y` do ombro.
 * O cotovelo sai da conta de dois ossos, puxado para `pole`. `flip` só troca a altura: uma mão pega mais em cima, a outra mais embaixo.
 */
const LEN = [0.966, 1.070]; // da costura ao cotovelo e dele ao punho
export const HAND = { y: [-1.42, -1.86], from: -.25, pole: [.6, -.2, -.75], jar: [-.72, .95, .55], palm: .055 };
export function grip(flip, cut, h = HAND) {
  const [jx, jz, r] = h.jar, R = r + h.palm, w = [jx + R * Math.cos(h.from), h.y[flip ? 0 : 1], jz + R * Math.sin(h.from)];
  return { elbow: joint(w, h.pole, cut), wrist: w, jar: h.jar };
}
/** O cotovelo, pela conta de dois ossos. */
function joint(w, pole, cut) {
  const c = [.03, -cut, 0], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const d = w.map((x, i) => x - c[i]), n = Math.hypot(...d), u = unit(d), a = (LEN[0] ** 2 - LEN[1] ** 2 + n * n) / (2 * n), out = Math.sqrt(Math.max(0, LEN[0] ** 2 - a * a));
  const k = dot(pole, u), side = unit(pole.map((x, i) => x - k * u[i]));
  return c.map((x, i) => x + a * u[i] + out * side[i]);
}

/**
 * As poses de três ossos, vistas da junta da peça do lado direito (x para fora, y para cima, z para quem olha; 1 = 100 px).
 * No braço o cotovelo sai da conta, puxado para `pole`; na perna vale a direção da coxa e da canela. `end` é para onde a mão ou a sola aponta, `top` o dorso da mão ou os dedos do pé.
 */
const LEG = [1.553, 1.463]; // do quadril ao joelho e dele ao tornozelo
export const POSES = {
  'arm-lotus': { bend: 2, wrist: [.42, -2.00, .96], pole: [.8, .1, -.5], end: [.18, -.72, .67], top: [.1, .67, .74] },
  'leg-lotus': { bend: 2, knee: [1.04, -.38, 1.12], ankle: [-.40, -.15, .95], end: [-.05, .72, .69], top: [-.97, .16, 0] },
  'arm-read': { bend: 3, wrist: [.02, -1.56, .74], pole: [.7, -.6, -.5], end: [-.80, .42, .42], top: [-.05, .10, .98], jar: [-.72, -1.16, 1.05] },
};
const unit = (a) => a.map((x) => x / Math.hypot(...a)), toward = (a, b, n) => { const u = unit(b.map((x, i) => x - a[i])); return a.map((x, i) => x + u[i] * n); };
function posed(name, cut) {
  const h = POSES[name], end = unit(h.end), top = unit(h.top), rest = { end, top, jar: h.jar || [0, 0, 0] };
  if (h.knee) { const elbow = toward([0, 0, 0], h.knee, LEG[0]); return { ...rest, elbow, wrist: toward(elbow, h.ankle, LEG[1]) }; }
  return { ...rest, wrist: h.wrist, elbow: joint(h.wrist, h.pole, cut) };
}

/** `neck`: na cabeça, o giro do tronco; com ele, o que passa por trás do pescoço fica de fora (com `mask: 2`, só isso aparece). `cut`: onde a peça encontra o tronco (altura do pescoço na cabeça e no tronco, distância abaixo do ombro no braço); `nape`: material da peça ali. */
export async function render({ body, src, cut = 0, nape = 'FLESH', on = 0, kind = 'head', seam = -1, bend = 0, box, flip = false, shut = false, yaw = 0, mask = false, scale = 1.4, aa = 2, colors = {}, tile = 72, hand, pose, pitch = 0, neck = null }) {
  const [bx, by, bw, bh] = box, w = Math.round(bw * scale), h = Math.round(bh * scale);
  canvas.width = w; canvas.height = h;
  let t = performance.now();
  const p = program(body, cut, nape, src), u = (n) => gl.getUniformLocation(p, n);
  gl.viewport(0, 0, w, h);
  gl.useProgram(p);
  gl.uniform2f(u('uRes'), w, h);
  gl.uniform4f(u('uBox'), (flip ? -(bx + bw) : bx) / 100, -(by + bh) / 100, bw / 100, bh / 100);
  gl.uniform1f(u('uFlip'), flip ? -1 : 1);
  gl.uniform1f(u('uYaw'), yaw);
  gl.uniform1f(u('uAA'), aa);
  gl.uniform1f(u('uShut'), +shut);
  gl.uniform1f(u('uMask'), +mask);
  gl.uniform1f(u('uKind'), ['head', 'torso', 'arm', 'leg'].indexOf(kind));
  gl.uniform1f(u('uSeam'), seam);
  gl.uniform1f(u('uBend'), pose ? POSES[pose].bend : bend);
  gl.uniform1f(u('uPitch'), pitch);
  gl.uniform2f(u('uNeck'), +(neck !== null), neck || 0);
  if (pose || (kind === 'arm' && bend)) { const g = pose ? posed(pose, cut) : grip(flip, cut, { ...HAND, ...hand }); if (pose) { gl.uniform3fv(u('uEnd'), g.end); gl.uniform3fv(u('uEndN'), g.top); } gl.uniform3fv(u('uElbow'), g.elbow); gl.uniform3fv(u('uWrist'), g.wrist); gl.uniform3fv(u('uGrip'), g.jar); }
  const c = { A: '#8a8f6a', B: '#8a5a50', C: '#5a4a3a', E: '#ff7a20', ...colors };
  for (const k of 'ABCE') gl.uniform3fv(u(`u${k}`), hex(c[k]));
  gl.uniform1f(u('uOn'), on);
  gl.enable(gl.SCISSOR_TEST);
  const px = new Uint8Array(4);
  gl.scissor(0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // aqui o driver compila de verdade
  stats.compile += performance.now() - t; t = performance.now();
  for (let y = 0; y < h; y += tile) {
    for (let x = 0; x < w; x += tile) { gl.scissor(x, y, tile, tile); gl.drawArrays(gl.TRIANGLES, 0, 3); const a = performance.now(); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); stats.worst = Math.max(stats.worst, performance.now() - a); stats.tiles++; }
    if (gl.isContextLost()) throw new Error('a placa de vídeo reiniciou no meio do desenho');
    await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
  }
  stats.draw += performance.now() - t;
  gl.disable(gl.SCISSOR_TEST);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  out.getContext('2d').drawImage(canvas, 0, 0);
  return out;
}
