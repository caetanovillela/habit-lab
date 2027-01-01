// Regras do jogo: datas, sequências, recompensas, níveis e preços. Só funções puras.

/** As áreas da vida. São também as famílias dos monstros. A moeda é uma só. */
export const SCIENCES = {
  bio: { name: 'Biologia', area: 'Corpo e saúde' },
  mec: { name: 'Mecânica', area: 'Trabalho e estudo' },
  alq: { name: 'Alquimia', area: 'Mente e criação' },
};
export const SCI = Object.keys(SCIENCES);

/** Preço de cada peça, por raridade. O corpo do começo (0) é de todos. */
export const TIERS = {
  0: { cost: 0, name: 'Do começo' },
  1: { cost: 60, name: 'Comum' },
  2: { cost: 100, name: 'Incomum' },
  3: { cost: 160, name: 'Raro' },
  4: { cost: 240, name: 'Lendário' },
  5: { cost: 600, name: 'Único' },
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

/** Hábito de "tantas vezes por semana", em qualquer dia: `week` guarda quantas, e `days` são todos. A semana vai de domingo a sábado. */
export const isWeekly = (habit) => habit.week > 0;
export const weekStart = (day) => addDays(day, -parseDay(day).getDay());
/** A meta de uma semana. Na primeira, só contam os dias que ainda existiam quando o hábito nasceu. */
export const weekGoal = (habit, day) => Math.min(habit.week, weekStart(day) === weekStart(habit.created) ? 7 - parseDay(habit.created).getDay() : 7);

/** O horário do lembrete, 'HH:MM', ou vazio. */
export const timeOf = (habit) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(habit.time || '') ? habit.time : '');

export const isScheduled = (habit, day) => day >= habit.created && (isWeekly(habit) || habit.days.includes(parseDay(day).getDay()));

export const logEntry = (docs, day, habitId) => docs[logDoc(day)]?.[logKey(day, habitId)];
export const isDone = (docs, day, habitId) => !!logEntry(docs, day, habitId)?.done;

/** Quantos dias da semana de `day` já foram cumpridos, até `day`. */
export function weekCount(docs, habit, day) {
  let n = 0;
  for (let k = weekStart(day); k <= day; k = addDays(k, 1)) if (isDone(docs, k, habit.id)) n++;
  return n;
}

/** O hábito conta na energia deste dia? Os semanais só contam quando feitos, ou quando não sobra folga na semana. */
export function isDue(docs, habit, day) {
  if (!isScheduled(habit, day)) return false;
  if (!isWeekly(habit) || isDone(docs, day, habit.id)) return true;
  return weekGoal(habit, day) - weekCount(docs, habit, day) >= 7 - parseDay(day).getDay();
}

/** Todas as semanas do hábito até `day`, da mais nova para a mais velha: cumpriu a meta? */
const weeksMet = (docs, habit, day) => {
  const out = [], first = weekStart(habit.created);
  for (let k = day; k >= first; k = addDays(weekStart(k), -1)) out.push(weekCount(docs, habit, k) >= weekGoal(habit, k));
  return out;
};

/** Dias previstos seguidos até `day` (nos semanais, semanas seguidas). O período ainda em aberto não quebra a sequência. */
export function streak(docs, habit, day) {
  if (isWeekly(habit)) { const [now, ...past] = weeksMet(docs, habit, day), gap = past.indexOf(false); return (now ? 1 : 0) + (gap < 0 ? past.length : gap); }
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
  if (isWeekly(habit)) { for (const ok of weeksMet(docs, habit, today)) best = Math.max(best, run = ok ? run + 1 : 0); return best; }
  for (let k = habit.created; k <= today; k = addDays(k, 1)) {
    if (!isScheduled(habit, k)) continue;
    if (isDone(docs, k, habit.id)) best = Math.max(best, ++run);
    else if (k !== today) run = 0;
  }
  return best;
}

/** Parte cumprida nos últimos 30 dias, de 0 a 1, ou null se ainda não dá para dizer. */
export function rate30(docs, habit, today) {
  let due = 0, done = 0, days = 0;
  for (let i = 0; i < 30; i++) {
    const k = addDays(today, -i);
    if (!isScheduled(habit, k)) continue;
    const ok = isDone(docs, k, habit.id);
    if (ok || k !== today) { due++; days++; }
    if (ok) done++;
  }
  if (isWeekly(habit)) due = Math.max(1, Math.round((days * habit.week) / 7));
  return days ? Math.min(1, done / due) : null;
}

export function dayProgress(docs, day) {
  const due = habitList(docs).filter((h) => isDue(docs, h, day));
  const done = due.filter((h) => isDone(docs, day, h.id)).length;
  // Copos de água, páginas etc.: metade da meta já carrega metade do hábito.
  const charge = due.reduce((s, h) => s + (isDone(docs, day, h.id) ? 1 : Math.min(1, (logEntry(docs, day, h.id)?.n || 0) / h.target)), 0);
  return { due: due.length, done, ratio: due.length ? charge / due.length : 0, perfect: due.length > 0 && done === due.length };
}

// ---------- recompensas ----------
export const HABIT_BASE = 10;
export const STREAK_BONUS_MAX = 10;
export const PERFECT_BONUS = 15;
export const WEEK_BONUS = 10; // ao bater a meta da semana
/** Moedas de uma entrada. As antigas vinham separadas por ciência; hoje tudo soma na mesma moeda. */
export const coinsOf = (r) => Object.values(r || {}).reduce((n, x) => n + x, 0);
export const habitReward = (streakNow) => HABIT_BASE + Math.min(Math.max(streakNow - 1, 0), STREAK_BONUS_MAX);

/** Fases da câmara de foco: quanto mais longo o foco, mais moedas cada minuto rende. */
export const PHASES = [
  { id: 1, upTo: 25, bonus: 0, name: 'Pomodoro' },
  { id: 2, upTo: 59, bonus: 0.2, name: 'Colmeia' },
  { id: 3, upTo: 89, bonus: 0.4, name: 'Relojoaria' },
  { id: 4, upTo: Infinity, bonus: 0.7, name: 'Destilaria' },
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
  const paid = done ? taskList(docs).filter((x) => x.id !== id && x.done === day && coinsOf(x.r)).length : 0;
  const r = done && paid < TASK_LIMIT ? { c: TASK_REWARD } : {};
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
  // O bônus da semana sai uma vez só: a marca `g` fica no dia em que a meta foi batida.
  const goal = done && !before?.done && isWeekly(habit) && weekCount(next, habit, addDays(weekStart(day), 6)) >= weekGoal(habit, day)
    && ![0, 1, 2, 3, 4, 5, 6].some((i) => logEntry(docs, addDays(weekStart(day), i), habit.id)?.g);
  const g = goal || (done && before?.g) ? { g: 1 } : {};
  const r = !done ? {} : before?.done ? before.r || {} : { c: habitReward(streak(next, habit, day)) + (goal ? WEEK_BONUS : 0) };
  next[doc][key] = { n, done, r, ...g, t: 0 };

  const changes = [{ doc, key, value: { n, done, r, ...g } }];
  const perfectKey = logKey(day, PERFECT);
  const wasPerfect = !!docs[doc]?.[perfectKey]?.done;
  const perfect = dayProgress(next, day).perfect;
  if (perfect !== wasPerfect) {
    const bonus = perfect ? { c: PERFECT_BONUS } : {};
    changes.push({ doc, key: perfectKey, value: { done: perfect, r: bonus } });
  }
  return { changes, reward: r, finished: done && !before?.done, perfect: perfect && !wasPerfect, week: !!goal };
}

// ---------- saldo e nível ----------
export function wallet(docs) {
  let earned = 0, spent = 0;
  let minutes = 0, sessions = 0, completions = 0, tasks = 0;
  for (const [id, doc] of Object.entries(docs)) {
    const focus = id.startsWith('focus_');
    if (!focus && !id.startsWith('log_') && id !== 'tasks') continue;
    for (const [key, e] of Object.entries(doc)) {
      earned += coinsOf(e.r);
      if (focus) { minutes += e.min; sessions++; }
      else if (id === 'tasks') tasks += e.done ? 1 : 0;
      else if (e.done && !isPerfectKey(key)) completions++;
    }
  }
  for (const p of Object.values(docs.parts || {})) spent += p.cost || 0;
  // A experiência é tudo o que já se ganhou: gastar na loja não baixa o nível.
  return { earned, spent, balance: Math.max(0, earned - spent), xp: earned, minutes, sessions, completions, tasks, ...levelOf(earned) };
}

/** XP total para chegar ao nível: 0, 60, 160, 300, 480, 700, 960… */
export const xpFor = (level) => 60 * (level - 1) + 20 * (level - 1) * (level - 2);
export function levelOf(xp) {
  let level = 1;
  while (xp >= xpFor(level + 1)) level++;
  const from = xpFor(level), to = xpFor(level + 1);
  return { level, levelXp: xp - from, levelSize: to - from };
}

// ---------- loja ----------
/** Quem tem o passe (código de acesso, na tela Conta) já começa com todas as peças. */
export const hasPass = (docs) => !!docs.profile?.pass?.v;
export const owns = (docs, part) => part.tier === 0 || !!docs.parts?.[part.id] || hasPass(docs);

const by5 = (n) => Math.round(n / 5) * 5;
export const DEAL = 0.2, SET_OFF = 0.1, BOX_PRICE = 0.75;
/** A oferta do dia: a mesma em todos os aparelhos, porque sai da data. `ids` são os conjuntos que podem entrar. */
export function dealOf(day, ids) {
  const n = Math.round(parseDay(day).getTime() / 864e5), step = 7; // 7 em 7 percorre a lista toda sem repetir vizinhos
  return ids.length ? ids[(n * (ids.length % step ? step : 1)) % ids.length] : null;
}
export const partPrice = (part, deal = null) => by5(TIERS[part.tier].cost * (part.monster === deal ? 1 - DEAL : 1));

export function partStatus(docs, part, deal = null, w = wallet(docs)) {
  if (owns(docs, part)) return { state: 'owned' };
  const cost = partPrice(part, deal);
  return w.balance < cost ? { state: 'poor', missing: cost - w.balance, cost } : { state: 'ready', cost };
}

/** Situação de um conjunto: o que falta, o preço de levar tudo de uma vez e quanto cada peça pesa nele. */
export function setStatus(docs, parts, deal = null, w = wallet(docs)) {
  const missing = parts.filter((p) => !owns(docs, p)), have = parts.length - missing.length;
  if (!missing.length) return { state: 'owned', missing, have };
  const full = missing.reduce((n, p) => n + TIERS[p.tier].cost, 0), apart = missing.reduce((n, p) => n + partPrice(p, deal), 0), cost = missing.length > 1 ? by5(apart * (1 - SET_OFF)) : apart;
  const costs = missing.map((p, i) => (i ? Math.floor(cost / missing.length) : cost - Math.floor(cost / missing.length) * (missing.length - 1)));
  return { state: w.balance < cost ? 'poor' : 'ready', missing, have, cost, costs, full, short: Math.max(0, cost - w.balance) };
}

/** Peça surpresa: sorteia uma que falta, por 3/4 do preço médio delas. A peça única fica de fora. */
export function surprise(docs, parts) {
  const pool = parts.filter((p) => !owns(docs, p) && p.tier < 5);
  return { pool, cost: pool.length ? by5((pool.reduce((n, p) => n + TIERS[p.tier].cost, 0) / pool.length) * BOX_PRICE) : 0 };
}
