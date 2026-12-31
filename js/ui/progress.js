// Registro: níveis, calendário de energia, tempo de foco por categoria e tabela por hábito.
import * as R from '../core/rules.js';
import { icon } from '../art/icons.js';
import { PARTS } from '../art/monster.js';
import { t, plural, dowLetter, monthShort, dateShort } from '../core/i18n.js';
import { esc } from './dom.js';
import { tabs } from './goals.js';
import { KINDS, focusChart } from '../core/kinds.js';

export const statBar = (label, value) => `<div class="stat"><span>${label}</span><b>${value}</b></div>`;
const short = (k) => dateShort(R.parseDay(k));
export const hours = (m) => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;

/** Tempo de foco: por período e por categoria. Tocar numa categoria mostra só ela no gráfico. */
const SPAN = { week: ['7 dias', 'nos últimos 7 dias'], month: ['30 dias', 'nos últimos 30 dias'], year: ['12 meses', 'nos últimos 12 meses'] };
function focusCard({ store: { docs }, today, ui }) {
  const span = ui.span || 'week', kind = ui.kind || '', { cols, kinds, total, ever } = focusChart(docs, today, span, kind), top = Math.max(...cols.map((c) => c.min)), DOW = dowLetter();
  const name = (c) => (span === 'year' ? `${monthShort(R.parseDay(`${c.key}-01`))} ${c.key.slice(0, 4)}` : short(c.key));
  const foot = (c, i) => (span === 'week' ? DOW[R.parseDay(c.key).getDay()] : span === 'year' ? monthShort(R.parseDay(`${c.key}-01`)).slice(0, 1).toUpperCase() : (cols.length - 1 - i) % 7 ? '' : R.parseDay(c.key).getDate());
  const most = kinds[0]?.min, list = kind && !kinds.some((k) => k.id === kind) ? [...kinds, { id: kind, min: 0 }] : kinds;
  return `<div class="card focus-card"><h2>${t('Tempo de foco')}</h2>
    <div class="seg" role="group" aria-label="${t('Período')}">${Object.entries(SPAN).map(([id, [label]]) => `<button data-act="focus-span" data-span="${id}" aria-pressed="${id === span}">${t(label)}</button>`).join('')}</div>
    ${ever || kind ? `<p class="focus-sum"><b>${hours(total)}</b><span>${kind ? t('de {0}', t(KINDS[kind].name).toLowerCase()) : t('de foco')} ${t(SPAN[span][1])}</span></p>
    <div class="bars ${span}" style="--n:${cols.length}" role="img" aria-label="${esc(cols.filter((c) => c.min).map((c) => `${name(c)}: ${hours(c.min)}`).join('; ') || t('Nenhum minuto neste período'))}">${cols.map((c, i) => `<div data-tip="${esc(`${name(c)}: ${hours(c.min)}`)}"><span>${c.min && c.min === top && cols.findIndex((x) => x.min === top) === i ? hours(c.min) : ''}</span><i style="height:${top ? (c.min / top) * 100 : 0}%"></i><small>${foot(c, i) || '&nbsp;'}</small></div>`).join('')}</div>
    ${list.length ? `<div class="kind-rows" role="group" aria-label="${t('Categoria')}">${list.map((k) => `<button data-act="focus-only" data-kind="${k.id}" aria-pressed="${k.id === kind}" style="--at:${most ? (k.min / most) * 100 : 0}%">${icon(KINDS[k.id].icon)}<b>${t(KINDS[k.id].name)}</b><span>${hours(k.min)}</span><i></i></button>`).join('')}</div>` : ''}
    <p class="hint">${kind ? t('{0} desde o começo. Toque de novo para ver tudo.', hours(ever)) : t('{0} desde o começo. Toque numa categoria para ver só ela.', hours(ever))}</p>` : `<p class="hint">${t('Ainda não há minutos de foco. Escolha uma categoria na câmara e o tempo de cada uma se soma aqui.')}</p><button class="btn paper" data-act="go" data-to="focus">${t('Abrir a câmara')}</button>`}</div>`;
}
export const progressActions = {
  'focus-span': (app, d) => { app.ui.span = d.span; app.render(); },
  'focus-only': (app, d) => { app.ui.kind = app.ui.kind === d.kind ? '' : d.kind; app.render(); },
};

export function progressView(app) {
  const { store: { docs }, today } = app, w = R.wallet(docs), habits = R.habitList(docs), DOW = dowLetter(), WEEKS = matchMedia('(min-width: 1000px)').matches ? 26 : 17; // no computador cabe meio ano
  const start = R.addDays(today, -R.parseDay(today).getDay() - (WEEKS - 1) * 7);
  let cells = '', months = '', lastMonth = -1, active = 0, perfect = 0;
  for (let c = 0; c < WEEKS; c++) {
    const first = R.addDays(start, c * 7), m = R.parseDay(first).getMonth();
    if (m !== lastMonth && c < WEEKS - 1) { months += `<span style="grid-column:${c + 2}">${monthShort(R.parseDay(first))}</span>`; lastMonth = m; }
    for (let r = 0; r < 7; r++) {
      const k = R.addDays(first, r);
      if (k > today) continue;
      const p = R.dayProgress(docs, k), lvl = !p.due ? 'x' : p.done === 0 ? 0 : Math.max(1, Math.ceil((p.done / p.due) * 4));
      if (p.done) active++;
      if (p.perfect) perfect++;
      cells += `<i class="q${lvl}" style="grid-area:${r + 2}/${c + 2}" data-tip="${esc(`${short(k)}: ${p.due ? t(p.due === 1 ? '{0} de {1} hábito' : '{0} de {1} hábitos', p.done, p.due) : t('sem hábitos')}`)}"></i>`;
    }
  }

  return `<section class="page">${tabs('progress')}<h1>${t('Progresso')}</h1>
    <div class="stats">
      ${statBar(t('Nível'), `${w.level} <small>${w.levelXp}/${w.levelSize} XP</small>`)}
      ${statBar(t('Hábitos cumpridos'), w.completions)}
      ${statBar(t('Foco total'), hours(w.minutes))}
      ${statBar(t('Tarefas feitas'), w.tasks)}
      ${statBar(t('Peças'), `${PARTS.filter((p) => R.owns(docs, p)).length}/${PARTS.length}`)}
    </div>
    <div class="card"><h2>${t('Energia por dia')}</h2><p class="hint">${t('Últimas {0} semanas:', WEEKS)} ${plural(active, 'dia ativo', 'dias ativos')}, ${plural(perfect, 'dia completo', 'dias completos')}.</p>
      <div class="scroll" data-end><div class="heat" style="--weeks:${WEEKS}" role="img" aria-label="${t('Últimas {0} semanas:', WEEKS)} ${plural(active, 'dia ativo', 'dias ativos')}, ${plural(perfect, 'dia completo', 'dias completos')}">${months}${DOW.map((d, i) => `<em style="grid-area:${i + 2}/1">${i % 2 ? d : ''}</em>`).join('')}${cells}</div></div>
      <div class="legend" aria-hidden="true">${t('Nada')} <i class="q0"></i><i class="q1"></i><i class="q2"></i><i class="q3"></i><i class="q4"></i> ${t('Tudo')}</div></div>
    ${focusCard(app)}
    <div class="card"><h2>${t('Por hábito')}</h2>${habits.length ? `<div class="scroll"><table><thead><tr><th>${t('Hábito')}</th><th>${t('Seguidos')}</th><th>${t('Recorde')}</th><th>${t('30 dias')}</th></tr></thead><tbody>${habits.map((h) => {
      const rate = R.rate30(docs, h, today), unit = R.isWeekly(h) ? ` <small>${t('sem.')}</small>` : '';
      return `<tr><th scope="row"><div><span class="badge ${h.sci}">${icon(h.icon)}</span>${esc(h.name)}</div></th><td>${R.streak(docs, h, today)}${unit}</td><td>${R.bestStreak(docs, h, today)}${unit}</td><td>${rate == null ? t('novo') : `${Math.round(rate * 100)}%`}</td></tr>`;
    }).join('')}</tbody></table></div>` : `<p class="hint">${t('Crie um hábito para ver as sequências aqui.')}</p>`}</div>
  </section>`;
}
