// Catálogo de hábitos: a lista completa, com busca, usada na conversa inicial e em "Novo hábito".
import * as R from '../core/rules.js';
import { t, lang, dow, plural } from '../core/i18n.js';
import { CATALOG, CAT, GROUPS, toHabit } from '../core/catalog.js';
import { newId } from '../core/state.js';
import { icon } from '../art/icons.js';
import { esc, dialog, morph } from './dom.js';
import { play } from './sound.js';

/** Quando o hábito acontece, em palavras. */
export const daysText = ({ days, week }) => week ? plural(week, 'vez na semana', 'vezes na semana') : days.length === 7 ? t('Todo dia') : days.length === 5 && !days.includes(0) && !days.includes(6) ? t('Dias úteis') : days.length === 2 && days.includes(0) && days.includes(6) ? t('Fim de semana') : days.map((d) => dow()[d]).join(', ');
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nameOf = (c) => c[lang] || c.pt;

export const pickRow = (c, { on = false, have = false, act }) => `<button class="pick ${c.sci}" data-key="p-${c.id}" data-act="${act}" data-id="${c.id}" aria-pressed="${on}"${have ? ' disabled' : ''}><span class="badge">${icon(c.icon)}</span><span class="habit-text"><b>${esc(nameOf(c))}</b><small>${have ? t('Já está na sua lista') : `${daysText(c)}${c.target > 1 ? `<span class="dot"></span>${t('{0} vezes', c.target)}` : c.minutes >= 5 ? `<span class="dot"></span>${c.minutes} min` : ''}${c.log ? `<span class="dot"></span>${t('com registro')}` : ''}`}</small></span><i class="tick">${on || have ? icon('check') : icon('mais')}</i></button>`;

/** Lista inteira por assunto, filtrada por `q`. */
export function catalogList({ q = '', picks = [], have = new Set(), act }) {
  const want = plain(q.trim()), hit = CATALOG.filter((c) => !want || plain(`${nameOf(c)} ${t(GROUPS[c.group])}`).includes(want));
  if (!hit.length) return `<p class="hint">${t('Nada com esse nome no catálogo. Dá para criar do seu jeito.')}</p>`;
  return Object.entries(GROUPS).map(([g, name]) => { const rows = hit.filter((c) => c.group === g); return rows.length ? `<section class="group" data-key="g-${g}"><h3>${t(name)}</h3><div class="rows">${rows.map((c) => pickRow(c, { on: picks.includes(c.id), have: have.has(c.id), act })).join('')}</div></section>` : ''; }).join('');
}

/** Janela de "Novo hábito": escolher do catálogo ou criar do zero. */
export function openCatalog(app, { create, ask }) {
  let q = '';
  const d = dialog('', { cls: 'tall' }), body = d.querySelector('.dlg-body');
  const draw = () => {
    const have = new Set(R.habitList(app.store.docs).map((h) => h.cat).filter(Boolean));
    morph(body, `<div class="dlg-head"><h2>${t('Novo hábito')}</h2><button class="x" data-close="" aria-label="${t('Fechar')}">${icon('fechar')}</button></div>
      <div class="row ways"><button class="btn" data-go="create">${icon('mais')}${t('Criar o meu')}</button><button class="btn paper" data-go="ask">${t('Pedir sugestão')}</button></div>
      <label class="search"><span class="sr">${t('Procurar hábito')}</span>${icon('busca')}<input type="search" placeholder="${t('Procurar entre {0} hábitos', CATALOG.length)}" autocomplete="off"></label>
      <div class="catalog">${catalogList({ q, have, act: 'none' })}</div>`);
  };
  draw();
  body.addEventListener('input', (e) => { q = e.target.value; draw(); d.scrollTop = 0; });
  body.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]'), pick = e.target.closest('.pick');
    if (go) { d.close(); (go.dataset.go === 'create' ? create : ask)(q); }
    if (!pick || pick.disabled) return;
    play('pulse');
    app.store.apply([{ doc: 'habits', key: newId(), value: toHabit(CAT[pick.dataset.id], lang, app.today, Date.now()) }]);
    draw();
  });
}
