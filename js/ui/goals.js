// Metas: a tela, o cartão em "Hoje" e a conversa em que o Mestre Sutura corta cada meta em hábitos.
import * as R from '../core/rules.js';
import { goalList, sortGoals, goalHabits, goalWeek, goalTotal, yearTurn, stepsFor, guess } from '../core/goals.js';
import { CAT, CATALOG, toHabit } from '../core/catalog.js';
import { GUEST } from '../core/store.js';
import { newId } from '../core/state.js';
import { t, lang, plural, dateShort } from '../core/i18n.js';
import { icon } from '../art/icons.js';
import { roomHtml } from '../art/scene.js';
import { esc, dialog, confirmBox, toast } from './dom.js';
import { play } from './sound.js';
import { daysText, catalogList } from './catalog.js';
import { guruHtml, guruFace, speech } from './guru.js';
import { running } from './focus.js';

const ALL = [0, 1, 2, 3, 4, 5, 6];
const open = (docs) => goalList(docs).filter((g) => !g.done);
const endOf = (year) => `${year}-12-31`;
const byText = (by) => (by.endsWith('-12-31') ? t('para {0}', by.slice(0, 4)) : t('até {0}', `${dateShort(R.parseDay(by))} ${by.slice(0, 4)}`));
const bar = (w) => `<span class="mini" aria-hidden="true"><i style="width:${Math.round(w.ratio * 100)}%"></i></span>`;
export const tabs = (now) => `<div class="seg views" role="group" aria-label="${t('Progresso ou metas')}">${[['progress', 'Registro'], ['goals', 'Metas']].map(([id, name]) => `<button data-act="go" data-to="${id}" aria-pressed="${id === now}">${t(name)}</button>`).join('')}</div>`;

/** Na virada, enquanto não há nenhuma meta para o ano que chega. */
const waiting = (app) => { const turn = yearTurn(app.today); return turn && !goalList(app.store.docs).some((g) => g.by?.startsWith(turn.year) || g.created >= `${turn.year - 1}-12-26`) ? turn : null; };
const invite = (turn) => `<button class="card master year" data-act="meta-year">${guruFace()}<span><b>${t('Metas de {0}', turn.year)}</b><small>${t('Escreva o que você quer e corte em hábitos com o Mestre Sutura.')}</small></span>${icon('seta')}</button>`;

// ---------- tela ----------
export function goalsView(app) {
  const { store: { docs }, today } = app, list = goalList(docs), now = list.filter((g) => !g.done), past = list.filter((g) => g.done).sort((a, b) => (a.done < b.done ? 1 : -1)), turn = waiting(app);
  if (app.ui.sorting && now.length > 1) return `<section class="page goals-page">${tabs('goals')}
    <div class="head"><h1>${t('Ordenar metas')}</h1><button class="btn slim" data-act="meta-sort">${t('Pronto')}</button></div>
    <p class="hint">${t('Arraste pela alça. A primeira aparece no alto em Hoje.')}</p>
    <ol class="sort-list" data-sort="metas">${now.map((g) => `<li data-key="o-${g.id}" data-id="${g.id}"><b>${esc(g.text)}</b><button class="grip" data-grip aria-label="${esc(t('Mover {0}. Use as setas para cima e para baixo.', g.text))}">${icon('alca')}</button></li>`).join('')}</ol>
  </section>`;
  return `<section class="page goals-page">${tabs('goals')}
    <div class="head"><h1>${t('Metas')}</h1><div class="row">${now.length > 1 ? `<button class="btn slim quiet" data-act="meta-sort">${icon('ordem')}${t('Ordenar')}</button>` : ''}${now.length ? `<button class="btn slim soft" data-act="meta-new">${icon('mais')}${t('Nova meta')}</button>` : ''}</div></div>
    ${turn ? invite(turn) : ''}
    ${now.length ? now.map((g) => card(app, g, today)).join('') : turn ? '' : `<div class="empty"><p>${t('Uma meta sozinha não anda. Aqui você escreve o que quer e divide em hábitos pequenos, com dia marcado.')}</p><button class="btn" data-act="meta-new">${t('Escrever a primeira meta')}</button></div>`}
    ${past.length ? `<details class="off" data-key="past"><summary>${t('Alcançadas ({0})', past.length)}</summary><ul>${past.map((g) => `<li><button data-act="meta-edit" data-id="${g.id}"><span class="badge mec">${icon('check')}</span><span>${esc(g.text)}</span><small>${dateShort(R.parseDay(g.done))}</small></button></li>`).join('')}</ul></details>` : ''}
  </section>`;
}

function card(app, g, today) {
  const { docs } = app.store, habits = goalHabits(docs, g.id), w = goalWeek(docs, g.id, today), total = goalTotal(docs, g.id), late = g.by && g.by < today;
  return `<article class="card goal" data-key="g-${g.id}">
    <button class="goal-top" data-act="meta-edit" data-id="${g.id}" aria-label="${esc(t('Editar {0}', g.text))}"><span><b>${esc(g.text)}</b><small>${[g.by ? `<span${late ? ' class="late"' : ''}>${late ? t('o prazo passou') : byText(g.by)}</span>` : '', total ? t(total === 1 ? '{0} hábito cumprido' : '{0} hábitos cumpridos', total) : ''].filter(Boolean).join('<span class="dot"></span>')}</small></span>${icon('editar')}</button>
    ${habits.length ? `<div class="gauge${w.due && w.ratio >= 1 ? ' max' : ''}" role="img" aria-label="${esc(`${t('Esta semana')}: ${t('{0} de {1}', w.done, w.due)}`)}"><div class="gauge-text"><span>${t('Esta semana')}</span><b>${t('{0} de {1}', w.done, w.due)}</b></div><div class="gauge-bar"><i style="width:${Math.round(w.ratio * 100)}%"></i></div></div>
      <ul class="goal-habits">${habits.map((h) => { const s = R.streak(docs, h, today); return `<li><button data-act="habit-edit" data-id="${h.id}"><span class="badge ${h.sci}">${icon(h.icon)}</span><span>${esc(h.name)}</span><small>${h.created > today ? startText(h) : s > 0 ? `<span class="flame">${icon('fogo')}${R.isWeekly(h) ? plural(s, 'semana', 'semanas') : plural(s, 'dia', 'dias')}</span>` : daysText(h)}</small></button></li>`; }).join('')}</ul>` : `<p class="hint">${t('Por enquanto é só vontade. Divida em hábitos para ela começar a andar.')}</p>`}
    <div class="row"><button class="btn slim ${habits.length ? 'soft' : ''}" data-act="meta-cut" data-id="${g.id}">${habits.length ? t('Ajustar hábitos') : t('Dividir em hábitos')}</button><button class="btn slim quiet" data-act="meta-done" data-id="${g.id}">${t('Alcancei')}</button></div>
  </article>`;
}
export const startText = (h) => t('a partir de {0}', dateShort(R.parseDay(h.created)));

/** Em "Hoje": o convite da virada no alto; o resumo das metas depois das tarefas. */
export const yearCard = (app) => { const turn = app.ui.day === app.today && waiting(app); return turn ? invite(turn) : ''; };
export function goalsCard(app) {
  const { store: { docs }, today, ui } = app, list = open(docs);
  if (ui.day !== today || (!list.length && waiting(app))) return '';
  return `<section class="todo" data-key="metas"><div class="head"><h2>${t('Metas')}</h2>${list.length ? `<button class="link" data-act="go" data-to="goals">${t('Ver todas')}</button>` : ''}</div>
    ${list.length ? `<ul class="goal-rows">${list.map((g) => { const w = goalWeek(docs, g.id, today); return `<li data-key="gr-${g.id}"><button data-act="${w.due ? 'go' : 'meta-cut'}" data-to="goals" data-id="${g.id}"><span><b>${esc(g.text)}</b>${w.due ? bar(w) : ''}</span><small>${w.due ? t('{0} de {1} na semana', w.done, w.due) : goalHabits(docs, g.id).length ? t('começa em breve') : t('dividir em hábitos')}</small></button></li>`; }).join('')}</ul>`
      : `<button class="card master" data-act="meta-new">${guruFace()}<span><b>${t('O que você quer alcançar?')}</b><small>${t('Escreva uma meta e divida em hábitos.')}</small></span>${icon('seta')}</button>`}</section>`;
}

// ---------- conversa ----------
// Tudo é gravado na hora: quem fechar o app no meio não perde nada.
// kind: 'virada' (a do fim do ano), 'nova' (escrever metas) ou 'cortar' (uma meta só).
const begin = (app, kind, extra = {}) => { Object.assign(app.ui, { meta: { kind, step: kind === 'virada' ? 'oi' : kind === 'nova' ? 'metas' : 'cortar', i: 0, ids: [], made: [], freq: 'todo', q: '', all: false, start: app.today, back: app.ui.screen, ...extra } }); app.render(); scrollTo(0, 0); };
const year = (app) => { const turn = yearTurn(app.today); return turn ? turn.year : Number(app.today.slice(0, 4)); };
const startYear = (app) => { const y = year(app), first = `${y}-01-01`; begin(app, 'virada', { year: y, when: yearTurn(app.today)?.when || 'depois', ids: open(app.store.docs).filter((g) => g.by === endOf(y)).map((g) => g.id), start: first > app.today ? first : app.today }); };
const goalOf = (app, m) => ({ id: m.ids[m.i], ...app.store.docs.metas[m.ids[m.i]] });

const FREQ = { todo: ['Todo dia', { days: ALL }], uteis: ['Dias úteis', { days: [1, 2, 3, 4, 5] }], tres: ['3 na semana', { days: ALL, week: 3 }], uma: ['1 na semana', { days: ALL, week: 1 }] };
const OPENING = {
  antes: () => t('O ano está nos últimos pontos. Toda virada me trazem promessas enormes, e em fevereiro elas já caíram no chão. Desta vez a gente faz do meu jeito: você diz o que quer, e eu corto em pedaços que cabem num dia.'),
  noite: () => t('Escute lá fora: mais um ano se descosturando. Toda virada me trazem promessas enormes, e em fevereiro elas já caíram no chão. Hoje a gente faz do meu jeito: você diz o que quer, e eu corto em pedaços que cabem num dia.'),
  dia: () => t('Feliz ano novo. Ele chegou aberto, ainda em cima da mesa. Antes que alguém feche de qualquer jeito, me diga o que você quer pôr lá dentro. Eu corto em pedaços que cabem num dia.'),
  depois: () => t('O ano ainda está aberto em cima da mesa. Dá tempo de escolher o que vai lá dentro. Você diz o que quer, e eu corto em pedaços que cabem num dia.'),
};
const CUTS = [
  (g) => t('Vamos abrir esta na mesa: "{0}". Querer não costura nada. O que você tem que fazer, na prática, para chegar lá?', g),
  (g) => t('Agora esta: "{0}". O que as suas mãos precisam repetir até ela acontecer?', g),
  (g) => t('E "{0}"? Corte pequeno. Pedaço grande ninguém carrega todo dia.', g),
];
function say(app, m) {
  if (m.step === 'oi') return speech(`v-oi-${m.when}`, OPENING[m.when]());
  if (m.step === 'metas') return speech(`v-metas-${m.kind}`, m.kind === 'virada' ? t('O que você quer ter alcançado até o fim de {0}? Escreva uma de cada vez. Três bem costuradas valem mais que dez alinhavadas.', m.year) : t('O que você quer alcançar? Escreva uma de cada vez.'));
  if (m.step === 'cortar') { const g = goalOf(app, m); return speech(`v-cut-${g.id}`, CUTS[m.i % CUTS.length](g.text)); }
  const n = m.ids.reduce((s, id) => s + goalHabits(app.store.docs, id).length, 0);
  return speech(`v-fim-${n > 0}`, n ? (m.when === 'noite' ? t('Pronto. Deixou de ser promessa: agora são pontos pequenos, com dia marcado. Vá ver os fogos, depois volte e dê o primeiro. Feliz ano novo.') : t('Pronto. Deixou de ser promessa: agora são pontos pequenos, com dia marcado. É só dar um por dia.')) : t('Anotei as metas. Sem hábitos elas ficam só penduradas na parede. Quando quiser cortar, elas estão em Metas.'));
}

const stepRow = ({ id, act, name, sub, ic, sci, on }) => `<button class="pick ${sci}" data-key="s-${act}-${id}" data-act="${act}" data-id="${id}" aria-pressed="${on}"><span class="badge">${icon(ic)}</span><span class="habit-text"><b>${esc(name)}</b><small>${sub}</small></span><i class="tick">${icon(on ? 'check' : 'mais')}</i></button>`;
const next = (label, act = 'meta-next') => `<div class="sticky"><button class="btn big wide" data-act="${act}">${label}</button></div>`;

function body(app, m) {
  const { docs } = app.store;
  if (m.step === 'oi') return `<button class="btn big wide" data-act="meta-next">${t('Escrever minhas metas')}</button><button class="btn quiet wide" data-act="meta-later">${t('Agora não')}</button>`;
  if (m.step === 'metas') return `<form class="task-add" data-submit="meta-add"><input name="text" maxlength="90" placeholder="${m.ids.length ? t('Mais uma meta') : t('Ex.: correr 5 km sem parar')}" aria-label="${t('Escreva a meta')}" autocomplete="off" enterkeyhint="done"><button class="btn" aria-label="${t('Adicionar meta')}">${icon('mais')}</button></form>
    ${m.ids.length ? `<ol class="goal-draft">${m.ids.map((id) => `<li data-key="d-${id}"><b>${esc(docs.metas[id].text)}</b><button class="x" data-act="meta-drop" data-id="${id}" aria-label="${esc(t('Tirar {0}', docs.metas[id].text))}">${icon('fechar')}</button></li>`).join('')}</ol>` : ''}
    ${next(t('Dividir em hábitos'))}`;
  if (m.step === 'cortar') {
    const g = goalOf(app, m), mine = goalHabits(docs, g.id), cats = new Set(mine.map((h) => h.cat)), tips = stepsFor(g.text, 6 + cats.size).filter((c) => !cats.has(c.id)).slice(0, 6), tipIds = new Set(tips.map((c) => c.id));
    const others = R.habitList(docs).filter((h) => h.goal !== g.id && !tipIds.has(h.cat)), last = m.i === m.ids.length - 1;
    return `<form class="step-add" data-submit="step-add"><div class="task-add"><input name="text" maxlength="60" placeholder="${t('Escreva um hábito')}" aria-label="${t('Escreva um hábito')}" autocomplete="off" enterkeyhint="done"><button class="btn" aria-label="${t('Adicionar hábito')}">${icon('mais')}</button></div>
        <div class="seg freq" role="group" aria-label="${t('Quando')}">${Object.entries(FREQ).map(([id, [name]]) => `<button type="button" data-act="step-freq" data-id="${id}" aria-pressed="${m.freq === id}">${t(name)}</button>`).join('')}</div></form>
      ${mine.length ? `<section class="group"><h3>${t('Nesta meta')}</h3><div class="rows">${mine.map((h) => stepRow({ id: h.id, act: 'step-drop', name: h.name, sub: daysText(h), ic: h.icon, sci: h.sci, on: true })).join('')}</div></section>` : ''}
      ${m.all ? `<label class="search"><span class="sr">${t('Procurar hábito')}</span>${icon('busca')}<input type="search" data-input="step-search" placeholder="${t('Procurar hábito')}" value="${esc(m.q)}" autocomplete="off"></label>${catalogList({ q: m.q, picks: [...cats], act: 'step-pick' })}`
        : `<section class="group"><h3>${t('Sugestões do Mestre')}</h3><div class="rows">${tips.map((c) => stepRow({ id: c.id, act: 'step-pick', name: c[lang] || c.pt, sub: daysText(c), ic: c.icon, sci: c.sci, on: false })).join('')}</div></section>`}
      <button class="btn paper wide" data-act="step-all">${m.all ? t('Ver só as sugestões') : t('Ver todos os hábitos ({0})', CATALOG.length)}</button>
      ${others.length ? `<details class="off" data-key="others-${g.id}"><summary>${t('Usar um hábito que você já tem ({0})', others.length)}</summary><div class="rows">${others.map((h) => stepRow({ id: h.id, act: 'step-link', name: h.name, sub: daysText(h), ic: h.icon, sci: h.sci, on: false })).join('')}</div></details>` : ''}
      ${next(last ? (m.kind === 'virada' ? t('Ver como ficou') : t('Pronto')) : t('Próxima meta'))}`;
  }
  const made = m.made.filter((id) => !docs.habits[id].del), late = m.year && `${m.year}-01-01` > app.today;
  return `<div class="goal-sum">${m.ids.map((id) => `<div class="card"><b>${esc(docs.metas[id].text)}</b>${goalHabits(docs, id).length ? `<ul>${goalHabits(docs, id).map((h) => `<li>${icon(h.icon)}<span>${esc(h.name)}</span><small>${daysText(h)}</small></li>`).join('')}</ul>` : `<p class="hint">${t('Sem hábitos ainda.')}</p>`}</div>`).join('')}</div>
    ${made.length && late ? `<div class="starts"><span>${t('Começar os hábitos novos')}</span><div class="seg" role="group" aria-label="${t('Começar os hábitos novos')}">${[[`${m.year}-01-01`, dateShort(R.parseDay(`${m.year}-01-01`))], [app.today, t('Hoje')]].map(([k, name]) => `<button data-act="meta-start" data-day="${k}" aria-pressed="${m.start === k}">${name}</button>`).join('')}</div></div>` : ''}
    ${next(t('Pronto'), 'meta-end')}`;
}

const left = () => { const m = Math.max(1, Math.ceil((new Date(new Date().getFullYear() + 1, 0, 1) - Date.now()) / 60000)), h = Math.floor(m / 60); return h ? `${h} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`; };
export function goalTalk(app) {
  const m = app.ui.meta, many = m.ids.length, steps = m.kind === 'virada' ? 3 + Math.max(1, many) : m.kind === 'nova' ? 1 + Math.max(1, many) : 1, at = { oi: 0, metas: m.kind === 'virada' ? 1 : 0, cortar: (m.kind === 'virada' ? 2 : m.kind === 'nova' ? 1 : 0) + m.i, fim: steps - 1 }[m.step];
  return `<section class="lab talk-lab at-${m.step === 'oi' ? 'oi' : 'lista'}" style="--charge:.8" data-charge="full">${roomHtml()}${m.kind === 'virada' ? '<div class="fogos" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' : ''}${guruHtml()}${m.when === 'noite' && m.step === 'oi' ? `<p class="countdown">${t('Faltam {0} para {1}', `<b>${left()}</b>`, m.year)}</p>` : ''}</section>
  <section class="panel gate talk-panel" data-key="m-${m.step}-${m.i}">
    <div class="talk-top">${m.step === 'oi' ? '' : `<button class="back" data-act="meta-back" aria-label="${t('Voltar')}">${icon('volta')}</button>`}${steps > 1 ? `<ol class="dots" aria-label="${t('Etapa {0} de {1}', at + 1, steps)}">${Array.from({ length: steps }, (_, k) => `<li class="${k < at ? 'past' : k === at ? 'now' : ''}"></li>`).join('')}</ol>` : ''}</div>
    ${say(app, m)}${body(app, m)}</section>`;
}

const show = (app, step, i = 0) => { Object.assign(app.ui.meta, { step, i, q: '', all: false }); app.render(); queueMicrotask(() => document.querySelector('.talk-panel')?.scrollTo(0, 0)); scrollTo(0, 0); };
const seen = (app) => { const m = app.ui.meta; if (m.kind === 'virada' && app.store.docs.profile.virada?.v !== m.year) app.store.apply([{ doc: 'profile', key: 'virada', value: { v: m.year } }]); };
const close = (app, screen) => { app.ui.meta = null; app.ui.screen = screen; app.render(); scrollTo(0, 0); };
/** O que ficou escrito no campo sem tocar em "+" também vale. */
const pending = (name) => document.querySelector(`[data-submit="${name}"] input[name=text]`);
const patch = (app, doc, key, change) => { const { t: _, ...old } = app.store.docs[doc][key]; return { doc, key, value: { ...old, ...change } }; };

function addGoal(app, text) {
  const m = app.ui.meta, id = newId(), y = year(app);
  app.store.apply([{ doc: 'metas', key: id, value: { text, by: endOf(m.year || y), done: '', created: app.today, order: Date.now() } }]);
  m.ids.push(id);
  play('pulse');
}
function addStep(app, value) {
  const m = app.ui.meta, id = newId();
  app.store.apply([{ doc: 'habits', key: id, value: { ...value, created: m.start, goal: m.ids[m.i] } }]);
  m.made.push(id);
  play('pulse');
}
const typedStep = (app, el) => {
  const name = el?.value.trim(), m = app.ui.meta;
  if (!name) return false;
  addStep(app, { name, ...guess(name, goalOf(app, m).text), target: 1, ...structuredClone(FREQ[m.freq][1]), order: Date.now() });
  el.value = '';
  return true;
};

export const goalActions = {
  'meta-year': (app) => startYear(app),
  'meta-new': (app) => begin(app, 'nova', { back: 'goals' }),
  'meta-cut': (app, d) => begin(app, 'cortar', { ids: [d.id], back: 'goals' }),
  'meta-later': (app) => { seen(app); close(app, 'home'); toast(t('Quando quiser, as metas estão em Hoje e em Progresso.')); },
  'meta-back': (app) => {
    const m = app.ui.meta;
    if (m.step === 'fim') return show(app, 'cortar', m.ids.length - 1);
    if (m.step === 'cortar' && m.i) return show(app, 'cortar', m.i - 1);
    if (m.step === 'cortar' && m.kind !== 'cortar') return show(app, 'metas');
    if (m.step === 'metas' && m.kind === 'virada') return show(app, 'oi');
    close(app, m.back);
  },
  'meta-next': (app) => {
    const m = app.ui.meta;
    if (m.step === 'oi') { seen(app); return show(app, 'metas'); }
    if (m.step === 'metas') {
      const el = pending('meta-add'), text = el?.value.trim();
      if (text) { addGoal(app, text); el.value = ''; }
      if (!m.ids.length) { el?.focus(); return toast(t('Escreva pelo menos uma meta.')); }
      return show(app, 'cortar');
    }
    typedStep(app, pending('step-add'));
    if (m.i < m.ids.length - 1) return show(app, 'cortar', m.i + 1);
    if (m.kind === 'virada') return show(app, 'fim');
    play('win');
    close(app, 'goals');
  },
  'meta-end': (app) => { play('win'); close(app, 'goals'); },
  'meta-start': (app, d) => { const m = app.ui.meta; m.start = d.day; app.store.apply(m.made.filter((id) => !app.store.docs.habits[id].del).map((id) => patch(app, 'habits', id, { created: d.day }))); },
  'meta-add': (app, form, el) => { const text = form.get('text').trim(); if (!text) return; el.elements.text.value = ''; addGoal(app, text); },
  'meta-drop': (app, d) => { const m = app.ui.meta; m.ids = m.ids.filter((id) => id !== d.id); app.store.apply([patch(app, 'metas', d.id, { del: true })]); },

  'step-freq': (app, d) => { app.ui.meta.freq = d.id; app.render(); },
  'step-add': (app, form, el) => typedStep(app, el.elements.text),
  'step-all': (app) => { const m = app.ui.meta; m.all = !m.all; m.q = ''; app.render(); },
  'step-search': (app, d, el) => { app.ui.meta.q = el.value; app.render(); },
  /** Do catálogo: se a pessoa já tem o hábito, ele passa a servir a esta meta; senão, nasce um novo. Tocar de novo desfaz. */
  'step-pick': (app, d) => {
    const m = app.ui.meta, mine = goalHabits(app.store.docs, m.ids[m.i]).find((h) => h.cat === d.id), have = R.habitList(app.store.docs).find((h) => h.cat === d.id);
    if (mine) return goalActions['step-drop'](app, { id: mine.id });
    if (have) return goalActions['step-link'](app, { id: have.id });
    addStep(app, toHabit(CAT[d.id], lang, m.start, Date.now()));
  },
  'step-link': (app, d) => { app.store.apply([patch(app, 'habits', d.id, { goal: app.ui.meta.ids[app.ui.meta.i] })]); play('pulse'); },
  /** Hábito criado nesta conversa some; o que já existia só deixa de servir à meta. */
  'step-drop': (app, d) => { const m = app.ui.meta; app.store.apply([patch(app, 'habits', d.id, m.made.includes(d.id) ? { del: true } : { goal: '' })]); m.made = m.made.filter((id) => id !== d.id); play('undo'); },

  'meta-sort': (app) => { app.ui.sorting = !app.ui.sorting; app.render(); scrollTo(0, 0); },
  'meta-edit': (app, d) => editGoal(app, d.id),
  'meta-done': async (app, d) => {
    const g = app.store.docs.metas[d.id];
    if (!(await confirmBox({ title: t('Alcançou "{0}"?', g.text), text: t('Ela vai para as alcançadas. Os hábitos continuam na sua lista.'), ok: t('Alcancei'), cancel: t('Ainda não') }))) return;
    app.store.apply([patch(app, 'metas', d.id, { done: app.today })]);
    app.celebrate({ type: 'goal', text: g.text });
  },
};

function editGoal(app, id) {
  const g = app.store.docs.metas[id], y = year(app);
  const d = dialog(`<form method="dialog" class="form"><h2>${t('Editar meta')}</h2>
    <label class="field">${t('Meta')}<input name="text" required maxlength="90" value="${esc(g.text)}" autocomplete="off"></label>
    <label class="field">${t('Prazo (opcional)')}<input name="by" type="date" value="${g.by || ''}"></label>
    <div class="row chips"><button type="button" class="btn soft slim" data-by="${endOf(y)}">${t('Fim de {0}', y)}</button><button type="button" class="btn soft slim" data-by="">${t('Sem prazo')}</button></div>
    ${g.done ? `<button type="button" class="btn paper" data-reopen>${t('Voltar para as metas em andamento')}</button>` : ''}
    <div class="row end"><button type="button" class="btn danger" data-del>${t('Apagar')}</button><span class="grow"></span><button type="button" class="btn quiet" data-close="">${t('Cancelar')}</button><button class="btn">${t('Salvar')}</button></div></form>`, { cls: 'small' });
  const f = d.querySelector('form');
  f.querySelectorAll('[data-by]').forEach((b) => { b.onclick = () => { f.elements.by.value = b.dataset.by; }; });
  f.addEventListener('submit', (e) => { e.preventDefault(); const text = f.elements.text.value.trim(); if (!text) return; app.store.apply([patch(app, 'metas', id, { text, by: f.elements.by.value })]); d.close(); });
  d.querySelector('[data-reopen]')?.addEventListener('click', () => { app.store.apply([patch(app, 'metas', id, { done: '' })]); d.close(); });
  d.querySelector('[data-del]').addEventListener('click', async () => {
    d.close();
    if (await confirmBox({ title: t('Apagar "{0}"?', g.text), text: t('Os hábitos dela continuam na sua lista.'), ok: t('Apagar meta'), danger: true })) { app.store.apply([patch(app, 'metas', id, { del: true })]); toast(t('Meta apagada.')); }
  });
}

/** A ordem escolhida ao arrastar. */
export const orderGoals = (app, ids) => { app.store.apply(sortGoals(app.store.docs, ids)); play('pulse'); };

/** Na virada do ano, o Mestre abre a conversa sozinho, uma vez só, quando a pessoa está parada em "Hoje". */
export function offerYear(app) {
  const turn = yearTurn(app.today), { ui, store } = app;
  if (!turn || app.offered === app.today || app.mode() !== 'main' || ui.screen !== 'home' || app.fx || running(app) || document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  if (store.space !== GUEST && !store.ready && store.status !== 'offline') return; // outro aparelho pode já ter mostrado
  app.offered = app.today;
  if (store.docs.profile.virada?.v !== turn.year && waiting(app)) startYear(app);
}
