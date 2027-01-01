import { emptyDocs, isDoc, mergeDocs, diffDocs, isEmptyDiff } from '../js/core/state.js';
import * as R from '../js/core/rules.js';
import * as G from '../js/core/goals.js';
import { Store, local } from '../js/core/store.js';
import { KINDS, kindOf, kindOfHabit, sessions, focusChart } from '../js/core/kinds.js';
import { focusActions } from '../js/ui/focus.js';
import { spinView, spinUrls, starterLook, monsterHtml, lookUrls, inkReady, isInked, MONSTERS, PARTS, DYES, BASE } from '../js/art/monster.js';
import { tinted } from '../js/art/tint.js';
import { dealToday } from '../js/ui/shop.js';
import { BEHIND, NECK } from '../js/art/rig.js';
import { settle } from '../js/art/entrance.js';
import { CATALOG, CAT, GOALS, GROUPS, suggest, toHabit, renamed } from '../js/core/catalog.js';
import { setLang, t, missing } from '../js/core/i18n.js';
import { HABIT_ICONS } from '../js/art/icons.js';
import { shrink, writePhoto, readPhoto, erasePhoto, toDataUrl, fromDataUrl, syncPhotos } from '../js/core/photos.js';
import { reminders, due } from '../js/core/notices.js';
import * as F from '../js/core/friends.js';
import * as FR from '../js/ui/friends.js';
import * as W from '../push/src/webpush.js';
import server, { Agenda } from '../push/src/index.js';
import en from '../js/i18n/en.js';

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const eq = (a, b, msg = '') => {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(`${msg} esperado ${y}, veio ${x}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Uma nuvem de mentira, na memória, com os mesmos métodos que a parte de amigos usa. */
function memoryCloud() {
  const docs = new Map(), subs = new Set(), ring = () => subs.forEach((f) => queueMicrotask(f)), add = (f) => { subs.add(f); queueMicrotask(f); return () => subs.delete(f); };
  return {
    docs, auth: true,
    put: async (p, d) => { docs.set(p, structuredClone(d)); ring(); }, drop: async (p) => { docs.delete(p); ring(); }, read: async (p) => docs.get(p) || null,
    patch: async (p, d) => { if (!docs.has(p)) throw new Error('não existe'); const x = structuredClone(docs.get(p)); for (const [k, v] of Object.entries(d)) { const [a, b] = k.split('.'); if (b) x[a][b] = v; else x[a] = v; } docs.set(p, x); ring(); },
    watch: (p, fn) => add(() => fn(docs.get(p) || null)),
    watchMine: (col, uid, fn) => add(() => fn([...docs].filter(([p, d]) => p.startsWith(`${col}/`) && d.ids.includes(uid)).map(([p, d]) => ({ id: p.split('/')[1], ...structuredClone(d) })))),
  };
}
function friendApp(space, cloud) {
  if (!document.getElementById('toasts')) document.body.insertAdjacentHTML('beforeend', '<div id="toasts" popover="manual"></div>');
  const store = new Store();
  store.open(space);
  Object.assign(store, { cloud: {}, ready: true, queuePush() {} });
  store.docs.profile.starter = { v: 'remendo', t: 1 };
  return { store, cloud, ui: {}, render() {}, paint() {}, mode: () => 'main', monsterName: () => 'M' };
}

const EVERY = [0, 1, 2, 3, 4, 5, 6];
const habit = (over = {}) => ({ name: 'x', sci: 'bio', days: EVERY, target: 1, created: '2026-01-01', order: 0, t: 1, ...over });
const world = (habits) => ({ ...emptyDocs(), habits });
const put = (docs, changes) => {
  const out = structuredClone(docs);
  for (const { doc, key, value } of changes) (out[doc] ||= {})[key] = { ...value, t: 1 };
  return out;
};
const mark = (docs, id, day, n = 1) => {
  const h = { id, ...docs.habits[id] };
  const res = R.setProgress(docs, h, day, n);
  return [put(docs, res.changes), res];
};

test('datas atravessam mês, ano e bissexto', () => {
  eq(R.addDays('2026-12-31', 1), '2027-01-01');
  eq(R.addDays('2028-03-01', -1), '2028-02-29');
  eq(R.addDays('2026-01-01', -1), '2025-12-31');
});

test('sequência conta dias seguidos e o dia em aberto não quebra', () => {
  let d = world({ a: habit() });
  for (const day of ['2026-01-05', '2026-01-06', '2026-01-07']) [d] = mark(d, 'a', day);
  const h = { id: 'a', ...d.habits.a };
  eq(R.streak(d, h, '2026-01-07'), 3);
  eq(R.streak(d, h, '2026-01-08'), 3, 'hoje em aberto');
  eq(R.streak(d, h, '2026-01-09'), 0, 'ontem perdido');
  eq(R.bestStreak(d, h, '2026-01-20'), 3);
});

test('dias fora da agenda não quebram a sequência', () => {
  let d = world({ a: habit({ days: [1, 3, 5] }) }); // seg, qua, sex
  for (const day of ['2026-01-05', '2026-01-07', '2026-01-09', '2026-01-12']) [d] = mark(d, 'a', day);
  eq(R.streak(d, { id: 'a', ...d.habits.a }, '2026-01-12'), 4);
});

test('recompensa cresce com a sequência e para no teto', () => {
  eq(R.habitReward(1), 10); eq(R.habitReward(5), 14); eq(R.habitReward(50), 20);
});

test('desmarcar devolve exatamente o que foi ganho', () => {
  let d = world({ a: habit(), b: habit({ sci: 'mec', order: 1 }) }), res;
  [d, res] = mark(d, 'a', '2026-01-05');
  eq(res.reward, { c: 10 }); eq(res.perfect, false);
  [d, res] = mark(d, 'b', '2026-01-05');
  eq(res.perfect, true);
  eq(R.wallet(d).balance, 35);
  [d] = mark(d, 'b', '2026-01-05', 0);
  eq(R.wallet(d).balance, 10);
  [d] = mark(d, 'a', '2026-01-05', 0);
  eq(R.wallet(d).xp, 0);
});

test('hábito com quantidade só paga na meta', () => {
  let d = world({ a: habit({ target: 3 }) }), res;
  [d, res] = mark(d, 'a', '2026-01-05', 2);
  eq(res.finished, false); eq(R.wallet(d).xp, 0);
  eq(Math.round(R.dayProgress(d, '2026-01-05').ratio * 100), 67);
  [d, res] = mark(d, 'a', '2026-01-05', 3);
  eq(res.finished, true); eq(R.wallet(d).xp, 25, '10 do hábito + 15 do dia completo');
});

test('níveis seguem a tabela', () => {
  eq([1, 2, 3, 4, 5].map(R.xpFor), [0, 60, 160, 300, 480]);
  eq(R.levelOf(59).level, 1); eq(R.levelOf(60).level, 2); eq(R.levelOf(300).level, 4);
});

const rich = (n, more = {}) => ({ ...emptyDocs(), 'log_2026-01': { x: { done: true, r: { c: n }, t: 1 } }, ...more });
test('moeda única: o que foi ganho nas três antigas soma tudo na mesma', () => {
  const d = { ...rich(0), 'log_2026-01': { x: { done: true, r: { bio: 50, mec: 5 }, t: 1 }, y: { done: true, r: { c: 20 }, t: 1 } }, parts: { velha: { cost: 40, sci: 'bio', t: 1 } } };
  eq([R.wallet(d).balance, R.wallet(d).xp], [35, 75], 'gastar não tira experiência:');
});

test('peças: preço, saldo, oferta e o corpo do começo, que é de todos', () => {
  const part = { id: 'p1', tier: 1, monster: 'x' }, rare = { id: 'p3', tier: 3, monster: 'y' }, d = rich(70);
  eq([R.partStatus(d, part), R.partStatus(d, rare)], [{ state: 'ready', cost: 60 }, { state: 'poor', missing: 90, cost: 160 }]);
  eq([R.partPrice(part, 'x'), R.partPrice(part, 'y')], [50, 60], 'oferta de 20%:');
  const bought = put(d, [{ doc: 'parts', key: 'p1', value: { cost: 60 } }]);
  eq([R.partStatus(bought, part).state, R.wallet(bought).balance], ['owned', 10]);
  eq([R.owns(emptyDocs(), { id: 'b', tier: 0 }), R.owns(emptyDocs(), part)], [true, false]);
  eq(R.owns({ ...emptyDocs(), profile: { pass: { v: true, t: 1 } } }, rare), true, 'com o passe tudo é seu:');
});

test('conjunto: sai mais barato junto, e a soma das partes é o preço cobrado', () => {
  const set = ['a', 'b', 'c', 'd'].map((id) => ({ id, tier: 2, monster: 'x' })), d = rich(400);
  const s = R.setStatus(d, set);
  eq([s.state, s.cost, s.costs.reduce((x, y) => x + y), s.full, s.have], ['ready', 360, 360, 400, 0]);
  const some = put(d, [{ doc: 'parts', key: 'a', value: { cost: 100 } }]), left = R.setStatus(some, set);
  eq([left.state, left.cost, left.have, left.costs.length], ['ready', 270, 1, 3]);
  eq(R.setStatus(some, set.slice(0, 2)).cost, 100, 'uma peça só não tem desconto:');
  eq(R.setStatus(rich(100), set).short, 260);
  eq(R.setStatus({ ...d, profile: { pass: { v: true } } }, set).state, 'owned');
});

test('peça surpresa: custa menos que a média e nunca traz a peça única', () => {
  const parts = [{ id: 'a', tier: 1 }, { id: 'b', tier: 3 }, { id: 'c', tier: 5 }, { id: 'e', tier: 0 }], x = R.surprise(rich(0), parts);
  eq([x.pool.map((p) => p.id), x.cost], [['a', 'b'], 85]);
  eq(R.surprise({ ...rich(0), profile: { pass: { v: true } } }, parts), { pool: [], cost: 0 });
});

test('loja: a oferta muda todo dia, passa por todos os conjuntos e o Sutura é o mais caro', () => {
  const n = Object.values(MONSTERS).filter((m) => m.tier > 0 && m.tier < 5).length, seen = Array.from({ length: n }, (_, i) => dealToday(R.addDays('2026-12-30', i)));
  eq(new Set(seen).size, n); eq(dealToday('2027-03-01'), dealToday('2027-03-01'));
  eq(Object.values(MONSTERS).filter((m) => R.TIERS[m.tier].cost >= 600).map((m) => m.id), ['sutura']);
  eq([PARTS.length, Object.keys(MONSTERS).filter((id) => !NECK[id]), MONSTERS[BASE].tier], [Object.keys(MONSTERS).length * 4, [], 0]);
});

const WK = { days: EVERY, week: 3, created: '2026-01-04' }; // 4/1/2026 foi domingo
test('vezes na semana: a semana vai de domingo a sábado e só cobra quando a folga acaba', () => {
  let d = world({ a: habit(WK) });
  const h = () => ({ id: 'a', ...d.habits.a }), due = (day) => R.isDue(d, h(), day);
  eq(['2026-01-04', '2026-01-07', '2026-01-08'].map(due), [false, false, true], 'na quinta sobram 3 dias:');
  [d] = mark(d, 'a', '2026-01-05');
  eq([due('2026-01-05'), due('2026-01-08'), due('2026-01-09')], [true, false, true], 'feito conta no próprio dia:');
  eq([R.weekCount(d, h(), '2026-01-04'), R.weekCount(d, h(), '2026-01-10'), R.weekCount(d, h(), '2026-01-11')], [0, 1, 0]);
  eq(R.dayProgress(d, '2026-01-06').due, 0, 'dia de folga não pesa:');
});

test('vezes na semana: bater a meta paga o bônus uma vez, e a sequência conta semanas', () => {
  let d = world({ a: habit(WK) }), res;
  for (const day of ['2026-01-05', '2026-01-06']) [d, res] = mark(d, 'a', day);
  eq([res.week, res.reward], [false, { c: 10 }]);
  [d, res] = mark(d, 'a', '2026-01-08');
  eq([res.week, res.reward], [true, { c: 20 }], 'primeira semana cumprida:');
  [d, res] = mark(d, 'a', '2026-01-09');
  eq([res.week, res.reward], [false, { c: 10 }], 'a mais não paga outro bônus:');
  [d] = mark(d, 'a', '2026-01-05', 0); [d, res] = mark(d, 'a', '2026-01-05');
  eq(res.week, false, 'desmarcar e marcar não paga de novo:');
  for (const day of ['2026-01-11', '2026-01-13', '2026-01-17']) [d] = mark(d, 'a', day);
  const h = { id: 'a', ...d.habits.a };
  eq(['2026-01-10', '2026-01-17', '2026-01-19', '2026-01-26'].map((k) => R.streak(d, h, k)), [1, 2, 2, 0], 'a semana em aberto não quebra:');
  eq(R.bestStreak(d, h, '2026-02-20'), 2);
});

test('vezes na semana: quem começa no meio da semana tem meta menor', () => {
  let d = world({ a: habit({ ...WK, week: 5, created: '2026-01-08' }) }); // quinta: restam 3 dias
  const h = { id: 'a', ...d.habits.a };
  eq([R.weekGoal(h, '2026-01-10'), R.weekGoal(h, '2026-01-11')], [3, 5]);
  eq(R.rate30(d, { id: 'a', ...habit(WK) }, '2026-01-04'), null, 'no primeiro dia ainda não dá para dizer:');
  [d] = mark(world({ a: habit(WK) }), 'a', '2026-01-05');
  eq(Math.round(R.rate30(d, { id: 'a', ...habit(WK) }, '2026-01-10') * 100), 33);
  eq(toHabit(CAT.treino, 'pt', '2026-01-01', 1).week, 3); eq('week' in toHabit(CAT.agua, 'pt', '2026-01-01', 1), false);
});

test('foco: quanto mais longa a fase, mais cada minuto rende', () => {
  eq([25, 26, 59, 60, 89, 90].map((m) => R.phaseOf(m).id), [1, 2, 2, 3, 3, 4]);
  eq([1, 25, 45, 60, 90, 120].map(R.focusReward), [0, 10, 21, 33, 61, 81]);
  for (let m = 2; m <= 180; m++) if (R.focusReward(m) < R.focusReward(m - 1)) throw new Error(`${m} min rende menos que ${m - 1}`);
});

test('tarefas: atrasada passa para hoje, feita fica no dia, e só cinco por dia rendem', () => {
  let d = { ...emptyDocs(), tasks: Object.fromEntries([...'abcdefg'].map((k, i) => [k, { text: k, day: i ? '2026-01-05' : '2026-01-03', done: '', order: i, t: 1 }])) };
  const day = '2026-01-05';
  eq(R.tasksOf(d, day, day).map((x) => x.id).join(''), 'abcdefg', 'a atrasada aparece hoje');
  for (const k of 'abcdefg') d = put(d, R.toggleTask(d, k, day).changes);
  eq(R.wallet(d).balance, 15); eq(R.wallet(d).tasks, 7);
  d = put(d, R.toggleTask(d, 'a', day).changes);
  eq(R.wallet(d).balance, 12, 'desmarcar devolve');
  eq(R.tasksOf(d, '2026-01-03', day).map((x) => x.id), ['a']); eq(R.tasksOf(d, '2026-01-06', '2026-01-06').map((x) => x.id), ['a'], 'as feitas ficam para trás');
  d = put(d, [{ doc: 'tasks', key: 'z', value: { text: 'z', day: '2026-01-09', done: '' } }]);
  eq(R.tasksAhead(d, day).map((x) => x.id), ['z']);
});

test('registros: juntam os meses, do mais novo para o mais velho', () => {
  const n = (habit, day, at, more) => ({ habit, day, at, text: '', photos: [], t: 1, ...more });
  const d = { ...emptyDocs(), 'notes_2026-01': { a: n('h', '2026-01-30', 1), x: n('outro', '2026-01-31', 1) }, 'notes_2026-02': { b: n('h', '2026-02-02', 1), c: n('h', '2026-02-02', 5), d: n('h', '2026-02-03', 1, { del: true }) } };
  eq(R.notesOf(d, 'h').map((x) => x.id), ['c', 'b', 'a']);
  eq(R.wallet(d).xp, 0, 'anotação não mexe no saldo');
});

test('catálogo: ícones, ciências e objetivos existem, e nenhum nome se repete', () => {
  for (const c of CATALOG) {
    if (!HABIT_ICONS[c.icon]) throw new Error(`${c.id}: sem ícone ${c.icon}`);
    if (!R.SCIENCES[c.sci] || !GROUPS[c.group] || !c.days.length || c.goals.some((g) => !GOALS[g])) throw new Error(`${c.id}: dado errado`);
  }
  for (const k of ['id', 'pt', 'en']) eq(new Set(CATALOG.map((c) => c[k])).size, CATALOG.length, k);
  eq([CAT.respirar.pt, CAT.gelado.pt], ['Exercícios de respiração', 'Banho gelado']);
});

test('sugestões: todo perfil recebe uma lista boa, que cabe no tempo dito', () => {
  const ids = Object.keys(GOALS), profiles = [...ids.map((g) => [g]), ...ids.map((g, i) => [g, ids[(i + 3) % ids.length], ids[(i + 7) % ids.length]])];
  for (const goals of profiles) for (const time of [10, 30, 60]) for (const block of ['tempo', 'esqueco', 'constancia', 'cansaco', 'nada']) {
    const { list, picked } = suggest({ goals, time, block });
    if (list.length < 5 || !picked) throw new Error(`${goals}/${time}: só ${list.length}, ${picked} marcados`);
    if (new Set(list).size !== list.length) throw new Error(`${goals}: repetido`);
    for (const c of list.slice(0, picked)) if (!c.goals.some((g) => goals.includes(g)) || c.minutes > time) throw new Error(`${goals}/${time}: ${c.id} não serve`);
    for (const g of goals) if (!list.slice(0, Math.max(3, picked)).some((c) => c.goals.includes(g))) throw new Error(`${goals}: ${g} ficou de fora`);
  }
});

test('metas: a semana soma os hábitos de cada uma, e o que ainda não começou não conta', () => {
  const docs = { ...emptyDocs(), metas: { g: { text: 'x', by: '2027-12-31', done: '', t: 1 } }, habits: { a: { name: 'a', days: [0, 1, 2, 3, 4, 5, 6], target: 1, created: '2027-01-01', goal: 'g', t: 1 }, b: { name: 'b', days: [0, 1, 2, 3, 4, 5, 6], week: 3, target: 1, created: '2026-12-01', goal: 'g', t: 1 }, c: { name: 'c', days: [1], target: 1, created: '2026-12-01', t: 1 } }, 'log_2027-01': { '2027-01-01_a': { n: 1, done: true, t: 1 } }, 'log_2026-12': { '2026-12-31_b': { n: 1, done: true, t: 1 }, '2026-12-28_c': { n: 1, done: true, t: 1 } } };
  eq(G.goalWeek(docs, 'g', '2026-12-31'), { due: 5, done: 2, ratio: 0.4 }); // a: sexta e sábado; b: 3 na semana
  eq(G.goalTotal(docs, 'g'), 2);
  eq(G.goalWeek(docs, 'g', '2026-12-20').due, 3, 'antes de o hábito "a" nascer:');
});
test('metas: a virada vai de 26 de dezembro a 10 de janeiro e aponta para o ano certo', () => {
  eq(['2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-10', '2027-01-11'].map((d) => { const x = G.yearTurn(d); return x && `${x.year} ${x.when}`; }), [null, '2027 antes', '2027 noite', '2027 dia', '2027 depois', null]);
});
test('cópia dos dados: aceita de volta todo tipo de documento que o app grava, e nada além', () => {
  eq([...Object.keys(emptyDocs()), 'log_2026-12', 'focus_2027-01', 'notes_2027-01'].filter((id) => !isDoc(id)), []);
  eq(['toString', 'constructor', 'outra', 'log_x'].filter(isDoc), []);
});
test('metas: as sugestões combinam com o que a pessoa escreveu', () => {
  const goals = (text) => new Set(G.stepsFor(text).flatMap((c) => c.goals));
  for (const [text, area] of [['Emagrecer 10 kg', 'corpo'], ['Correr uma maratona', 'corpo'], ['Ler 12 livros', 'criar'], ['Juntar dinheiro para viajar', 'grana'], ['Parar de fumar', 'telas'], ['Passar no concurso', 'foco'], ['Aprender inglês', 'foco'], ['Ficar mais calmo', 'mente'], ['Dormir melhor', 'sono'], ['Casar', 'gente'], ['Save money', 'grana'], ['Quit smoking', 'telas']]) eq(goals(text).has(area), true, `${text}:`);
  eq(G.stepsFor('xyzw').length >= 4, true, 'sem nada em comum ainda sugere:');
  eq(G.stepsFor('Parar de fumar')[0].id, 'cigarro');
});
test('metas: a ordem nova só regrava quem trocou de lugar, e vale também com posições iguais', () => {
  const g = (order, over = {}) => ({ text: 'm', done: '', order, t: 1, ...over }), docs = { ...emptyDocs(), metas: { a: g(10), b: g(20), c: g(30), d: g(5, { done: '2026-01-01' }), e: g(40) } };
  const ch = G.sortGoals(docs, ['c', 'a', 'b', 'e']);
  eq(ch.map((c) => c.key), ['c', 'a', 'b'], 'mudaram:');
  eq(ch.every((c) => c.value.t === undefined && c.value.text === 'm'), true);
  eq(G.goalList(put(docs, ch)).map((x) => x.id), ['d', 'c', 'a', 'b', 'e']);
  eq(G.sortGoals(docs, ['a', 'b', 'c', 'e']), []);
  const same = { ...emptyDocs(), metas: { a: g(1), b: g(1), c: g(1) } };
  eq(G.goalList(put(same, G.sortGoals(same, ['c', 'b', 'a']))).map((x) => x.id), ['c', 'b', 'a']);
});

test('lembretes: só hábito com horário, nos dias dele, e nunca do que já foi feito', () => {
  // 2026-03-02 é segunda
  const docs = world({ a: habit({ name: 'Ler', time: '09:00' }), b: habit({ name: 'Correr', time: '09:00', days: [2] }), c: habit({ name: 'Sem hora' }), d: habit({ name: 'Ruim', time: '25:99' }), e: habit({ name: 'Nadar', time: '18:30', week: 1 }), f: habit({ name: 'Fora', time: '07:00', del: true }) });
  const view = (d, n) => reminders(d, '2026-03-02', n).map((r) => `${r.day.slice(8)} ${r.time} ${r.habits.map((h) => h.name).join('+')}`);
  eq(view(docs, 2), ['02 09:00 Ler', '02 18:30 Nadar', '03 09:00 Ler+Correr', '03 18:30 Nadar']);
  eq(reminders(docs, '2026-03-02', 1)[0].at, new Date(2026, 2, 2, 9, 0).getTime());
  const done = put(docs, [...R.setProgress(docs, { id: 'a', ...docs.habits.a }, '2026-03-02', 1).changes, ...R.setProgress(docs, { id: 'e', ...docs.habits.e }, '2026-03-02', 1).changes]);
  eq(view(done, 2), ['03 09:00 Ler+Correr'], 'feito hoje e meta da semana batida:');
  eq(reminders(docs, '2026-03-02').length <= 400, true);
  const at = Date.now(), list = [{ at: at - 1000 }, { at: at - 700000 }, { at: at + 1000 }];
  eq(due(list, at - 2000, at).length, 1); eq(due(list, at - 500, at).length, 0); eq(due(list, 0, at).length, 1, 'velho demais não avisa:');
});

test('amigos: código, par e estado da sala', () => {
  for (let i = 0; i < 50; i++) { const c = F.newCode(); eq(F.readCode(F.showCode(c).toLowerCase()), c); eq(F.readCode(`https://x/#amigo=${c}`), c); }
  eq(['', 'ABC', 'ABCD-1234', 'ABCDEFGHJ'].map(F.readCode), ['', '', '', '']);
  eq(F.pairId('b', 'a'), F.pairId('a', 'b')); eq(F.otherOf({ ids: ['a', 'b'] }, 'a'), 'b');
  const now = 1e12, r = { id: 'r', host: 'a', at: now, end: null, people: { a: { in: 1 } } };
  eq([F.roomState(r, now), F.roomState(r, now + 4 * 3600e3), F.roomState({ ...r, end: now + 1 }, now), F.roomState({ ...r, end: now }, now)], ['wait', 'over', 'on', 'over']);
  const n = (room, friends = ['a']) => F.calls([room], 'b', friends, now).length;
  eq([n(r), n(r, []), n({ ...r, host: 'b' }), n({ ...r, people: { b: { in: 1, out: 2 } } }), n({ ...r, end: now + 200000 }), n({ ...r, end: now + 400000 })], [1, 0, 0, 0, 0, 1]);
});

test('amigos: duas pessoas se adicionam, entram na sala, começam juntas e uma sai antes', async () => {
  const other = await import('../js/ui/friends.js?outra'), cloud = memoryCloud(), a = friendApp('teste-a', cloud), b = friendApp('teste-b', cloud), form = (o) => ({ get: (k) => o[k] });
  const turn = () => sleep(30);
  try {
    await FR.friendActions.nick(a, form({ nick: 'Ana' })); await other.friendActions.nick(b, form({ nick: 'Bruno' }));
    FR.syncFriends(a); other.syncFriends(b); await turn();
    const code = a.store.docs.profile.code.v;
    eq(F.readCode(code), code);
    await other.friendActions['friend-add'](b, form({ code: F.showCode(code) }), { reset() {} }); await turn();
    eq(FR.waitingCount(a), 1, 'pedido para Ana:'); eq(other.waitingCount(b), 0);
    eq(/Querem ser seus amigos[^]*Bruno/.test(FR.friendsView(a)), true);
    await FR.friendActions['friend-yes'](a, { id: F.pairId('teste-a', 'teste-b') }); await turn();
    await sleep(1000); // o cartão de cada um sai depois de uma pausa
    eq(/Ana/.test(other.friendsView(b)) && /Bruno/.test(FR.friendsView(a)), true, 'um vê o outro:');
    await FR.friendActions['friend-call'](a, { id: 'teste-b' }); await turn();
    eq([/Ana está chamando/.test(other.callCard(b)), FR.callCard(a)], [true, '']);
    const room = FR.inRoom(a);
    await other.friendActions['call-yes'](b, { id: room.id }); await turn();
    eq(FR.mates(a).map((m) => m.name), ['Bruno']);
    await FR.friendActions['room-start'](a, {}, { hasAttribute: () => false }); await turn();
    const [sa, sb] = ['teste-a', 'teste-b'].map((u) => local.get(`focus:${u}`));
    eq([sa.end === sb.end, sa.room, sb.min, FR.inRoom(a), b.ui.screen], [true, room.id, sa.min, null, 'focus']);
    other.leaveRun(b, sb); await turn();
    eq(FR.mates(a), [], 'Bruno saiu:');
  } finally { for (const u of ['teste-a', 'teste-b']) for (const k of ['data', 'focus', 'card']) local.del(`${k}:${u}`); a.store.cloud = b.store.cloud = null; FR.syncFriends(a); other.syncFriends(b); }
});

test('amigos: visual e nome que vêm de fora não entram na página como código', async () => {
  const bad = '<img src=x onerror=alert(1)>', cloud = memoryCloud(), a = friendApp('teste-c', cloud);
  Object.assign(a.store.docs.profile, { nick: { v: 'Ana' }, code: { v: 'ABCDEFGH' } });
  cloud.docs.set('friends/teste-c_zz', { ids: ['teste-c', 'zz'], from: 'zz', ok: true, names: { zz: bad } });
  cloud.docs.set('people/zz', { name: bad, level: bad, look: { head: { v: bad, dye: bad }, torso: null }, run: { cat: bad, end: Date.now() + 9e5 } });
  cloud.docs.set('rooms/r1', { host: 'zz', ids: ['teste-c', 'zz'], cat: bad, min: 25, start: null, end: null, at: Date.now(), people: { zz: { name: bad, look: { head: { v: bad } }, in: 1 } } });
  try { FR.syncFriends(a); await sleep(30); a.ui.room = 'r1'; const html = FR.friendsView(a) + FR.lobby(a, FR.inRoom(a)); a.ui.room = null; eq([/<img src=x/.test(html + FR.callCard(a)), FR.callCard(a).length > 0], [false, true]); } finally { a.store.cloud = null; FR.syncFriends(a); local.del('data:teste-c'); local.del('card:teste-c'); }
});

test('cabelo de trás: fica embaixo do tronco, em toda pose e no giro, e vai para a lista sem internet', async () => {
  const sw = await (await fetch('../sw.js')).text(), list = new Function(`${sw.slice(0, sw.indexOf('/** Guarda aos poucos'))}; return { BEHIND, parts };`)();
  eq(list.BEHIND, BEHIND);
  for (const m of Object.keys(MONSTERS)) for (const pose of ['', 'hold', 'lotus', 'read', 'lift']) {
    const html = monsterHtml(starterLook(m), { pose, spin: !pose, closed: pose === 'lotus' }), nape = html.indexOf('head nape'), has = BEHIND.includes(m);
    eq([nape > 0, !has || nape < html.indexOf('piece torso'), html.includes('-b.webp')], [has, true, has], `${m} ${pose}:`);
  }
  for (const m of BEHIND) {
    const look = starterLook(m), urls = lookUrls(look, { spin: true }).filter((u) => u.includes('-b.webp'));
    eq(urls, [`art/${m}-head-turn-b.webp`, `art/${m}-head-spin-b.webp`]);
    for (const u of new Set([...urls, ...list.parts([m]).filter((x) => x.includes('-b.webp'))])) eq((await fetch(`../${u}`, { method: 'HEAD' })).status, 200, u);
  }
});

test('avisos: a mensagem cifrada é igual ao exemplo da norma (RFC 8291) e a assinatura confere', async () => {
  const own = { pub: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8', priv: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' };
  const sub = { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' };
  eq(W.b64(await W.encrypt('When I grow up, I want to be a watermelon', sub, own, W.raw('DGv6ra1nlYgDCS1FRnbzlw'))), 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
  const keys = await W.newKeys(), [, jwt, k] = (await W.vapid('https://fcm.googleapis.com/fcm/send/x', keys, 'https://x/')).match(/t=(.+), k=(.+)/), [h, p, s] = jwt.split('.');
  eq([k, JSON.parse(atob(p)).aud], [keys.pub, 'https://fcm.googleapis.com']);
  eq(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await crypto.subtle.importKey('raw', W.raw(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']), W.raw(s), new TextEncoder().encode(`${h}.${p}`)), true);
});

test('serviço de avisos: guarda, toca na hora certa, não repete e esquece aparelho morto', async () => {
  const real = window.fetch, now = Date.now, sent = [], env = {}, all = new Map();
  let code = 201, clock = 1.8e12;
  // Uma imitação da Cloudflare: cada Agenda com seu armazenamento e seu alarme.
  env.AGENDA = { idFromName: (n) => ({ toString: () => [...n].map((c) => c.charCodeAt(0).toString(16)).join('').padEnd(64, '0') }), idFromString: (s) => { if (!/^[0-9a-f]{64}$/.test(s)) throw new Error('id'); return { toString: () => s }; },
    get: (id) => { const key = id.toString(); if (!all.has(key)) { const m = new Map(), st = { m, alarm: null, get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { for (const [a, b] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) m.set(a, structuredClone(b)); }, setAlarm: async (t) => { st.alarm = t; }, deleteAlarm: async () => { st.alarm = null; }, deleteAll: async () => m.clear() }; all.set(key, { st, it: new Agenda({ id, storage: st }, env) }); } return { fetch: (u, o) => all.get(key).it.fetch(new Request(u, o)) }; } };
  const call = async (path, method = 'GET', body) => { const r = await server.fetch(new Request(`https://x${path}`, { method, body: body && JSON.stringify(body) }), env), text = await r.text(); return { status: r.status, text, json: text[0] === '{' ? JSON.parse(text) : null }; };
  try {
    Date.now = () => clock;
    window.fetch = async (url, o) => { sent.push(url); return new Response(null, { status: code }); };
    const key = (await call('/chave')).json.key, room = '0123456789abcdef'.repeat(2), sub = (n) => ({ endpoint: `https://fcm.googleapis.com/fcm/send/${n}`, keys: { p256dh: key, auth: 'BTBZMqHH6r4Tts7J_aSIgg' } });
    eq([key.length, (await call('/chave')).json.key === key, (await call('/a/curto')).status, (await call('/foco/zz')).status], [87, true, 404, 404]);
    const put1 = (device, over = {}) => call(`/a/${room}`, 'PUT', { device, lang: 'pt', timer: true, habits: true, sub: sub(device), run: null, list: [], ...over });
    const list = [{ at: clock + 30000, tag: 'h', title: 'Ler', body: 'x' }, { at: clock - 5, tag: 'velho', title: 'v' }]; // os aparelhos da conta mandam a mesma
    const { bell } = (await put1('celular-1', { run: { at: clock + 60000, block: true, title: 'T', body: 'B' }, list })).json;
    await put1('notebook-1', { timer: false, list });
    const box = all.get(bell).st;
    eq([box.alarm - clock, box.m.get('list').length], [30000, 1]);
    eq((await call(`/foco/${bell}`)).text, 'Em foco por mais 1 min.');
    clock += 30000; await all.get(bell).it.alarm();
    eq([sent.length, box.alarm - clock], [2, 30000], 'hábito nos dois:');
    clock += 30000; await all.get(bell).it.alarm();
    eq([sent.length, sent[2].slice(-9), box.alarm], [3, 'celular-1', null], 'timer só em quem quer:');
    await all.get(bell).it.alarm(); eq(sent.length, 3, 'não repete:');
    eq([(await call(`/foco/${bell}`)).text, (await call(`/a/${room}`)).json.seen], ['livre', clock]);
    eq([(await call(`/chamar/${bell}`, 'POST', { name: 'Ana' })).status, (await call(`/chamar/${bell}`, 'POST', { name: 'Ana' })).status, sent.length], [200, 429, 5]);
    await put1('invasor-1', { sub: { ...sub('x'), endpoint: 'https://site-alheio.com/x' } }); eq(box.m.get('devices')['invasor-1'].sub, null, 'endereço que não é de aviso:');
    code = 410; eq((await call(`/a/${room}/teste`, 'POST', { device: 'celular-1', title: 'a', body: 'b' })).status, 502); eq(box.m.get('devices')['celular-1'].sub, null);
    for (const d of ['celular-1', 'notebook-1', 'invasor-1']) await call(`/a/${room}?device=${d}`, 'DELETE');
    eq(box.m.size, 0, 'nada fica para trás:');
  } finally { window.fetch = real; Date.now = now; }
});

test('idioma: toda frase do app tem tradução, e os hábitos do catálogo acompanham', async () => {
  const files = [...(await (await fetch('../index.html')).text()).matchAll(/modulepreload" href="([^"]+)"/g)].map((m) => m[1]).concat('js/core/cloud.js');
  const code = (await Promise.all(files.map(async (f) => (await fetch(`../${f}`)).text()))).join('\n'), used = new Set(), str = "'((?:[^'\\\\]|\\\\.)*)'";
  for (const rx of [`\\bt\\(\\s*${str}`, `\\btr\\(${str}`]) for (const m of code.matchAll(new RegExp(rx, 'g'))) used.add(m[1]);
  for (const rx of [`\\bt\\([^()']*\\?\\s*${str}\\s*:\\s*${str}`, `plural\\([^,]+,\\s*${str},\\s*${str}`]) for (const m of code.matchAll(new RegExp(rx, 'g'))) { used.add(m[1]); used.add(m[2]); }
  for (const x of [...Object.values(R.SCIENCES).flatMap((s) => [s.name, s.area]), ...Object.values(R.TIERS).map((s) => s.name), ...R.PHASES.map((s) => s.name), ...DYES.map((s) => s.name), ...Object.values(MONSTERS).flatMap((s) => [s.name, s.note]), ...Object.values(GROUPS), ...Object.values(GOALS).map((g) => g[0]), ...Object.values(HABIT_ICONS).map((i) => i[0])]) used.add(x);
  if (used.size < 300) throw new Error(`achei só ${used.size} frases`);
  eq([...used].filter((x) => en[x] === undefined), [], 'sem tradução:');
  const holes = (s) => [...s.matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join();
  eq(Object.entries(en).filter(([a, b]) => holes(a) !== holes(b)).map(([a]) => a), [], 'lacunas trocadas:');
  const mine = { ...emptyDocs(), habits: { a: { ...toHabit(CAT.agua, 'pt', '2026-01-01', 1), t: 1 }, b: { ...toHabit(CAT.ler, 'pt', '2026-01-01', 2), name: 'Ler gibi', t: 1 } } };
  eq(renamed(mine, 'en').map((c) => [c.key, c.value.name]), [['a', 'Drink water']]); eq(renamed(mine, 'pt'), []);
  await setLang('en', false); eq(t('Nível {0}', 3), 'Level 3'); eq(missing.size, 0);
  await setLang('pt', false); eq(t('Nível {0}', 3), 'Nível 3');
});

test('versão: o carimbo do sw.js confere com os arquivos (se falhar, rode tools/versao.py)', async () => {
  const sw = await (await fetch('../sw.js')).text(), { FILES, CARIMBO } = new Function(`${sw.slice(0, sw.indexOf('/** Guarda aos poucos'))}; return { FILES, CARIMBO };`)();
  const hex = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const sums = await Promise.all(FILES.map(async (f) => `${f} ${await hex(await (await fetch(`../${f}`, { cache: 'reload' })).arrayBuffer())}\n`));
  eq((await hex(new TextEncoder().encode(sums.join('')))).slice(0, 12), CARIMBO);
});

test('sem internet: tudo o que o app usa está na lista do sw.js e existe', async () => {
  const sw = await (await fetch('../sw.js')).text(), { FILES, REST } = new Function(`${sw.slice(0, sw.indexOf('/** Guarda aos poucos'))}; return { FILES, REST };`)();
  const preload = [...(await (await fetch('../index.html')).text()).matchAll(/modulepreload" href="([^"]+)"/g)].map((m) => m[1]);
  eq(preload.filter((f) => !FILES.includes(f)), [], 'fora do sw.js:');
  eq(FILES.filter((f) => f.endsWith('.js') && !/cloud|i18n\/en/.test(f) && !preload.includes(f)), [], 'fora do index.html:');
  const all = [...FILES, ...REST], bad = [];
  await Promise.all([...Array(12)].map(async (_, k) => { for (let i = k; i < all.length; i += 12) if (!(await fetch(`../${all[i]}`, { method: 'HEAD' })).ok) bad.push(all[i]); }));
  eq(bad, [], 'não existe:');
  const css = await (await fetch('../css/app.css')).text();
  eq([...css.matchAll(/url\(\.\.\/(art\/[^)]+)\)/g)].map((m) => m[1]).filter((f) => !all.includes(f)), [], 'arte do css fora do sw.js:');
});

const picture = (w, h) => new Promise((ok) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; for (let i = 0; i < 900; i++) { g.fillStyle = `hsl(${i * 47 % 360} 70% ${20 + i % 60}%)`; g.fillRect((i * 97) % w, (i * 61) % h, w / 9, h / 11); } c.toBlob(ok, 'image/png'); });
test('fotos: diminuem, cabem na nuvem e voltam iguais da cópia', async () => {
  const small = await shrink(await picture(3000, 4000)), img = await createImageBitmap(small);
  eq([small.type, Math.max(img.width, img.height) <= 1280, small.size <= 620000], ['image/jpeg', true, true]);
  await writePhoto('pteste', small);
  const back = await fromDataUrl(await toDataUrl(await readPhoto('pteste')));
  eq(back.size, small.size);
  await erasePhoto('pteste'); eq(await readPhoto('pteste'), undefined);
});

test('fotos: cada uma vai para a nuvem uma vez só, e a falha é tentada de novo', async () => {
  const sent = [], store = {}, fake = { get: (k, f) => store[k] ?? f, set: (k, v) => { store[k] = v; } };
  let broken = true;
  const app = { store: { space: 'u', cloud: true }, cloud: { auth: true, putPhoto: async (u, id) => { if (broken) throw new Error('rede'); sent.push(id); } } };
  await writePhoto('pa', new Blob(['1'])); await writePhoto('pb', new Blob(['2']));
  await syncPhotos(app, fake, ['pa', 'pb']); eq(sent, []);
  broken = false;
  await syncPhotos(app, fake, ['pa', 'pb']); await syncPhotos(app, fake, ['pa', 'pb']);
  eq(sent, ['pa', 'pb']);
  await erasePhoto('pa'); await erasePhoto('pb');
});

test('junção: a edição mais nova vence, em qualquer ordem', () => {
  const a = { habits: { h: { name: 'velho', t: 1 }, soA: { t: 5 } } };
  const b = { habits: { h: { name: 'novo', t: 2 }, soB: { t: 5 } }, parts: { p: { t: 1 } } };
  const ab = mergeDocs(a, b), ba = mergeDocs(b, a);
  eq(ab.habits.h.name, 'novo'); eq(ba.habits.h.name, 'novo');
  eq(Object.keys(ab.habits).sort(), ['h', 'soA', 'soB']);
  eq(isEmptyDiff(diffDocs(ab, ba)), true);
  const t1 = { d: { k: { v: 'x', t: 9 } } }, t2 = { d: { k: { v: 'y', t: 9 } } };
  eq(mergeDocs(t1, t2).d.k, mergeDocs(t2, t1).d.k, 'empate');
});

test('diferença contém só o que falta enviar', () => {
  const l = { habits: { a: { t: 2 }, b: { t: 1 } } }, r = { habits: { a: { t: 1 }, b: { t: 3 } } };
  eq(diffDocs(l, r), { habits: { a: { t: 2 } } });
});

// Nuvem de mentira com o mesmo contrato da de verdade (js/core/cloud.js).
class FakeCloud {
  data = {}; subs = new Set(); online = true;
  listen(uid, cb) {
    const sub = { cb }; this.subs.add(sub);
    setTimeout(() => this.online ? cb.docs(structuredClone(this.data), true) : cb.docs({}, false), 5);
    return () => this.subs.delete(sub);
  }
  async push(uid, diff) {
    if (!this.online) throw new Error('offline');
    await sleep(5);
    for (const [id, doc] of Object.entries(diff)) this.data[id] = { ...this.data[id], ...structuredClone(doc) };
    for (const s of this.subs) s.cb.docs(structuredClone(this.data), true);
  }
}
const device = (cloud) => { const s = new Store(); s.save = () => {}; s.space = 'u'; s.docs = emptyDocs(); if (cloud) s.attach(cloud); return s; };
const setH = (s, key, value) => s.apply([{ doc: 'habits', key, value }]);

test('dois aparelhos convergem, com edições dos dois lados', async () => {
  const cloud = new FakeCloud();
  const pc = device(cloud), cel = device(cloud);
  await sleep(30);
  setH(pc, 'a', { name: 'água' }); setH(cel, 'b', { name: 'ler' });
  await sleep(900);
  eq(Object.keys(pc.docs.habits).sort(), ['a', 'b']); eq(Object.keys(cel.docs.habits).sort(), ['a', 'b']);
  setH(cel, 'a', { name: 'água 2L' });
  await sleep(900);
  eq(pc.docs.habits.a.name, 'água 2L'); eq(pc.status, 'synced'); eq(cel.pending, false);
  pc.detach(); cel.detach();
});

test('mudança feita sem internet chega depois, sem apagar a nuvem', async () => {
  const cloud = new FakeCloud();
  cloud.data = { habits: { x: { name: 'da nuvem', t: 5 } } };
  cloud.online = false;
  const s = device(cloud);
  setH(s, 'y', { name: 'offline' });
  await sleep(50);
  eq(cloud.data.habits.y, undefined); eq(s.status, 'offline');
  cloud.online = true; s.attach(cloud);
  await sleep(100);
  eq(cloud.data.habits.y.name, 'offline'); eq(s.docs.habits.x.name, 'da nuvem');
  s.detach();
});

test('dados ficam separados por conta neste aparelho', () => {
  const s = new Store();
  s.open('teste-1'); setH(s, 'a', { name: 'um' });
  s.open('teste-2'); eq(Object.keys(s.docs.habits), []);
  s.open('teste-1'); eq(s.docs.habits.a.name, 'um');
  local.del('data:teste-1'); local.del('data:teste-2');
});

test('giro: de frente não muda nada, de lado some um braço, de costas os lados trocam', () => {
  eq(spinView(0), null);
  eq([1, 6, 12, 18, 23].map((f) => spinView(f).far), ['none', 'R', 'none', 'L', 'none']);
  eq([6, 12, 18].map((f) => Number(spinView(f).style.match(/--c:([-.\d]+)/)[1])), [0, -1, 0]);
  for (let f = 1; f < 24; f++) { const [col, row] = [...spinView(f).style.matchAll(/(?:col|row):(\d+)/g)].map((m) => +m[1]); eq(row * 6 + col, f); }
});

test('categorias: a sessão guarda a sua, e as antigas valem pelo hábito a que estavam ligadas', () => {
  const docs = { ...emptyDocs(), habits: { ler: habit({ cat: 'ler' }), meu: habit({ icon: 'haltere' }), agua: habit({ cat: 'agua', icon: 'lotus' }) },
    'focus_2026-12': { a: { min: 25, day: '2026-12-31', cat: 'estudo', habit: 'ler' }, b: { min: 10, day: '2026-12-30', habit: 'ler' }, c: { min: 20, day: '2026-12-02', habit: 'meu' }, d: { min: 5, day: '2026-12-31', habit: 'agua' }, e: { min: 7, day: '2026-12-31', cat: 'inventada' }, f: { min: 0, day: '2026-12-31', cat: 'estudo' } },
    'focus_2026-01': { g: { min: 60, day: '2026-01-15', cat: 'estudo' } }, 'focus_2025-12': { h: { min: 90, day: '2025-12-31', cat: 'estudo' } } };
  eq(sessions(docs).map((s) => s.kind), ['estudo', 'leitura', 'movimento', 'livre', 'livre', 'estudo', 'estudo']);
  const week = focusChart(docs, '2026-12-31', 'week'), month = focusChart(docs, '2026-12-31', 'month', 'movimento'), year = focusChart(docs, '2026-12-31', 'year', 'estudo');
  eq([week.cols.length, week.total, week.cols.at(-1).min, week.cols.at(-2).min], [7, 47, 37, 10]);
  eq(week.kinds, [{ id: 'estudo', min: 25 }, { id: 'livre', min: 12 }, { id: 'leitura', min: 10 }]);
  eq([month.cols.length, month.cols[0].key, month.total], [30, '2026-12-02', 20]);
  eq([year.cols[0].key, year.cols.at(-1).key, year.cols[0].min, year.total, year.ever], ['2026-01', '2026-12', 60, 85, 175]);
  eq([kindOf('toString'), kindOf(undefined), kindOfHabit(null), kindOfHabit(CAT.meditar && { cat: 'meditar' })], ['livre', 'livre', null, 'meditacao']);
  for (const k of Object.values(KINDS)) if (!HABIT_ICONS[k.icon] && k.icon !== 'tubo') throw new Error(`ícone ${k.icon}`);
});

test('categorias: o tempo de cada uma fica guardado, e a sessão não se liga mais a um hábito', () => {
  const docs = { ...emptyDocs(), habits: { ler: habit({ cat: 'ler' }) } }, app = { render() {}, store: { space: 'prova', docs } }, before = local.get('focusPrefs', null), now = () => { const { kind, min } = local.get('focusPrefs'); return [kind, min]; };
  try {
    local.set('focusPrefs', { min: 45, target: 'h:ler' }); // escolha antiga, de quando havia o campo "Focar em"
    focusActions['focus-kind'](app, { kind: 'meditacao' }); eq(now(), ['meditacao', 10]);
    focusActions['focus-min'](app, { min: 20 }); focusActions['focus-kind'](app, { kind: 'estudo' }); eq(now(), ['estudo', 25]);
    focusActions['focus-kind'](app, { kind: 'meditacao' }); eq(now(), ['meditacao', 20]);
    focusActions['focus-start'](app); const s = local.get('focus:prova'); eq([s.cat, s.min, s.habit, s.task], ['meditacao', 20, undefined, undefined]);
  } finally { if (before) local.set('focusPrefs', before); else local.del('focusPrefs'); local.del('focus:prova'); }
});

test('poses: lótus, leitura e pesos têm imagem para todos os corpos', async () => {
  for (const pose of ['lotus', 'read', 'lift']) {
    const urls = Object.keys(MONSTERS).flatMap((m) => [...monsterHtml(starterLook(m), { pose, closed: pose === 'lotus' }).matchAll(/src="(art[^"]+)"/g)].map((x) => x[1]).concat(pose === 'lift' ? [] : [`art/${m}-arm-${pose}-m.webp`, `art/${m}-${pose === 'read' ? 'head-read' : 'leg-lotus'}-m.webp`]));
    const bad = (await Promise.all([...new Set(urls)].map(async (u) => ((await fetch(`../${u}`, { method: 'HEAD' })).ok ? '' : u)))).filter(Boolean);
    eq(bad, [], pose);
  }
  eq((monsterHtml(starterLook(BASE), { pose: 'lotus' }).match(/class="piece/g) || []).length, 7); // o pé esquerdo aparece de novo por cima
});

test('giro: cada peça tem sua folha, e de frente ela não é baixada', () => {
  const look = starterLook('lata');
  eq(spinUrls(look), ['head', 'torso', 'arm', 'arm', 'leg', 'leg'].map((k, i) => `art/lata-${k}-spin${i === 2 || i === 4 ? '-l' : ''}.webp`).concat('art/lata-torso-far.webp'));
  eq([lookUrls(look).some((u) => u.includes('spin')), lookUrls(look, { spin: true }).filter((u) => u.includes('spin')).length], [false, 6]);
  eq([/spin/.test(monsterHtml(look)), /spin/.test(monsterHtml(look, { spin: true }))], [false, true]);
});

const pixels = async (url) => { const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return { w: c.width, h: c.height, at: (px, py) => [...x.getImageData(px, py, 1, 1).data], x }; };
const flat = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return c.toDataURL(); };
test('tinta: pinta só onde a máscara manda, nunca fora da peça, e espelha o lado esquerdo', async () => {
  const src = flat(40, 40, (x) => { x.fillStyle = '#808080'; x.fillRect(10, 0, 20, 40); }), mask = flat(10, 10, (x) => x.fillRect(0, 0, 5, 10));
  for (const [flip, side] of [['', 0], ['x', 1]]) {
    const job = { src, mask, color: `#ff000${side}`.slice(0, 6) + side, mode: 'color', flip };
    eq(tinted(job), null, 'enquanto pinta não há bloco de cor:');
    let url;
    for (let i = 0; i < 100 && !(url = tinted(job)); i++) await sleep(20);
    const p = await pixels(url), red = ([r, g]) => r > g + 40;
    eq([p.w, p.h, p.at(4, 20)[3], p.at(36, 20)[3]], [40, 40, 0, 0], 'fora da peça continua transparente:');
    eq([red(p.at(13, 20)), red(p.at(27, 20))], side ? [false, true] : [true, false]);
  }
});
test('tinta: máscara que não chega avisa quem espera e não trava nada', async () => {
  const look = starterLook('nao-existe');
  look.head.dye = '#74753a';
  eq(await inkReady(look).then(() => 'ok', () => 'falhou'), 'falhou'); eq(isInked(look), false);
  eq(tinted({ src: 'art/nao-existe-head-turn.webp', mask: 'art/nao-existe-head-turn-m.webp', color: '#74753a', mode: 'color', flip: '' }), null);
});

test('entrada: o monstro espera as peças e aparece sozinho, mesmo se uma imagem falhar', async () => {
  const clock = setTimeout; // sem a garantia por tempo: o aviso de carregamento tem de bastar
  for (const broken of [false, true]) {
    const m = document.createElement('div');
    m.className = 'monster';
    m.innerHTML = monsterHtml(starterLook('gosma')).replace(/src="(art\/[^"]+)"/g, (_, u) => `src="../${broken && u.includes('torso') ? 'art/nao-existe.webp' : u}?${Math.random()}"`);
    document.body.append(m);
    window.setTimeout = () => 0;
    settle();
    const hidden = m.hasAttribute('data-wait');
    for (let i = 0; i < 60 && m.hasAttribute('data-wait'); i++) await new Promise((r) => clock(r, 50));
    window.setTimeout = clock;
    eq(hidden, true, 'começa escondido:');
    eq(m.hasAttribute('data-wait'), false, 'aparece:');
    m.remove();
  }
});

let bad = 0;
const out = document.getElementById('out');
for (const [name, fn] of tests) {
  const li = document.createElement('li');
  try { await fn(); li.className = 'ok'; li.textContent = `✓ ${name}`; }
  catch (e) { bad++; li.className = 'no'; li.textContent = `✗ ${name}\n${e.stack}`; }
  out.append(li);
}
document.getElementById('sum').textContent = `${tests.length - bad} de ${tests.length} passaram`;
