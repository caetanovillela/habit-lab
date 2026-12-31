// Tarefas do dia: o que precisa ser feito uma vez só, ao lado dos hábitos.
import * as R from '../core/rules.js';
import { t, dateShort } from '../core/i18n.js';
import { newId } from '../core/state.js';
import { icon } from '../art/icons.js';
import { esc, dialog, flyReward, toast, buzz } from './dom.js';
import { play } from './sound.js';

const dayName = (app, day) => (day === app.today ? t('Hoje') : day === R.addDays(app.today, 1) ? t('Amanhã') : day === R.addDays(app.today, -1) ? t('Ontem') : dateShort(R.parseDay(day)));
const row = (app, x, { ahead = false } = {}) => `<li class="task${x.done ? ' done' : ''}" data-key="t-${x.id}"><button class="box" data-act="task-check" data-id="${x.id}" aria-pressed="${!!x.done}" aria-label="${esc(t(x.done ? 'Desmarcar {0}' : 'Marcar {0}', x.text))}">${x.done ? icon('check') : ''}</button><button class="task-text" data-act="task-edit" data-id="${x.id}"><span>${esc(x.text)}</span>${ahead || (!x.done && x.day < app.today) ? `<small class="${ahead ? '' : 'late'}">${ahead ? dayName(app, x.day) : t('ficou de {0}', dayName(app, x.day).toLowerCase())}</small>` : ''}</button></li>`;

export function tasksCard(app) {
  const { docs } = app.store, { today, ui: { day } } = app, now = day === today, list = R.tasksOf(docs, day, today), ahead = now ? R.tasksAhead(docs, today) : [], done = list.filter((x) => x.done).length;
  if (!now && !list.length) return '';
  return `<section class="todo" data-key="todo"><div class="head"><h2>${t('Tarefas')}</h2>${list.length ? `<small>${t('{0} de {1}', done, list.length)}</small>` : ''}</div>
    ${now ? `<form class="task-add" data-submit="task-add"><input name="text" maxlength="140" required placeholder="${t('Nova tarefa')}" aria-label="${t('Nova tarefa')}" autocomplete="off" enterkeyhint="done"><select name="when" aria-label="${t('Para quando')}"><option value="0">${t('Hoje')}</option><option value="1">${t('Amanhã')}</option><option value="x">${t('Outro dia')}</option></select><button class="btn" aria-label="${t('Adicionar tarefa')}">${icon('mais')}</button></form>` : ''}
    ${list.length ? `<ul class="task-list">${list.map((x) => row(app, x)).join('')}</ul>` : `<p class="hint">${t('Nada anotado para hoje. As cinco primeiras tarefas do dia rendem moedas.')}</p>`}
    ${ahead.length ? `<details class="off" data-key="ahead"><summary>${t('Próximos dias ({0})', ahead.length)}</summary><ul class="task-list">${ahead.map((x) => row(app, x, { ahead: true })).join('')}</ul></details>` : ''}</section>`;
}

function editTask(app, id, x) {
  const d = dialog(`<form method="dialog" class="form"><h2>${id ? t('Editar tarefa') : t('Nova tarefa')}</h2>
    <label class="field">${t('Tarefa')}<input name="text" required maxlength="140" value="${esc(x.text)}" autocomplete="off"></label>
    <label class="field">${t('Dia')}<input name="day" type="date" required min="${x.day < app.today ? x.day : app.today}" value="${x.day}"></label>
    <div class="row chips"><button type="button" class="btn soft slim" data-day="${app.today}">${t('Hoje')}</button><button type="button" class="btn soft slim" data-day="${R.addDays(app.today, 1)}">${t('Amanhã')}</button><button type="button" class="btn soft slim" data-day="${R.addDays(app.today, 7)}">${t('Daqui a uma semana')}</button></div>
    <div class="row end">${id ? `<button type="button" class="btn danger" data-del>${t('Apagar')}</button><span class="grow"></span>` : ''}<button type="button" class="btn quiet" data-close="">${t('Cancelar')}</button><button class="btn">${t('Salvar')}</button></div></form>`, { cls: 'small' });
  const f = d.querySelector('form');
  f.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { f.elements.day.value = b.dataset.day; }; });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = f.elements.text.value.trim();
    if (!text) return;
    const { id: _, t: __, ...old } = x;
    app.store.apply([{ doc: 'tasks', key: id || newId(), value: { done: '', order: Date.now(), ...old, text, day: f.elements.day.value || app.today } }]);
    d.close();
  });
  d.querySelector('[data-del]')?.addEventListener('click', () => {
    d.close();
    app.store.apply([{ doc: 'tasks', key: id, value: { day: x.day, done: x.done, r: x.r || {}, del: true } }]); // as moedas já ganhas continuam
    toast(t('Tarefa apagada.'));
  });
}

export const taskActions = {
  'task-add': (app, form, el) => {
    const text = form.get('text').trim(), when = form.get('when');
    if (!text) return;
    el.elements.text.value = '';
    el.elements.when.value = '0';
    if (when === 'x') return editTask(app, null, { text, day: R.addDays(app.today, 2) });
    app.store.apply([{ doc: 'tasks', key: newId(), value: { text, day: R.addDays(app.today, Number(when)), done: '', order: Date.now() } }]);
  },
  'task-check': (app, d, el) => {
    const x = R.toggleTask(app.store.docs, d.id, app.ui.day), before = R.wallet(app.store.docs).level;
    app.store.apply(x.changes);
    play(x.done ? 'pulse' : 'undo');
    if (x.done) { buzz(20); flyReward(el, x.reward); const { level } = R.wallet(app.store.docs); if (level > before) app.celebrate({ type: 'level', level }, 700); }
  },
  'task-edit': (app, d) => editTask(app, d.id, { ...app.store.docs.tasks[d.id] }),
};
