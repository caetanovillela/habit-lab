// Esqueleto comum: onde cada peça encaixa. A junta de toda peça fica em (0,0) da própria caixa.
export const BOX = { head: [-141, -262, 282, 290], torso: [-128, -294, 256, 354], arm: [-80, -90, 225, 495], leg: [-85, -60, 215, 420] };
/** Braço dobrado, segurando algo na frente da barriga. */
export const HOLD = [-180, -90, 280, 330];
/** Jarro de tomates e busto do guru (a origem da cabeça é a base do pescoço). */
export const JAR = [-75, -125, 150, 230];
export const GURU = { head: [-150, -240, 300, 440], body: [-215, -95, 430, 475] };
export const STAGE = { w: 640, h: 864, ground: 828 };
const CX = STAGE.w / 2, HIP = STAGE.ground - 340;
/** Distância de cada junta ao eixo do corpo. É ela que encolhe quando o corpo gira. */
export const SIDE = { torso: 0, head: 0, armL: -72, armR: 72, legL: -26, legR: 26 };
const HEIGHT = { torso: HIP, head: HIP - 240, armL: HIP - 216, armR: HIP - 216, legL: HIP, legR: HIP };
export const JOINT = Object.fromEntries(Object.keys(SIDE).map((k) => [k, [CX + SIDE[k], HEIGHT[k]]]));

/** Tira da cabeça olhando de um lado para o outro. O quadro do meio é de frente. */
export const TURN = { frames: 21, step: 0.076 };

/** Giro: cada peça tem uma folha com 24 vistas (6 colunas, 4 linhas). A caixa é simétrica, com `half` px para cada lado da junta. */
export const SPIN = { frames: 24, cols: 6, rows: 4, half: { head: 141, torso: 128, arm: 140, leg: 125 } };
export const yawOf = (frame) => (frame / SPIN.frames) * Math.PI * 2;
