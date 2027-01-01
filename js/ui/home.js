// Tela "Hoje": monstro, energia do dia e lista de hábitos.
import * as R from '../core/rules.js';
import { icon, HABIT_ICONS } from '../art/icons.js';
import { t, plural, dow, dowFull, timeText } from '../core/i18n.js';
import { esc, dialog, confirmBox, flyReward, toast, buzz } from './dom.js';
import { play } from './sound.js';
import { newId } from '../core/state.js';
import { lab, line } from './lab.js';
import { daysText, openCatalog } from './catalog.js';
import { mountJournal } from './journal.js';
import { tasksCard } from './tasks.js';
import { openTalk } from './guru.js';
import { goalList, yearTurn } from '../core/goals.js';
import { yearCard, goalsCard, startText } from './goals.js';

export function gauge(ratio, label, value) {
  return `<div class="gauge${ratio >= 1 ? ' max' : ''}" role="img" aria-label="${esc(`${label}: ${value}`)}"><div class="gauge-text"><span>${esc(label)}</span><b>${esc(value)}</b></div><div class="gauge-bar"><i style="width:${Math.round(ratio * 100)}%"></i></div></div>`;
}

function row(app, h, day) {
  const { docs } = app.store, e = R.logEntry(docs, day, h.id), n = e?.n || 0, done = !!e?.done, s = R.streak(docs, h, day), wk = R.isWeekly(h), did = wk ? R.weekCount(docs, h, day) : 0, goal = wk ? R.weekGoal(h, day) : 0;
  const meta = [R.timeOf(h) ? `<span class="at">${icon('relogio')}${timeText(h.time)}</span>` : '', h.target > 1 ? t('{0} de {1}', n, h.target) : '', wk ? t('{0} de {1} na semana', did, goal) : '', s > 0 ? `<span class="flame">${icon('fogo')}${wk ? plural(s, 'semana', 'semanas') : plural(s, 'dia', 'dias')}</span>` : wk ? '' : daysText(h)].filter(Boolean).join('<span class="dot"></span>');
  return `<li class="habit ${h.sci}${done ? ' done' : wk && did >= goal ? ' met' : ''}" data-key="${h.id}">
    <button class="habit-main" data-act="habit-edit" data-id="${h.id}" aria-label="${esc(t(h.log ? 'Registros de {0}' : 'Editar {0}', h.name))}"><span class="badge">${icon(h.icon)}</span><span class="habit-text"><b>${esc(h.name)}</b><small>${meta}</small></span></button>
    ${h.log ? `<button class="step" data-act="habit-edit" data-id="${h.id}" aria-label="${esc(t('Registros de {0}', h.name))}" title="${t('Registros')}">${icon('retrato')}</button>` : ''}${h.target > 1 && n > 0 ? `<button class="step" data-act="habit-less" data-id="${h.id}" aria-label="${esc(t('Tirar um de {0}', h.name))}">${icon('menos')}</button>` : ''}
    <button class="check" data-act="habit-check" data-id="${h.id}" aria-pressed="${done}" aria-label="${esc(done ? t('Desmarcar {0}', h.name) : h.target > 1 ? t('Somar um em {0}, {1} de {2}', h.name, n, h.target) : t('Marcar {0}', h.name))}" style="--fill:${done ? 1 : n / h.target}">${done ? icon('check') : h.target > 1 ? `<b>${n}</b>` : ''}</button>
  </li>`;
}

export function home(app) {
  const { store: { docs }, ui, today } = app, day = ui.day, all = R.habitList(docs);
  const due = all.filter((h) => R.isScheduled(h, day)), off = all.filter((h) => !R.isScheduled(h, day));
  const p = R.dayProgress(docs, day), now = R.dayProgress(docs, today);
  const seed = Number(today.slice(-2)) + now.done;
  const mood = !all.length ? 'empty' : now.perfect ? 'full' : now.ratio > 0 ? 'some' : 'zero';
  const days = Array.from({ length: 7 }, (_, i) => R.addDays(today, i - 6));
  const label = day === today ? t('Hoje') : day === R.addDays(today, -1) ? t('Ontem') : `${dowFull()[R.parseDay(day).getDay()]}, ${R.parseDay(day).getDate()}`;

  const turn = now.done ? null : yearTurn(today)?.when, says = turn === 'noite' ? t('Última noite do ano. Falta pouco.') : turn === 'dia' ? t('Feliz ano novo. O primeiro ponto é hoje.') : line(mood, seed);
  return lab(app, { pose: ui.pose, charge: now.ratio, caption: ui.say || says, guru: true, name: app.monsterName(), extra: `<button class="dress" data-act="go" data-to="shop" data-view="montar">${icon('monstro')}${t('Montar')}</button>` }) + `<section class="panel tasks">
    <div class="days" role="group" aria-label="${t('Escolher o dia')}">${days.map((k) => {
      const q = R.dayProgress(docs, k), d = R.parseDay(k);
      return `<button data-act="day" data-day="${k}" aria-pressed="${k === day}" class="${q.perfect ? 'perfect' : ''}" style="--fill:${q.ratio}" aria-label="${esc(t('{0}, dia {1}: {2} de {3}', dowFull()[d.getDay()], d.getDate(), q.done, q.due))}"><small>${dow()[d.getDay()]}</small><b>${d.getDate()}</b></button>`;
    }).join('')}</div>
    ${yearCard(app)}
    <div class="head"><h1>${label[0].toUpperCase() + label.slice(1)}</h1><button class="btn slim soft" data-act="habit-new">${icon('mais')}${t('Novo hábito')}</button></div>
    ${due.length ? gauge(p.ratio, t('Energia da sala'), p.perfect ? t('Máxima') : t('{0} de {1}', p.done, p.due)) : ''}
    ${due.length ? `<ul class="habits">${due.map((h) => row(app, h, day)).join('')}</ul>` : `<div class="empty">${all.length ? `<p>${t('Nenhum hábito previsto para este dia.')}</p>` : `<p>${t('Cada hábito cumprido rende moedas. Com elas você compra as partes do monstro.')}</p><button class="btn" data-act="habit-new">${t('Escolher o primeiro hábito')}</button>`}</div>`}
    ${off.length ? `<details class="off" data-key="off"><summary>${t(day === today ? 'Fora da agenda de hoje ({0})' : 'Fora da agenda deste dia ({0})', off.length)}</summary><ul>${off.map((h) => `<li><button data-act="habit-edit" data-id="${h.id}"><span class="badge ${h.sci}">${icon(h.icon)}</span>${esc(h.name)}<small>${h.created > day ? startText(h) : daysText(h)}</small></button></li>`).join('')}</ul></details>` : ''}
    ${tasksCard(app)}
    ${goalsCard(app)}
  </section>`;
}

// ---------- janela de hábito ----------
function habitForm(app, habit, { name = '' } = {}) {
  const h = habit || { name, icon: 'estrela', sci: 'bio', days: [0, 1, 2, 3, 4, 5, 6], target: 1 }, goals = goalList(app.store.docs).filter((g) => !g.done || g.id === h.goal);
  const settings = `<form method="dialog" class="form" data-pane="ajustes">
    <label class="field">${t('Nome')}<input name="name" required maxlength="60" value="${esc(h.name)}" placeholder="${t('Ex.: ler 10 páginas')}" autocomplete="off"></label>
    <fieldset><legend>${t('Área')}</legend><div class="sci-pick">${R.SCI.map((s) => `<label class="${s}"><input type="radio" name="sci" value="${s}"${h.sci === s ? ' checked' : ''}><span>${icon(s)}<b>${t(R.SCIENCES[s].area)}</b></span></label>`).join('')}</div></fieldset>
    <fieldset class="when"><legend>${t('Quando')}</legend>
      <div class="seg pick2">${[['dias', 'Dias certos'], ['semana', 'Vezes na semana']].map(([v, name]) => `<label><input type="radio" name="mode" value="${v}"${(v === 'semana') === R.isWeekly(h) ? ' checked' : ''}><span>${t(name)}</span></label>`).join('')}</div>
      <div data-mode="semana"${R.isWeekly(h) ? '' : ' hidden'}><div class="stepper week"><button type="button" data-step="-1" data-for="week" aria-label="${t('Menos')}">${icon('menos')}</button><input name="week" type="number" inputmode="numeric" min="1" max="6" value="${h.week || 3}" aria-label="${t('Vezes na semana')}"><button type="button" data-step="1" data-for="week" aria-label="${t('Mais')}">${icon('mais')}</button><span>${t('vezes na semana')}</span></div><p class="hint">${t('Nos dias que você quiser, de domingo a sábado.')}</p></div>
      <div class="dow" data-mode="dias"${R.isWeekly(h) ? ' hidden' : ''}>${dow().map((n, i) => `<label><input type="checkbox" name="day" value="${i}"${h.days.includes(i) ? ' checked' : ''} aria-label="${dowFull()[i]}"><span>${n}</span></label>`).join('')}</div></fieldset>
    <fieldset class="inline"><legend>${t('Horário')}<small>${t('Um aviso chega nessa hora.')}</small></legend><div class="time-pick"><input name="time" type="time" value="${R.timeOf(h)}" aria-label="${t('Horário')}"><button type="button" class="x" data-clear aria-label="${t('Tirar o horário')}"${R.timeOf(h) ? '' : ' hidden'}>${icon('fechar')}</button></div></fieldset>
    <fieldset class="inline"><legend>${t('Vezes por dia')}</legend><div class="stepper"><button type="button" data-step="-1" data-for="target" aria-label="${t('Menos')}">${icon('menos')}</button><input name="target" type="number" inputmode="numeric" min="1" max="99" value="${h.target}" aria-label="${t('Vezes por dia')}"><button type="button" data-step="1" data-for="target" aria-label="${t('Mais')}">${icon('mais')}</button></div></fieldset>
    ${goals.length ? `<label class="field">${t('Meta')}<select name="goal"><option value="">${t('Nenhuma')}</option>${goals.map((g) => `<option value="${g.id}"${h.goal === g.id ? ' selected' : ''}>${esc(g.text)}</option>`).join('')}</select></label>` : ''}
    <fieldset class="log-pick"><label class="switch"><input type="checkbox" name="log"${h.log ? ' checked' : ''}><span></span><b>${t('Registros com fotos e anotações')}<small>${t('Para acompanhar a evolução, como peso, treino ou desenho.')}</small></b></label>
      <label class="field unit-pick"${h.log ? '' : ' hidden'}>${t('Medida (opcional)')}<input name="unit" maxlength="10" value="${esc(h.log?.unit || '')}" placeholder="${t('kg, km, páginas…')}" autocomplete="off"></label></fieldset>
    <fieldset><legend>${t('Ícone')}</legend><div class="icon-pick">${Object.entries(HABIT_ICONS).map(([k, [name]]) => `<label title="${t(name)}"><input type="radio" name="icon" value="${k}"${h.icon === k ? ' checked' : ''} aria-label="${t(name)}"><span>${icon(k)}</span></label>`).join('')}</div></fieldset>
    ${habit && R.habitList(app.store.docs).length > 1 ? `<fieldset class="inline"><legend>${t('Posição na lista')}</legend><div class="stepper"><button type="button" data-move="-1" aria-label="${t('Subir')}">${icon('sobe')}</button><button type="button" data-move="1" aria-label="${t('Descer')}">${icon('desce')}</button></div></fieldset>` : ''}
    <p class="error" role="alert" hidden></p>
    <div class="row end">${habit ? `<button type="button" class="btn danger" data-del>${t('Apagar')}</button><span class="grow"></span>` : ''}<button type="button" class="btn quiet" data-close="">${t('Cancelar')}</button><button class="btn">${habit ? t('Salvar') : t('Criar hábito')}</button></div>
  </form>`;
  let clean = () => {};
  const d = dialog(`<div class="dlg-head"><h2>${habit ? esc(habit.name) : t('Criar hábito')}</h2><button class="x" data-close="" aria-label="${t('Fechar')}">${icon('fechar')}</button></div>
    ${habit?.log ? `<div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-tab="registros">${t('Registros')}</button><button role="tab" aria-selected="false" data-tab="ajustes">${t('Ajustes')}</button></div><div class="journal" data-pane="registros"></div>` : ''}${settings}`, { cls: 'tall', onClose: () => clean() });
  const f = d.querySelector('form[data-pane=ajustes]'), err = f.querySelector('.error'), journal = d.querySelector('.journal');
  if (journal) {
    f.hidden = true;
    clean = mountJournal(journal, app, habit.id);
    d.querySelector('.tabs').addEventListener('click', (e) => {
      const { tab } = e.target.dataset;
      if (!tab) return;
      d.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
      d.querySelectorAll('[data-pane]').forEach((x) => { x.hidden = x.dataset.pane !== tab; });
      d.scrollTop = 0;
    });
  }
  // `form.target` é um atributo do próprio formulário: use sempre `elements`.
  f.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => { const i = f.elements[b.dataset.for]; i.value = Math.max(1, Math.min(Number(i.max), (Number(i.value) || 1) + Number(b.dataset.step))); }));
  f.querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', () => { const c = moveHabit(app.store.docs, habit.id, Number(b.dataset.move)); if (c.length) { app.store.apply(c); play('pulse'); } }));
  f.querySelectorAll('[name=mode]').forEach((r) => r.addEventListener('change', () => f.querySelectorAll('[data-mode]').forEach((x) => { x.hidden = x.dataset.mode !== f.elements.mode.value; })));
  const clear = f.querySelector('[data-clear]');
  f.elements.time.addEventListener('input', (e) => { clear.hidden = !e.target.value; });
  clear.addEventListener('click', () => { f.elements.time.value = ''; clear.hidden = true; });
  f.elements.log.addEventListener('change', (e) => { f.querySelector('.unit-pick').hidden = !e.target.checked; });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(f), weekly = data.get('mode') === 'semana', days = weekly ? [0, 1, 2, 3, 4, 5, 6] : data.getAll('day').map(Number);
    if (!days.length) { err.textContent = t('Escolha pelo menos um dia da semana.'); err.hidden = false; return; }
    const { id, t: _, log, week, time, ...old } = habit ? find(app, habit.id) : {};
    const value = { ...old, name: data.get('name').trim(), icon: data.get('icon'), sci: data.get('sci'), days, ...(weekly && { week: Math.max(1, Math.min(6, Math.round(Number(data.get('week')) || 3))) }), target: Math.max(1, Math.min(99, Math.round(Number(data.get('target')) || 1))), created: habit?.created || app.today, order: old.order ?? Date.now(), ...(data.has('goal') && { goal: data.get('goal') }), ...(data.get('time') && { time: data.get('time').slice(0, 5) }), ...(data.get('log') && { log: { unit: data.get('unit').trim() } }) };
    if (!value.name) { err.textContent = t('Dê um nome ao hábito.'); err.hidden = false; return; }
    app.store.apply([{ doc: 'habits', key: id || newId(), value }]);
    d.close();
    if (value.log && !log) toast(t('Toque no hábito para guardar fotos e anotações.'));
  });
  f.querySelector('[data-del]')?.addEventListener('click', async () => {
    d.close();
    if (await confirmBox({ title: t('Apagar "{0}"?', habit.name), text: t('Ele sai da lista e do histórico por hábito. As moedas que você já ganhou com ele continuam suas.'), ok: t('Apagar hábito'), danger: true })) {
      const { id, t: _, ...rest } = habit;
      app.store.apply([{ doc: 'habits', key: id, value: { ...rest, del: true } }]);
      toast(t('Hábito apagado.'));
    }
  });
}

/** Troca o hábito de lugar com o vizinho, regravando só as posições que mudam. */
function moveHabit(docs, id, by) {
  const list = R.habitList(docs), i = list.findIndex((h) => h.id === id), j = i + by;
  if (i < 0 || j < 0 || j >= list.length) return [];
  const orders = list.map((h, k) => (h.order ?? 0) + k / 1000); // desempata posições iguais
  [list[i], list[j]] = [list[j], list[i]];
  return list.map((h, k) => ({ h, order: orders[k] })).filter(({ h, order }) => h.order !== order).map(({ h: { id: key, t: _, ...h }, order }) => ({ doc: 'habits', key, value: { ...h, order } }));
}
const find = (app, id) => ({ id, ...app.store.docs.habits[id] });

export function progress(app, id, delta, el) {
  const { docs } = app.store, h = find(app, id), day = app.ui.day, e = R.logEntry(docs, day, id), n = e?.n || 0;
  const next = e?.done && delta > 0 ? (h.target > 1 ? h.target - 1 : 0) : n + delta;
  const before = R.wallet(docs), res = R.setProgress(docs, h, day, next);
  app.store.apply(res.changes);
  if (res.finished) {
    play('pulse'); buzz(30);
    flyReward(el, res.reward);
    app.react('jolt', line('done', Math.floor(Math.random() * 99)), 1500);
    const after = R.wallet(app.store.docs);
    if (res.week) toast(t('Meta da semana batida: {0}. Mais {1} moedas.', h.name, R.WEEK_BONUS));
    if (res.perfect) app.celebrate({ type: 'day', day, level: after.level > before.level ? after.level : 0 }, 900);
    else if (after.level > before.level) app.celebrate({ type: 'level', level: after.level }, 900);
  } else if (next > n) play('pulse');
  else { play('undo'); if (e?.done) app.react('', line('undo', n)); }
}

export const homeActions = {
  day: (app, d) => { app.ui.day = d.day; app.render(); },
  'habit-new': (app) => openCatalog(app, { create: (name) => habitForm(app, null, { name }), ask: () => openTalk(app) }),
  'habit-edit': (app, d) => habitForm(app, find(app, d.id)),
  'habit-check': (app, d, el) => progress(app, d.id, 1, el),
  'habit-less': (app, d, el) => progress(app, d.id, -1, el),
  rename: (app) => {
    const d = dialog(`<form method="dialog" class="form"><h2>${t('Nome do monstro')}</h2><label class="field">${t('Nome')}<input name="n" required maxlength="24" value="${esc(app.monsterName())}" autocomplete="off"></label><div class="row end"><button type="button" class="btn quiet" data-close="">${t('Cancelar')}</button><button class="btn">${t('Salvar')}</button></div></form>`, { cls: 'small' });
    const f = d.querySelector('form');
    f.elements.n.select();
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = f.elements.n.value.trim(); if (v) { app.store.apply([{ doc: 'profile', key: 'name', value: { v } }]); d.close(); } });
  },
};
