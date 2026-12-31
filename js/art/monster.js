// Catálogo de peças e montagem do monstro. As imagens vêm da forja (tools/forge).
import { BOX, HOLD, JAR, STAGE, JOINT, SIDE, SPIN, yawOf } from './rig.js';
import { t } from '../core/i18n.js';
export { STAGE };

export const MONSTERS = Object.fromEntries([
  ['remendo', 'bio', 1, 'Costurado', '#87856a', 'Três corpos, uma costura. Nenhum deles tinha nome.'],
  ['planta', 'bio', 2, 'Enxerto', '#5f4a34', 'Enterrado no quintal. Voltou na primavera.'],
  ['brejo', 'bio', 3, 'Afogado', '#66757a', 'Onze semanas no fundo do reservatório.'],
  ['fungo', 'bio', 4, 'Hospedeiro', '#8d6b48', 'O corpo anda. Quem decide é o fungo.'],
  ['lata', 'mec', 1, 'Fornalha', '#7a4a30', 'Caldeira do porão. Há ossos na grelha.'],
  ['corda', 'mec', 2, 'Autômata', '#a39a86', 'Deram corda em 1911. Ainda não parou.'],
  ['mergulho', 'mec', 3, 'Escafandro', '#7d5a2c', 'O mergulhador não voltou. O traje, sim.'],
  ['volt', 'mec', 4, 'Transmissor', '#6d6a5c', 'Recebe um canal que saiu do ar.'],
  ['gosma', 'alq', 1, 'Dissolvido', '#5e6338', 'Resto do tacho nº 4. Ainda enxerga.'],
  ['abobora', 'alq', 2, 'Espantalho', '#5d4d33', 'Nem os corvos chegam perto da plantação.'],
  ['mumia', 'alq', 3, 'Embalsamado', '#857758', 'Selaram a boca duas vezes. Não adiantou.'],
  ['diabrete', 'alq', 4, 'Bode', '#66493f', 'Veio quando chamaram.'],
].map(([id, sci, tier, name, main, note]) => [id, { id, sci, tier, name, main, note }]));

export const SLOT_KINDS = ['head', 'torso', 'arm', 'leg'];
export const KIND_NAME = { head: 'Cabeça', torso: 'Tronco', arm: 'Braço', leg: 'Perna' };
export const SLOTS = {
  head: { kind: 'head', name: 'Cabeça' },
  torso: { kind: 'torso', name: 'Tronco' },
  armL: { kind: 'arm', name: 'Braço esquerdo', short: 'Braço E', flip: true },
  armR: { kind: 'arm', name: 'Braço direito', short: 'Braço D' },
  legL: { kind: 'leg', name: 'Perna esquerda', short: 'Perna E', flip: true },
  legR: { kind: 'leg', name: 'Perna direita', short: 'Perna D' },
};

export const PARTS = Object.values(MONSTERS).flatMap((m) =>
  SLOT_KINDS.map((kind) => ({ id: `${m.id}-${kind}`, monster: m.id, kind, sci: m.sci, tier: m.tier })));
export const PART = Object.fromEntries(PARTS.map((p) => [p.id, p]));

// `mix` é o modo de mistura: a cor troca só o tom, o carvão escurece e a cal clareia.
export const DYES = [
  { id: null, name: 'Original', level: 1 },
  { id: '#74753a', name: 'Bile', level: 1 },
  { id: '#85503a', name: 'Ferrugem', level: 2 },
  { id: '#546f7a', name: 'Cianose', level: 3 },
  { id: '#96804a', name: 'Icterícia', level: 4 },
  { id: '#5d4c66', name: 'Necrose', level: 5 },
  { id: '#87403a', name: 'Carne viva', level: 6 },
  { id: '#3b3634', name: 'Carvão', level: 8, mix: 'multiply' },
  { id: '#c4bfae', name: 'Cal', level: 10, mix: 'soft-light' },
];

/** Todas as imagens de peças, para guardar no aparelho e usar sem internet. */
export const partUrl = (id, { flip = false, shut = false } = {}) => `art/${id}${flip && /arm|leg/.test(id) ? '-l' : shut && id.endsWith('head') ? '-shut' : ''}.webp`;

const pct = (n) => `${Math.round(n * 1e4) / 100}%`;
const dyeLayer = (id, dye, flip, film = '') => {
  if (!dye) return '';
  const mask = `url(art/${id}${film}-m.webp)`, mode = DYES.find((d) => d.id === dye)?.mix || 'color';
  return `<i class="dye" style="background:${dye};mix-blend-mode:${mode};-webkit-mask-image:${mask};mask-image:${mask}${flip ? ';transform:scaleX(-1)' : ''}"></i>`;
};

/** Jarro de tomates na frente da barriga: vidro, tomates até `--fill` e a armação por cima. */
export const jarHtml = () => { const [x, y, w, h] = JAR, k = 0.98, cx = STAGE.w / 2, cy = JOINT.torso[1] - 72; return `<span class="jar" style="left:${pct((cx + x * k) / STAGE.w)};top:${pct((cy + y * k) / STAGE.h)};width:${pct((w * k) / STAGE.w)};aspect-ratio:${w}/${h}"><i class="jar-fill"></i><i class="jar-rim"></i></span>`; };

/** Miniatura de uma peça, recortada na parte que tem desenho. */
const VIEW = { head: [-128, -256, 256, 256], torso: [-110, -282, 220, 336], arm: [-46, -40, 113, 440], leg: [-51, -30, 123, 382] };
export function partThumb(id, { flip = false } = {}) {
  const kind = PART[id].kind, [bx, by, bw, bh] = BOX[kind], [vx, vy, vw, vh] = VIEW[kind];
  const left = flip ? (bx + bw - vx - vw) : vx - bx;
  return `<span class="crop" style="aspect-ratio:${vw}/${vh}"><img src="${partUrl(id, { flip })}" alt="" loading="lazy" draggable="false" style="width:${pct(bw / vw)};left:${pct(-left / vw)};top:${pct((by - vy) / vh)}"></span>`;
}

// ---------- montagem ----------
export const starterLook = (monster) => Object.fromEntries(Object.entries(SLOTS).map(([slot, s]) => [slot, { v: `${monster}-${s.kind}`, dye: null }]));

export function lookOf(docs) {
  const look = {};
  for (const [slot, s] of Object.entries(SLOTS)) {
    const e = docs.profile?.[`slot_${slot}`];
    if (e && PART[e.v]) look[slot] = { v: e.v, dye: e.dye || null };
    else look[slot] = { v: `${docs.profile?.starter?.v || 'remendo'}-${s.kind}`, dye: null };
  }
  return look;
}

// ---------- giro ----------
const spinFile = (id, flip) => `art/${id}-spin${flip ? '-l' : ''}.webp`;
export const spinUrls = (look) => [...new Set(Object.entries(SLOTS).flatMap(([slot, s]) => { const { v, dye } = look[slot]; return [spinFile(v, s.flip), ...(dye ? [`art/${v}-spin-m.webp`] : [])]; }))];

/** Atributos do monstro numa vista do giro: qual quadro mostrar e que lado do corpo fica atrás. De frente, nada. */
export function spinView(frame) {
  if (!frame) return null;
  const a = yawOf(frame), s = Math.sin(a), mirror = SPIN.frames - frame, at = (f) => [f % SPIN.cols, Math.floor(f / SPIN.cols)], [col, row] = at(frame), [mcol, mrow] = at(mirror);
  return { far: s > 0.3 ? 'R' : s < -0.3 ? 'L' : 'none', style: `--c:${Math.cos(a).toFixed(3)};--col:${col};--row:${row};--mcol:${mcol};--mrow:${mrow}` };
}

/** A folha da peça, centrada na junta. A máscara da tinta do lado esquerdo é a do direito espelhada. */
function spinLayer(s, flip, id, dye) {
  const [bx, , bw] = BOX[s.kind], half = SPIN.half[s.kind], left = (flip ? bx + bw : -bx) - half;
  const tint = dyeLayer(id, dye, false, '-spin').replace('class="dye"', `class="dye${flip ? ' flip' : ''}"`);
  return `<span class="spin" style="left:${pct(left / bw)};width:${pct((half * 2) / bw)}"><img alt="" draggable="false" src="${spinFile(id, flip)}">${tint}</span>`;
}

function piece(slot, look, shut, spin, hold) {
  const s = SLOTS[slot], flip = !!s.flip, { v, dye } = look[slot], bent = hold && s.kind === 'arm', [bx, by, bw, bh] = bent ? HOLD : BOX[s.kind], [jx, jy] = JOINT[slot];
  const x = flip ? jx - (bx + bw) : jx + bx, ox = flip ? (bx + bw) / bw : -bx / bw;
  const style = `left:${pct(x / STAGE.w)};top:${pct((jy + by) / STAGE.h)};width:${pct(bw / STAGE.w)};aspect-ratio:${bw}/${bh};transform-origin:${pct(ox)} ${pct(-by / bh)}${SIDE[slot] ? `;--off:${pct(SIDE[slot] / bw)}` : ''}`;
  if (bent) return `<span class="piece ${slot}" style="${style}"><img alt="" draggable="false" src="art/${v}-hold${flip ? '-l' : ''}.webp">${dyeLayer(v, dye, flip, '-hold')}</span>`;
  const img = `<img alt="" draggable="false" src="${partUrl(v, { flip, shut })}">${dyeLayer(v, dye, flip)}`;
  // O braço dobra no cotovelo; a cabeça de olhos abertos é uma tira de ângulos (ver idle.js).
  const body = s.kind === 'arm' ? `<span class="up">${img}</span><span class="fore">${img}</span>`
    : s.kind === 'head' && !shut ? `<span class="film"><span class="strip"><img alt="" draggable="false" src="art/${v}-turn.webp">${dyeLayer(v, dye, false, '-turn')}</span></span>` : img;
  return `<span class="piece ${slot}" style="${style}">${body}${spin ? spinLayer(s, flip, v, dye) : ''}</span>`;
}

/** HTML do monstro inteiro; o contêiner precisa da classe `monster`. `closed` fecha os olhos e apaga as brasas; `spin` inclui as vistas do giro; `hold` dobra os braços em volta do que vier em `prop`. */
export function monsterHtml(look, { closed = false, spin = false, hold = false, prop = '' } = {}) {
  const p = (slot) => piece(slot, look, closed && slot === 'head', spin, hold);
  return `<div class="legs">${p('legL')}${p('legR')}</div><div class="upper">${p('torso')}${prop}${p('armL')}${p('armR')}${p('head')}</div>`;
}

export const describeLook = (look) => Object.entries(SLOTS).map(([slot, s]) => `${t(s.name)}: ${t(MONSTERS[PART[look[slot].v].monster].name)}`).join('; ');
