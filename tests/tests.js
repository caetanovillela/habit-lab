import { emptyDocs, mergeDocs, diffDocs, isEmptyDiff } from '../js/core/state.js';
import * as R from '../js/core/rules.js';
import { Store, local } from '../js/core/store.js';
import { spinView, spinUrls, starterLook, monsterHtml } from '../js/art/monster.js';
import { settle } from '../js/art/entrance.js';
import { CATALOG, CAT, GOALS, GROUPS, suggest, toHabit, renamed } from '../js/core/catalog.js';
import { setLang, t, missing } from '../js/core/i18n.js';
import { HABIT_ICONS } from '../js/art/icons.js';
import { shrink, writePhoto, readPhoto, erasePhoto, toDataUrl, fromDataUrl, syncPhotos } from '../js/core/photos.js';
import en from '../js/i18n/en.js';

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const eq = (a, b, msg = '') => {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(`${msg} esperado ${y}, veio ${x}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  eq(res.reward, { bio: 10 }); eq(res.perfect, false);
  [d, res] = mark(d, 'b', '2026-01-05');
  eq(res.perfect, true);
  eq(R.wallet(d).balance, { bio: 15, mec: 15, alq: 5 });
  [d] = mark(d, 'b', '2026-01-05', 0);
  eq(R.wallet(d).balance, { bio: 10, mec: 0, alq: 0 });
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

test('peças: preço, nível e saldo', () => {
  const part = { id: 'p1', sci: 'bio', tier: 1 }, rare = { id: 'p3', sci: 'bio', tier: 3 };
  const d = { ...emptyDocs(), 'log_2026-01': { x: { done: true, r: { bio: 50 }, t: 1 } } };
  eq(R.partStatus(d, part).state, 'ready');
  eq(R.partStatus(d, rare).state, 'level');
  const bought = put(d, [{ doc: 'parts', key: 'p1', value: { cost: 40, sci: 'bio' } }]);
  eq(R.partStatus(bought, part).state, 'owned');
  eq(R.wallet(bought).balance.bio, 10); eq(R.wallet(bought).xp, 50, 'gastar não tira XP');
  eq(R.experiment(d, [part, rare], 'bio'), { pool: [part], cost: 30 });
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
  eq(R.wallet(d).balance.mec, 15); eq(R.wallet(d).tasks, 7);
  d = put(d, R.toggleTask(d, 'a', day).changes);
  eq(R.wallet(d).balance.mec, 12, 'desmarcar devolve');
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

test('idioma: toda frase do app tem tradução, e os hábitos do catálogo acompanham', async () => {
  const files = [...(await (await fetch('../index.html')).text()).matchAll(/modulepreload" href="([^"]+)"/g)].map((m) => m[1]).concat('js/core/cloud.js');
  const code = (await Promise.all(files.map(async (f) => (await fetch(`../${f}`)).text()))).join('\n'), used = new Set(), str = "'((?:[^'\\\\]|\\\\.)*)'";
  for (const rx of [`\\bt\\(\\s*${str}`, `\\btr\\(${str}`]) for (const m of code.matchAll(new RegExp(rx, 'g'))) used.add(m[1]);
  for (const rx of [`\\bt\\([^()']*\\?\\s*${str}\\s*:\\s*${str}`, `plural\\([^,]+,\\s*${str},\\s*${str}`]) for (const m of code.matchAll(new RegExp(rx, 'g'))) { used.add(m[1]); used.add(m[2]); }
  for (const x of [...Object.values(R.SCIENCES).flatMap((s) => [s.name, s.essence, s.area]), ...Object.values(R.TIERS).map((s) => s.name), ...R.PHASES.map((s) => s.name), ...Object.values(GROUPS), ...Object.values(GOALS).map((g) => g[0]), ...Object.values(HABIT_ICONS).map((i) => i[0])]) used.add(x);
  if (used.size < 300) throw new Error(`achei só ${used.size} frases`);
  eq([...used].filter((x) => en[x] === undefined), [], 'sem tradução:');
  const holes = (s) => [...s.matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join();
  eq(Object.entries(en).filter(([a, b]) => holes(a) !== holes(b)).map(([a]) => a), [], 'lacunas trocadas:');
  const mine = { ...emptyDocs(), habits: { a: { ...toHabit(CAT.agua, 'pt', '2026-01-01', 1), t: 1 }, b: { ...toHabit(CAT.ler, 'pt', '2026-01-01', 2), name: 'Ler gibi', t: 1 } } };
  eq(renamed(mine, 'en').map((c) => [c.key, c.value.name]), [['a', 'Drink water']]); eq(renamed(mine, 'pt'), []);
  await setLang('en', false); eq(t('Nível {0}', 3), 'Level 3'); eq(missing.size, 0);
  await setLang('pt', false); eq(t('Nível {0}', 3), 'Nível 3');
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
  for (let f = 1; f < 24; f++) { // a tinta do lado esquerdo usa a vista espelhada
    const [col, row, mcol, mrow] = [...spinView(f).style.matchAll(/(?:col|row):(\d+)/g)].map((m) => +m[1]);
    eq([row * 6 + col, mrow * 6 + mcol], [f, 24 - f]);
  }
});

test('giro: cada peça tem sua folha, e a máscara só entra quando há tinta', () => {
  const look = starterLook('lata');
  eq(spinUrls(look), ['head', 'torso', 'arm', 'arm', 'leg', 'leg'].map((k, i) => `art/lata-${k}-spin${i === 2 || i === 4 ? '-l' : ''}.webp`).concat('art/lata-torso-far.webp'));
  look.armL = { v: 'volt-arm', dye: '#74753a' };
  eq(spinUrls(look).filter((u) => u.includes('volt')), ['art/volt-arm-spin-l.webp', 'art/volt-arm-spin-m.webp']);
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
