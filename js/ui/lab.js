// O palco: a sala, o monstro e a legenda.
import { roomHtml } from '../art/scene.js';
import { monsterHtml, lookOf, describeLook, spinView } from '../art/monster.js';
import { icon } from '../art/icons.js';
import { t } from '../core/i18n.js';
import { esc } from './dom.js';

export function lab(app, { look = lookOf(app.store.docs), pose = '', charge = 1, closed = false, caption = '', name = '', extra = '', cls = '', spin = false, frame = 0, guru = false } = {}) {
  const v = spin && spinView(frame);
  return `<section class="lab ${cls}" style="--charge:${charge.toFixed(2)}" data-charge="${charge >= 1 ? 'full' : charge > 0 ? 'some' : 'none'}">
    ${roomHtml()}
    <div class="monster" data-pose="${pose || (closed ? 'sleep' : '')}"${v ? ` data-far="${v.far}" style="${v.style}"` : ''} role="img" aria-label="${esc(`${name || t('Monstro')}. ${describeLook(look)}`)}">${monsterHtml(look, { closed, spin })}</div>
    ${caption ? (guru ? `<button class="caption guru-says" data-act="guru" title="${t('Pedir um conselho')}"><img class="g-face" src="art/guru-face.webp" alt="Mestre Sutura:" width="40" height="40" draggable="false"><span data-key="c-${esc(caption)}">${esc(caption)}</span></button>` : `<p class="caption" data-key="c-${esc(caption)}">${esc(caption)}</p>`) : ''}
    ${name ? `<button class="nameplate" data-act="rename" title="${t('Mudar o nome')}">${esc(name)}${icon('editar')}</button>` : ''}${extra}
  </section>`;
}

const pick = (list, seed) => list[Math.abs(seed) % list.length];
export const LINES = {
  empty: ['A sala está apagada. Escolha um hábito e a energia volta.'],
  zero: ['O primeiro hábito do dia acende a luz.', 'Ele está esperando no escuro.', 'Só o exaustor faz barulho.', 'As lâmpadas estão frias.'],
  some: ['Um dedo se mexeu.', 'Ele está respirando.', 'A luz falhou, mas voltou.', 'Alguma coisa bateu por dentro do peito.'],
  full: ['Todas as luzes acesas. Ele está olhando para você.', 'Está de pé e não quer deitar.', 'O coração não falha mais.'],
  done: ['A carne respondeu.', 'Mais um batimento.', 'Os pontos esticaram e seguraram.', 'Ele cerrou os dentes.', 'Alguma coisa se encaixou lá dentro.'],
  undo: ['A luz baixou.', 'Ele percebeu.'],
};
export const line = (kind, seed = 0) => t(pick(LINES[kind], seed));
