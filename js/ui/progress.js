// Registro: níveis, calendário de energia, foco da semana e tabela por hábito.
import * as R from '../core/rules.js';
import { icon } from '../art/icons.js';
import { PARTS } from '../art/monster.js';
import { t, plural, dowLetter, monthShort, dateShort } from '../core/i18n.js';
import { esc } from './dom.js';

export const statBar = (label, value) => `<div class="stat"><span>${label}</span><b>${value}</b></div>`;
const short = (k) => dateShort(R.parseDay(k));
const hours = (m) => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;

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
  const week = Array.from({ length: 7 }, (_, i) => R.addDays(today, i - 6)).map((k) => ({ k, min: Object.values(docs[R.focusDoc(k)] || {}).filter((f) => f.day === k).reduce((n, f) => n + f.min, 0) }));
  const top = Math.max(...week.map((d) => d.min)), total = week.reduce((n, d) => n + d.min, 0);

  return `<section class="page"><h1>${t('Progresso')}</h1>
    <div class="stats">
      ${statBar(t('Nível'), `${w.level} <small>${w.levelXp}/${w.levelSize} XP</small>`)}
      ${statBar(t('Hábitos cumpridos'), w.completions)}
      ${statBar(t('Foco total'), hours(w.minutes))}
      ${statBar(t('Tarefas feitas'), w.tasks)}
      ${statBar(t('Peças'), `${PARTS.filter((p) => R.owns(docs, p.id)).length}/${PARTS.length}`)}
    </div>
    <div class="card"><h2>${t('Energia por dia')}</h2><p class="hint">${t('Últimas {0} semanas:', WEEKS)} ${plural(active, 'dia ativo', 'dias ativos')}, ${plural(perfect, 'dia completo', 'dias completos')}.</p>
      <div class="scroll" data-end><div class="heat" style="--weeks:${WEEKS}" role="img" aria-label="${t('Últimas {0} semanas:', WEEKS)} ${plural(active, 'dia ativo', 'dias ativos')}, ${plural(perfect, 'dia completo', 'dias completos')}">${months}${DOW.map((d, i) => `<em style="grid-area:${i + 2}/1">${i % 2 ? d : ''}</em>`).join('')}${cells}</div></div>
      <div class="legend" aria-hidden="true">${t('Nada')} <i class="q0"></i><i class="q1"></i><i class="q2"></i><i class="q3"></i><i class="q4"></i> ${t('Tudo')}</div></div>
    <div class="card"><h2>${t('Foco na semana')}</h2><p class="hint">${total ? t('{0} nos últimos 7 dias.', hours(total)) : t('Nenhum minuto de foco nos últimos 7 dias. Abra a câmara de foco para começar.')}</p>
      ${total ? `<div class="bars" role="img" aria-label="${esc(week.map((d) => `${short(d.k)}: ${t('{0} minutos', d.min)}`).join('; '))}">${week.map((d) => `<div data-tip="${esc(`${short(d.k)}: ${hours(d.min)}`)}"><span>${d.min && d.min === top ? hours(d.min) : ''}</span><i style="height:${top ? (d.min / top) * 100 : 0}%"></i><small>${DOW[R.parseDay(d.k).getDay()]}</small></div>`).join('')}</div>` : ''}</div>
    <div class="card"><h2>${t('Por hábito')}</h2>${habits.length ? `<div class="scroll"><table><thead><tr><th>${t('Hábito')}</th><th>${t('Seguidos')}</th><th>${t('Recorde')}</th><th>${t('30 dias')}</th></tr></thead><tbody>${habits.map((h) => {
      let due = 0, done = 0;
      for (let i = 0; i < 30; i++) { const k = R.addDays(today, -i); if (R.isScheduled(h, k)) { const ok = R.isDone(docs, k, h.id); if (ok || k !== today) due++; if (ok) done++; } }
      return `<tr><th scope="row"><div><span class="badge ${h.sci}">${icon(h.icon)}</span>${esc(h.name)}</div></th><td>${R.streak(docs, h, today)}</td><td>${R.bestStreak(docs, h, today)}</td><td>${due ? `${Math.round((done / due) * 100)}%` : t('novo')}</td></tr>`;
    }).join('')}</tbody></table></div>` : `<p class="hint">${t('Crie um hábito para ver as sequências aqui.')}</p>`}</div>
  </section>`;
}
