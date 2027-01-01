// Esqueleto comum: onde cada peça encaixa. A junta de toda peça fica em (0,0) da própria caixa.
export const BOX = { head: [-141, -232, 282, 290], torso: [-128, -342, 256, 402], arm: [-80, -90, 225, 495], leg: [-85, -60, 215, 420] };
/** Braço dobrado, segurando algo na frente da barriga. */
export const HOLD = [-125, -90, 240, 345];
/** As poses de cada categoria do foco: sentado em lótus e lendo. O lado esquerdo é o espelho do direito. */
export const POSE = { 'arm-lotus': [-60, -90, 215, 390], 'leg-lotus': [-120, -70, 320, 175], 'arm-read': [-125, -90, 260, 330], 'head-read': BOX.head };
/** Jarro de tomates e busto do guru (a origem da cabeça é a base do pescoço). */
export const JAR = [-75, -125, 150, 230];
/** O livro aberto da pose de leitura, em volta do próprio centro. */
export const BOOK = [-80, -70, 160, 130];
export const GURU = { head: [-150, -240, 300, 440], body: [-215, -95, 430, 475] };
export const STAGE = { w: 640, h: 896, ground: 860 }; // a folga em cima é para galhos, antenas e chaminé
const CX = STAGE.w / 2, HIP = STAGE.ground - 340;
/** Distância de cada junta ao eixo do corpo. É ela que encolhe quando o corpo gira. */
export const SIDE = { torso: 0, head: 0, armL: -72, armR: 72, legL: -26, legR: 26 };
const HEIGHT = { torso: HIP, armL: HIP - 216, armR: HIP - 216, legL: HIP, legR: HIP };
/** A altura da cabeça depende do tronco: ver `neckY`. */
export const JOINT = Object.fromEntries(Object.keys(SIDE).map((k) => [k, [CX + SIDE[k], HEIGHT[k]]]));

/** O pescoço é do tronco. Aqui, a que altura acima do quadril ele encontra a cabeça. Ali não há costura: a nuca se dissolve na pele do tronco. */
export const NECK = { remendo: 294, planta: 288, brejo: 284, fungo: 290, lata: 282, corda: 296, mergulho: 286, volt: 290, gosma: 285, abobora: 290, mumia: 293, diabrete: 300, idolo: 296, harpia: 292, dolorosa: 288, esboco: 292, astro: 292, esfolado: 292, nosferatu: 294, prometeu: 288, visitante: 292, lobo: 284, peste: 290, pierro: 290, carranca: 288, careta: 288, cosmonauta: 286, vulto: 290, anfitria: 292, carpideira: 294, gorgona: 292, condessa: 296, dama: 290, sereia: 290, sutura: 290 };
export const neckY = (torso) => HIP - NECK[torso];

/** Cabeças com cabelo, véu ou outra coisa que passa por trás do pescoço: essa parte tem imagem própria (`-b`), que fica embaixo do tronco. */
export const BEHIND = ['abobora', 'brejo', 'carpideira', 'diabrete', 'idolo', 'mergulho', 'mumia', 'sereia', 'sutura'];

/** O ombro também é do tronco. O braço se costura abaixo dele, neste ponto (para fora e para baixo da junta), e é em volta dele que gira. */
export const SEW = [3, 36];

/** Tira da cabeça olhando de um lado para o outro. O quadro do meio é de frente. */
export const TURN = { frames: 21, step: 0.076 };

/** Giro: cada peça tem uma folha com 24 vistas (6 colunas, 4 linhas). A caixa é simétrica, com `half` px para cada lado da junta. */
export const SPIN = { frames: 24, cols: 6, rows: 4, half: { head: 141, torso: 128, arm: 140, leg: 125 } };
export const yawOf = (frame) => (frame / SPIN.frames) * Math.PI * 2;
