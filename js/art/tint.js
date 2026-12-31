// Tinta: pinta a peça uma vez só, num canvas, e guarda a imagem pronta.
// Antes a cor era uma camada por cima, recortada por uma máscara; enquanto a máscara não chegava, o celular mostrava um bloco de cor.
import { SPIN } from './rig.js';

const FORCE = 0.64, KEEP = 48, RETRY = 8000; // quanto a cor pesa; quantas imagens prontas ficam na memória; espera depois de uma falha
const jobs = new Map(); // chave -> { url, wait, bad }
let open = 0, queue = Promise.resolve();

const keyOf = (job) => `${job.src}|${job.color}`;
const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

/** A cor no formato da máscara. `flip`: 'x' espelha a imagem; 'spin' usa, em cada vista do giro, a vista oposta espelhada. */
function stencil(mask, img, w, h, color, flip) {
  const [c, x] = canvas(w, h);
  if (flip === 'spin') {
    const { frames, cols, rows } = SPIN, cw = w / cols, ch = h / rows, mw = mask.naturalWidth / cols, mh = mask.naturalHeight / rows;
    for (let f = 0; f < frames; f++) {
      const m = (frames - f) % frames;
      x.setTransform(-1, 0, 0, 1, ((f % cols) + 1) * cw, Math.floor(f / cols) * ch);
      x.drawImage(mask, (m % cols) * mw, Math.floor(m / cols) * mh, mw, mh, 0, 0, cw, ch);
    }
  } else {
    if (flip) x.setTransform(-1, 0, 0, 1, w, 0);
    x.drawImage(mask, 0, 0, w, h);
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-in'; // a cor nunca passa da borda da peça
  x.drawImage(img, 0, 0);
  return c;
}

async function draw(img, mask, { color, mode, flip }) {
  const w = img.naturalWidth, h = img.naturalHeight, [c, x] = canvas(w, h), film = stencil(mask, img, w, h, color, flip);
  x.drawImage(img, 0, 0);
  x.globalAlpha = FORCE;
  x.globalCompositeOperation = mode;
  x.drawImage(film, 0, 0);
  const blob = await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('canvas'))), 'image/webp', 0.92));
  film.width = c.width = 0; // o Safari demora a devolver a memória de canvas
  const url = URL.createObjectURL(blob);
  await load(url);
  return url;
}

/** Baixa peça e máscara juntas; pinta uma de cada vez, para não encher a memória do celular. */
async function paint(job) {
  const got = await Promise.all([load(job.src), load(job.mask)]), mine = queue.then(() => draw(...got, job));
  queue = mine.catch(() => {});
  return mine;
}

/** Há peças sendo pintadas agora? */
export const painting = () => open > 0;

/** Endereço da peça pintada, ou `null` enquanto ela não fica pronta. Pedir já começa a pintar. */
export function tinted(job) {
  const key = keyOf(job), have = jobs.get(key);
  if (have && !(have.bad && Date.now() - have.bad > RETRY)) { if (have.url) { jobs.delete(key); jobs.set(key, have); } return have.url; } // as usadas há pouco vão para o fim da fila
  const e = { url: null, bad: 0 };
  open++;
  e.wait = paint(job).then((url) => { e.url = url; }, (x) => { e.bad = Date.now(); throw x; }).finally(() => { open--; document.dispatchEvent(new Event('tinta')); });
  e.wait.catch(() => {});
  jobs.set(key, e);
  for (const [k, old] of jobs) { if (jobs.size <= KEEP) break; if (old.url) { jobs.delete(k); setTimeout(() => URL.revokeObjectURL(old.url), 4000); } }
  return null;
}

export const isTinted = (list) => list.every((job) => jobs.get(keyOf(job))?.url);
/** Espera uma lista de peças ficar pintada; falha se uma delas não chegar. */
export const allTinted = (list) => Promise.all(list.map((job) => { tinted(job); return jobs.get(keyOf(job)).wait; }));
