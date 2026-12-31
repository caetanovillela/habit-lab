// Regras do jogo: datas, sequências, recompensas, níveis e preços. Só funções puras.

export const SCIENCES = {
  bio: { name: 'Biologia', essence: 'Plasma', area: 'Corpo e saúde' },
  mec: { name: 'Mecânica', essence: 'Óleo', area: 'Trabalho e estudo' },
  alq: { name: 'Alquimia', essence: 'Éter', area: 'Mente e criação' },
};
export const SCI = Object.keys(SCIENCES);

export const TIERS = {
  1: { cost: 40, level: 1, name: 'Comum' },
  2: { cost: 70, level: 2, name: 'Incomum' },
  3: { cost: 110, level: 4, name: 'Raro' },
  4: { cost: 160, level: 7, name: 'Lendário' },
};

// ---------- datas ----------
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };
export const monthOf = (k) => k.slice(0, 7);
export const logDoc = (day) => `log_${monthOf(day)}`;
export const focusDoc = (day) => `focus_${monthOf(day)}`;
export const logKey = (day, habitId) => `${day}_${habitId}`;

// ---------- hábitos ----------
export const habitList = (docs, { archived = false } = {}) =>
  Object.entries(docs.habits || {})
    .filter(([, h]) => !h.del && (archived || !h.archived))
    .map(([id, h]) => ({ id, ...h }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.id < b.id ? -1 : 1));

export const isScheduled = (habit, day) => day >= habit.created && habit.days.includes(parseDay(day).getDay());

export const logEntry = (docs, day, habitId) => docs[logDoc(day)]?.[logKey(day, habitId)];
export const isDone = (docs, day, habitId) => !!logEntry(docs, day, habitId)?.done;

/** Dias previstos seguidos até `day`. O próprio `day` ainda em aberto não quebra a sequência. */
export function streak(docs, habit, day) {
  let count = 0;
  for (let k = day; k >= habit.created; k = addDays(k, -1)) {
    if (!isScheduled(habit, k)) continue;
    if (isDone(docs, k, habit.id)) count++;
    else if (k !== day) break;
  }
  return count;
}

export function bestStreak(docs, habit, today) {
  let best = 0, run = 0;
  for (let k = habit.created; k <= today; k = addDays(k, 1)) {
    if (!isScheduled(habit, k)) continue;
    if (isDone(docs, k, habit.id)) best = Math.max(best, ++run);
    else if (k !== today) run = 0;
  }
  return best;
}

export function dayProgress(docs, day) {
  const due = habitList(docs).filter((h) => isScheduled(h, day));
  const done = due.filter((h) => isDone(docs, day, h.id)).length;
  // Copos de água, páginas etc.: metade da meta já carrega metade do hábito.
  const charge = due.reduce((s, h) => s + (isDone(docs, day, h.id) ? 1 : Math.min(1, (logEntry(docs, day, h.id)?.n || 0) / h.target)), 0);
  return { due: due.length, done, ratio: due.length ? charge / due.length : 0, perfect: due.length > 0 && done === due.length };
}

// ---------- recompensas ----------
export const HABIT_BASE = 10;
export const STREAK_BONUS_MAX = 10;
export const PERFECT_BONUS = 5;
export const habitReward = (streakNow) => HABIT_BASE + Math.min(Math.max(streakNow - 1, 0), STREAK_BONUS_MAX);

/** Fases da câmara de foco: quanto mais longo o foco, mais essência cada minuto rende. */
export const PHASES = [
  { id: 1, upTo: 25, bonus: 0, name: 'Pomodoro' },
  { id: 2, upTo: 60, bonus: 0.2, name: 'Incubadora' },
  { id: 3, upTo: 90, bonus: 0.4, name: 'Alta tensão' },
  { id: 4, upTo: Infinity, bonus: 0.7, name: 'Eclipse' },
];
export const phaseOf = (minutes) => PHASES.find((p) => minutes <= p.upTo);
export const focusReward = (minutes) => Math.floor(minutes * 0.4 * (1 + phaseOf(minutes).bonus) + 1e-9);

// ---------- tarefas do dia ----------
export const TASK_REWARD = 3, TASK_LIMIT = 5; // só as 5 primeiras de cada dia rendem, para a lista não virar atalho
const taskList = (docs) => Object.entries(docs.tasks || {}).filter(([, x]) => !x.del).map(([id, x]) => ({ id, ...x }));
const byOrder = (a, b) => !!a.done - !!b.done || (a.order ?? 0) - (b.order ?? 0) || (a.id < b.id ? -1 : 1);
/** Tarefas que aparecem em `day`: as marcadas para ele, as feitas nele e, no dia de hoje, as que ficaram para trás. */
export const tasksOf = (docs, day, today) => taskList(docs).filter((x) => (x.done ? x.done === day : x.day === day || (day === today && x.day < today))).sort(byOrder);
export const tasksAhead = (docs, today) => taskList(docs).filter((x) => !x.done && x.day > today).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : byOrder(a, b)));
/** Marca ou desmarca. `done` guarda o dia em que foi feita. */
export function toggleTask(docs, id, day) {
  const { t, ...task } = docs.tasks[id], done = task.done ? '' : day;
  const paid = done ? taskList(docs).filter((x) => x.id !== id && x.done === day && x.r?.mec).length : 0;
  const r = done && paid < TASK_LIMIT ? { mec: TASK_REWARD } : {};
  return { changes: [{ doc: 'tasks', key: id, value: { ...task, done, r } }], reward: r, done: !!done };
}

// ---------- registros do hábito ----------
export const notesDoc = (day) => `notes_${monthOf(day)}`;
export const notesOf = (docs, habitId) => Object.entries(docs).filter(([id]) => id.startsWith('notes_')).flatMap(([doc, list]) => Object.entries(list).filter(([, n]) => !n.del && (!habitId || n.habit === habitId)).map(([id, n]) => ({ id, doc, ...n })))
  .sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : b.at - a.at));

const PERFECT = 'perfect';
export const isPerfectKey = (key) => key.endsWith(`_${PERFECT}`);

/**
 * Marca `n` execuções de um hábito num dia. Devolve as alterações
 * [{ doc, key, value }] e a recompensa ganha (ou devolvida, se negativa).
 */
export function setProgress(docs, habit, day, n) {
  n = Math.max(0, Math.min(habit.target, n));
  const doc = logDoc(day), key = logKey(day, habit.id);
  const before = docs[doc]?.[key];
  const done = n >= habit.target;
  const next = { ...docs, [doc]: { ...docs[doc], [key]: { n, done, t: 0 } } };
  const r = done ? { [habit.sci]: before?.done ? before.r?.[habit.sci] ?? HABIT_BASE : habitReward(streak(next, habit, day)) } : {};
  next[doc][key] = { n, done, r, t: 0 };

  const changes = [{ doc, key, value: { n, done, r } }];
  const perfectKey = logKey(day, PERFECT);
  const wasPerfect = !!docs[doc]?.[perfectKey]?.done;
  const perfect = dayProgress(next, day).perfect;
  if (perfect !== wasPerfect) {
    const bonus = perfect ? Object.fromEntries(SCI.map((s) => [s, PERFECT_BONUS])) : {};
    changes.push({ doc, key: perfectKey, value: { done: perfect, r: bonus } });
  }
  return { changes, reward: r, finished: done && !before?.done, perfect: perfect && !wasPerfect };
}

// ---------- saldo e nível ----------
export function wallet(docs) {
  const earned = { bio: 0, mec: 0, alq: 0 }, spent = { bio: 0, mec: 0, alq: 0 };
  let minutes = 0, sessions = 0, completions = 0, tasks = 0;
  for (const [id, doc] of Object.entries(docs)) {
    const focus = id.startsWith('focus_');
    if (!focus && !id.startsWith('log_') && id !== 'tasks') continue;
    for (const [key, e] of Object.entries(doc)) {
      for (const s of SCI) earned[s] += e.r?.[s] || 0;
      if (focus) { minutes += e.min; sessions++; }
      else if (id === 'tasks') tasks += e.done ? 1 : 0;
      else if (e.done && !isPerfectKey(key)) completions++;
    }
  }
  for (const p of Object.values(docs.parts || {})) if (p.cost) spent[p.sci] += p.cost;
  const balance = Object.fromEntries(SCI.map((s) => [s, Math.max(0, earned[s] - spent[s])]));
  const xp = SCI.reduce((n, s) => n + earned[s], 0);
  return { earned, spent, balance, xp, minutes, sessions, completions, tasks, ...levelOf(xp) };
}

/** XP total para chegar ao nível: 0, 60, 160, 300, 480, 700, 960… */
export const xpFor = (level) => 60 * (level - 1) + 20 * (level - 1) * (level - 2);
export function levelOf(xp) {
  let level = 1;
  while (xp >= xpFor(level + 1)) level++;
  const from = xpFor(level), to = xpFor(level + 1);
  return { level, levelXp: xp - from, levelSize: to - from };
}

// ---------- fabricação ----------
export const owns = (docs, partId) => !!docs.parts?.[partId];

export function partStatus(docs, part, w = wallet(docs)) {
  if (owns(docs, part.id)) return { state: 'owned' };
  const tier = TIERS[part.tier];
  if (w.level < tier.level) return { state: 'level', need: tier.level, cost: tier.cost };
  if (w.balance[part.sci] < tier.cost) return { state: 'poor', missing: tier.cost - w.balance[part.sci], cost: tier.cost };
  return { state: 'ready', cost: tier.cost };
}

/** Experimento: sorteia uma peça nova da ciência por 3/4 do preço médio das que ainda faltam. */
export function experiment(docs, catalog, sci, w = wallet(docs)) {
  const pool = catalog.filter((p) => p.sci === sci && !owns(docs, p.id) && TIERS[p.tier].level <= w.level);
  if (!pool.length) return { pool, cost: 0 };
  const avg = pool.reduce((s, p) => s + TIERS[p.tier].cost, 0) / pool.length;
  return { pool, cost: Math.round((avg * 0.75) / 5) * 5 };
}
