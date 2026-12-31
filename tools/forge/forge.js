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
function program(body, src = HEAD + body + TAIL) {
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

export async function render({ body, src, on = 0, kind = 'head', seam = -1, bend = 0, box, flip = false, shut = false, yaw = 0, mask = false, scale = 1.4, aa = 2, colors = {}, tile = 72 }) {
  const [bx, by, bw, bh] = box, w = Math.round(bw * scale), h = Math.round(bh * scale);
  canvas.width = w; canvas.height = h;
  let t = performance.now();
  const p = program(body, src), u = (n) => gl.getUniformLocation(p, n);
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
  gl.uniform1f(u('uBend'), bend);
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
