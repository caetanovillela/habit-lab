// Catálogo de peças e montagem do monstro. As imagens vêm da forja (tools/forge).
import { BEHIND, BOOK, BOX, HOLD, JAR, POSE, STAGE, JOINT, SEW, SIDE, SPIN, neckY, yawOf } from './rig.js';
import { tinted, allTinted, isTinted } from './tint.js';
import { t } from '../core/i18n.js';
export { STAGE };

/** O corpo com que todo mundo começa. É de todos, sem custo. */
export const BASE = 'esboco';
export const MONSTERS = Object.fromEntries([
  [BASE, 'mec', 0, 'Esboço', '#b9925f', 'Madeira ainda por entalhar. O resto é com você.'],
  ['remendo', 'bio', 1, 'Costurado', '#87856a', 'Três corpos, uma costura. Nenhum deles tinha nome.'],
  ['lata', 'mec', 1, 'Fornalha', '#7a4a30', 'Caldeira do porão. Há ossos na grelha.'],
  ['gosma', 'alq', 1, 'Dissolvido', '#5e6338', 'Resto do tacho nº 4. Ainda enxerga.'],
  ['idolo', 'mec', 1, 'Ídolo', '#b3aaa0', 'Foi verme, foi anjo. Acabou no altar errado.'],
  ['carpideira', 'alq', 1, 'Carpideira', '#a8a79c', 'Pagaram para ela chorar num enterro. Não parou mais.'],
  ['pierro', 'alq', 1, 'Pierrô', '#c4beb0', 'A lágrima é pintada. O resto, não.'],
  ['vulto', 'mec', 1, 'Vulto', '#3f3a34', 'Parado na mesma esquina, com qualquer tempo.'],
  ['planta', 'bio', 2, 'Enxerto', '#5f4a34', 'Enterrado no quintal. Voltou na primavera.'],
  ['corda', 'mec', 2, 'Autômata', '#a39a86', 'Deram corda em 1911. Ainda não parou.'],
  ['abobora', 'alq', 2, 'Espantalho', '#5d4d33', 'Nem os corvos chegam perto da plantação.'],
  ['dolorosa', 'alq', 2, 'Dolorosa', '#a5a29a', 'Mármore por fora. Chora às quintas-feiras.'],
  ['lobo', 'bio', 2, 'Lobisomem', '#4f4238', 'Acorda sem camisa e sem vizinhos.'],
  ['anfitria', 'mec', 2, 'Anfitriã', '#c79a78', 'Sorri desde 1962. O jantar está servido.'],
  ['peste', 'alq', 2, 'Médico da Peste', '#3a342c', 'O bico guarda lavanda. O resto cheira pior.'],
  ['carranca', 'alq', 2, 'Carranca', '#8f2f22', 'Espantava maus espíritos na proa. Um deles ficou.'],
  ['careta', 'bio', 2, 'Careta', '#b5a595', 'Ri com as duas mãos.'],
  ['cosmonauta', 'mec', 2, 'Cosmonauta', '#b0a894', 'Ainda transmite. A órbita acabou em 1967.'],
  ['brejo', 'bio', 3, 'Afogado', '#66757a', 'Onze semanas no fundo do reservatório.'],
  ['harpia', 'bio', 3, 'Harpia', '#8f877c', 'Pousou no poste da esquina. Sabe a que horas você dorme.'],
  ['mergulho', 'mec', 3, 'Escafandro', '#7d5a2c', 'O mergulhador não voltou. O traje, sim.'],
  ['mumia', 'alq', 3, 'Embalsamado', '#857758', 'Selaram a boca duas vezes. Não adiantou.'],
  ['nosferatu', 'alq', 3, 'Nosferatu', '#bdb7a4', 'Dormiu em terra estrangeira. Acordou com sede.'],
  ['prometeu', 'bio', 3, 'Prometeu', '#87906c', 'O doutor fugiu quando os olhos abriram.'],
  ['condessa', 'alq', 3, 'Condessa', '#5a1420', 'O vestido já foi branco.'],
  ['dama', 'mec', 3, 'Dama de Ferro', '#6a5a4c', 'Por dentro, os pregos são maiores.'],
  ['sereia', 'bio', 3, 'Sereia', '#4d7078', 'A luz não é para você achar o caminho.'],
  ['fungo', 'bio', 4, 'Hospedeiro', '#8d6b48', 'O corpo anda. Quem decide é o fungo.'],
  ['volt', 'mec', 4, 'Transmissor', '#6d6a5c', 'Recebe um canal que saiu do ar.'],
  ['diabrete', 'alq', 4, 'Bode', '#66493f', 'Veio quando chamaram.'],
  ['esfolado', 'bio', 4, 'Esfolado', '#7a2a20', 'Tirou a pele porque fazia calor.'],
  ['visitante', 'bio', 4, 'Visitante', '#929a92', 'Três médicos assinaram o laudo. Nenhum se lembra.'],
  ['gorgona', 'bio', 4, 'Górgona', '#5d7a4c', 'Não olhe. Tarde demais.'],
  ['astro', 'mec', 4, 'Supernova', '#cdc3be', 'O último show foi em 1998. A plateia ainda não voltou.'],
  ['sutura', 'alq', 5, 'Sutura', '#8f8262', 'O Mestre em pessoa. Costurou todos os outros antes de se costurar.'],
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
export const setOf = (monster) => SLOT_KINDS.map((k) => PART[`${monster}-${k}`]);
export const cardUrl = (monster) => `art/${monster}-card.webp`; // o conjunto inteiro, para a loja

// As tintas não se compram: cada uma libera num nível. `mix` é o modo de mistura: a cor troca só o tom, o carvão escurece e a cal clareia.
export const DYES = [
  { id: null, name: 'Original', level: 1 },
  { id: '#74753a', name: 'Bile', level: 1 },
  { id: '#85503a', name: 'Ferrugem', level: 2 },
  { id: '#546f7a', name: 'Cianose', level: 3 },
  { id: '#96804a', name: 'Icterícia', level: 4 },
  { id: '#5d4c66', name: 'Necrose', level: 5 },
  { id: '#87403a', name: 'Carne viva', level: 6 },
  { id: '#4d6340', name: 'Musgo', level: 7 },
  { id: '#3b3634', name: 'Carvão', level: 8, mix: 'multiply' },
  { id: '#652a3c', name: 'Vinho', level: 9 },
  { id: '#c4bfae', name: 'Cal', level: 10, mix: 'soft-light' },
  { id: '#3a5488', name: 'Cobalto', level: 11 },
  { id: '#a3982f', name: 'Enxofre', level: 12 },
  { id: '#2f5a5e', name: 'Petróleo', level: 14 },
  { id: '#a8697a', name: 'Rosa morta', level: 16 },
  { id: '#5a3a8c', name: 'Violeta', level: 18 },
  { id: '#b5892f', name: 'Ouro velho', level: 20 },
];

/** Todas as imagens de peças, para guardar no aparelho e usar sem internet. */
export const partUrl = (id, { flip = false, shut = false } = {}) => `art/${id}${flip && /arm|leg/.test(id) ? '-l' : shut && id.endsWith('head') ? '-shut' : ''}.webp`;

const pct = (n) => `${Math.round(n * 1e4) / 100}%`;
const mixOf = (dye) => DYES.find((d) => d.id === dye)?.mix || 'color';
const job = (src, mask, dye, flip = '') => ({ src, mask: `art/${mask}-m.webp`, color: dye, mode: mixOf(dye), flip });
/** O arquivo da peça, já na cor escolhida. Enquanto a tinta não fica pronta, vale o original. */
const inked = (src, mask, dye, flip) => (dye && tinted(job(src, mask, dye, flip))) || src;

// O vidro de cada objeto, nas medidas de JAR. O pote de tomates tem o dele no CSS.
const GLASS = {
  honey: '<rect x="-52" y="-88" width="104" height="174" rx="9"/><path class="shine" d="M43 -70V40"/>',
  hourglass: '<path d="M-42 -93C-52 -50 -50 -30 -6 -5C-50 20 -52 40 -42 83H42C52 40 50 20 6 -5C50 -30 52 -50 42 -93Z"/><path class="shine" d="M37 -80C41 -54 38 -40 27 -28M27 20C37 32 40 46 38 66"/>',
  flask: '<path d="M-15 -95V-27A58 58 0 1 0 15 -27V-95Z"/><path class="shine" d="M8 -88V-34M33 -8A48 48 0 0 1 46 36"/>',
};
const at = (x, y, w, h) => `left:${pct(x / STAGE.w)};top:${pct(y / STAGE.h)};width:${pct(w / STAGE.w)};aspect-ratio:${w}/${h}`;
/** O que o monstro segura na câmara (jar, honey, hourglass, flask ou book): conteúdo até `--fill`, vidro e a armação por cima. */
export const propHtml = (kind) => {
  if (kind === 'book') return `<span class="prop book" style="${at(STAGE.w / 2 + BOOK[0], JOINT.torso[1] - 100 + BOOK[1], BOOK[2], BOOK[3])}"><i class="fill"></i><span class="leaves"><b></b></span><i class="rim"></i></span>`; // capas por fora, folhas por trás
  const [x, y, w, h] = JAR, k = 0.98, cx = STAGE.w / 2, cy = JOINT.torso[1] - 72;
  const glass = GLASS[kind] ? `<svg viewBox="${JAR.join(' ')}" aria-hidden="true"><defs><linearGradient id="vidro"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".22" stop-color="#fff" stop-opacity=".10"/><stop offset=".76" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity=".34"/></linearGradient></defs>${GLASS[kind]}</svg>` : '';
  return `<span class="prop ${kind}" style="left:${pct((cx + x * k) / STAGE.w)};top:${pct((cy + y * k) / STAGE.h)};width:${pct((w * k) / STAGE.w)};aspect-ratio:${w}/${h}"><i class="fill"></i>${kind === 'hourglass' ? '<i class="fill rest"></i><b></b>' : ''}${glass}<i class="rim"></i></span>`;
};

/** Miniatura de uma peça, recortada na parte que tem desenho. As da loja são imagens pequenas à parte (cards.py); `big` recorta a imagem inteira. */
const VIEW = { head: [-128, -224, 256, 256], torso: [-122, -332, 244, 384], arm: [-46, 14, 113, 386], leg: [-51, -30, 123, 382] };
export function partThumb(id, { flip = false, big = false } = {}) {
  const kind = PART[id].kind, [bx, by, bw] = BOX[kind], [vx, vy, vw, vh] = VIEW[kind];
  if (!big) return `<span class="crop" style="aspect-ratio:${vw}/${vh}"><img src="art/${id}-mini.webp" alt="" loading="lazy" fetchpriority="low" draggable="false" style="width:100%;height:100%${flip && /arm|leg/.test(kind) ? ';scale:-1 1' : ''}"></span>`;
  const left = flip ? (bx + bw - vx - vw) : vx - bx;
  const img = (src) => `<img src="${src}" alt="" draggable="false" style="width:${pct(bw / vw)};left:${pct(-left / vw)};top:${pct((by - vy) / vh)}">`;
  return `<span class="crop" style="aspect-ratio:${vw}/${vh}">${hasBack(id) ? img(`art/${id}-b.webp`) : ''}${img(partUrl(id, { flip }))}</span>`;
}

// ---------- montagem ----------
export const starterLook = (monster) => Object.fromEntries(Object.entries(SLOTS).map(([slot, s]) => [slot, { v: `${monster}-${s.kind}`, dye: null }]));

export function lookOf(docs) {
  const look = {};
  for (const [slot, s] of Object.entries(SLOTS)) {
    const e = docs.profile?.[`slot_${slot}`];
    if (e && PART[e.v]) look[slot] = { v: e.v, dye: e.dye || null };
    else look[slot] = { v: `${docs.profile?.starter?.v || BASE}-${s.kind}`, dye: null };
  }
  return look;
}

// ---------- giro ----------
const spinFile = (id, flip, way = '') => `art/${id}-spin${flip ? '-l' : ''}${way}.webp`;
/** O que cai por trás do pescoço (cabelo, véu) é uma imagem à parte, com `-b` no nome, desenhada embaixo do tronco. */
const hasBack = (id) => BEHIND.some((m) => id === `${m}-head`);
const farFile = (torso) => `art/${torso}-far.webp`; // onde a costura do braço de trás aparece, em cada vista
export const spinUrls = (look) => [...new Set(Object.entries(SLOTS).map(([slot, s]) => spinFile(look[slot].v, s.flip)).concat(farFile(look.torso.v), hasBack(look.head.v) ? spinFile(look.head.v, false, '-b') : []))];
const spinJob = (id, flip, dye, way) => job(spinFile(id, flip, way), `${id}-spin`, dye, flip ? 'spin' : '');

/** As imagens que um monstro precisa de frente e, com `spin`, também girando; e as tintas a preparar. */
export const lookUrls = (look, { spin = false } = {}) => [...new Set([...Object.entries(SLOTS).map(([slot, s]) => (s.kind === 'head' ? `art/${look[slot].v}-turn.webp` : partUrl(look[slot].v, { flip: !!s.flip }))), ...(hasBack(look.head.v) ? [`art/${look.head.v}-turn-b.webp`] : []), ...(spin ? spinUrls(look) : [])])];
const lookJobs = (look, { spin = false } = {}) => Object.entries(SLOTS).flatMap(([slot, s]) => {
  const { v, dye } = look[slot], flip = !!s.flip, back = s.kind === 'head' && hasBack(v);
  if (!dye) return [];
  return [...(back ? [job(`art/${v}-turn-b.webp`, `${v}-turn`, dye), ...(spin ? [spinJob(v, flip, dye, '-b')] : [])] : []), s.kind === 'head' ? job(`art/${v}-turn.webp`, `${v}-turn`, dye) : job(partUrl(v, { flip }), v, dye, flip ? 'x' : ''), ...(spin ? [spinJob(v, flip, dye)] : [])];
});
/** As máscaras de tinta de cada peça, leves: vêm antes de alguém tocar numa cor. */
export const maskUrls = (look) => [...new Set(Object.entries(SLOTS).map(([slot, s]) => `art/${look[slot].v}${s.kind === 'head' ? '-turn' : ''}-m.webp`))];
export const inkReady = (look, opt) => allTinted(lookJobs(look, opt));
export const isInked = (look, opt) => isTinted(lookJobs(look, opt));

/** Atributos do monstro numa vista do giro: qual quadro mostrar e que lado do corpo fica atrás. De frente, nada. */
export function spinView(frame) {
  if (!frame) return null;
  const a = yawOf(frame), s = Math.sin(a), col = frame % SPIN.cols, row = Math.floor(frame / SPIN.cols);
  return { far: s > 0.3 ? 'R' : s < -0.3 ? 'L' : 'none', style: `--c:${Math.cos(a).toFixed(3)};--col:${col};--row:${row}` };
}

/** A folha da peça, centrada na junta. */
function spinLayer(s, flip, id, dye, way = '') {
  const [bx, , bw] = BOX[s.kind], half = SPIN.half[s.kind], left = (flip ? bx + bw : -bx) - half;
  return `<span class="spin" style="left:${pct(left / bw)};width:${pct((half * 2) / bw)}"><img alt="" draggable="false" src="${(dye && tinted(spinJob(id, flip, dye, way))) || spinFile(id, flip, way)}"></span>`;
}

// As poses da câmara que trocam a imagem de uma peça: [caixa, nome do arquivo].
const BENT = {
  hold: { arm: [HOLD, 'hold'] },
  lotus: { arm: [POSE['arm-lotus'], 'lotus'], leg: [POSE['leg-lotus'], 'lotus'] },
  read: { arm: [POSE['arm-read'], 'read'], head: [POSE['head-read'], 'read'] },
};
function piece(slot, look, shut, spin, pose, over) {
  const way = over === 'nape' ? '-b' : '', s = SLOTS[slot], flip = !!s.flip, { v, dye } = look[slot], bent = BENT[pose]?.[s.kind], [bx, by, bw, bh] = bent ? bent[0] : BOX[s.kind], [jx, jy = neckY(PART[look.torso.v].monster)] = JOINT[slot];
  const [sx, sy] = s.kind === 'arm' ? SEW : [0, 0], x = flip ? jx - (bx + bw) : jx + bx, ox = (flip ? bx + bw - sx : sx - bx) / bw;
  const style = `left:${pct(x / STAGE.w)};top:${pct((jy + by) / STAGE.h)};width:${pct(bw / STAGE.w)};aspect-ratio:${bw}/${bh};transform-origin:${pct(ox)} ${pct((sy - by) / bh)}${SIDE[slot] ? `;--off:${pct(SIDE[slot] / bw)}` : ''}`;
  if (over === true) return `<span class="piece ${slot} over" style="${style};--far:url(${new URL(farFile(look.torso.v), document.baseURI)})">${spinLayer(s, flip, v, dye)}</span>`; // só a costura, por cima do ombro
  if (bent) { // no pote cada mão pega numa altura, então cada lado tem a sua máscara; nas outras poses um lado é o espelho do outro
    const file = `${v}-${bent[1]}`, own = pose === 'hold' && flip ? '-l' : '';
    return `<span class="piece ${slot}${over ? ` ${over}` : ''}" style="${style}"><img alt="" draggable="false" src="${inked(`art/${file}${flip ? '-l' : ''}${way}.webp`, file + own, dye, flip && !own ? 'x' : '')}"></span>`;
  }
  const turns = s.kind === 'head' && !shut, img = `<img alt="" draggable="false" src="${turns ? '' : inked(way ? `art/${v}-b.webp` : partUrl(v, { flip, shut }), v, dye, flip ? 'x' : '')}">`;
  // O braço dobra no cotovelo; a cabeça de olhos abertos é uma tira de ângulos (ver idle.js).
  const body = s.kind === 'arm' ? `<span class="up">${img}</span><span class="fore">${img}${pose === 'lift' ? '<i class="bell"></i>' : ''}</span>`
    : turns ? `<span class="film"><span class="strip"><img alt="" draggable="false" src="${inked(`art/${v}-turn${way}.webp`, `${v}-turn`, dye)}"></span></span>` : img;
  return `<span class="piece ${slot}${way ? ' nape' : ''}" style="${style}">${body}${spin ? spinLayer(s, flip, v, dye, way) : ''}</span>`;
}

/** HTML do monstro inteiro; o contêiner precisa da classe `monster`. `closed` fecha os olhos e apaga as brasas; `spin` inclui as vistas do giro; `pose` é a da câmara (hold, lotus, read ou lift), `prop` o que ele segura e `back` o que fica atrás dele. */
export function monsterHtml(look, { closed = false, spin = false, pose = '', prop = '', back = '' } = {}) {
  const p = (slot, over) => piece(slot, look, closed && slot === 'head', spin, pose, over), torso = (hasBack(look.head.v) ? p('head', 'nape') : '') + p('torso');
  // Sentado, as pernas vêm na frente do tronco. A perna direita passa por cima da esquerda, e o pé esquerdo (`sole`) aparece de novo sobre a coxa direita.
  if (pose === 'lotus') return `${back}<div class="upper">${torso}${p('legL')}${p('legR')}${p('legL', 'sole')}${p('armL')}${p('armR')}${p('head')}</div>`;
  return `<div class="legs">${p('legL')}${p('legR')}</div><div class="upper">${torso}${prop}${p('armL')}${p('armR')}${spin ? p('armL', true) + p('armR', true) : ''}${p('head')}</div>`;
}

export const describeLook = (look) => Object.entries(SLOTS).map(([slot, s]) => `${t(s.name)}: ${t(MONSTERS[PART[look[slot].v].monster].name)}`).join('; ');
