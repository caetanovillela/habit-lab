// Modelo de dados do Habit Lab.
//
// Tudo o que o jogador faz vira uma "entrada" { ...campos, t } dentro de um documento.
// `t` é o instante da última alteração. Juntar dois aparelhos é ficar, em cada chave,
// com a entrada de maior `t`. Saldo, nível e sequências nunca são gravados: são
// calculados a partir das entradas, então dois aparelhos sempre chegam ao mesmo resultado.
//
//   habits         id           -> { name, icon, sci, days, week, target, created, order, archived, log: { unit }, goal, time, del }   time: 'HH:MM' do lembrete; week: vezes por semana, em qualquer dia; goal: a meta a que serve
//   metas          id           -> { text, by, done, created, order, del }            by: prazo ou vazio; done: o dia em que foi alcançada
//   parts          peça         -> { cost, at }
//   profile        campo        -> { v } | peças montadas: slot_head -> { v, dye } | pass -> { v: true } todas as peças liberadas
//                                 | push -> { v } endereço secreto da agenda de avisos | blocker -> { v } bloqueio de apps montado | nick, code -> { v } nome e código para os amigos
//   log_AAAA-MM    dia_habito   -> { n, done, r: { c: moedas }, g }              r antigo: { bio, mec, alq }, que hoje soma tudo
//   focus_AAAA-MM  id           -> { min, cat, habit, day, r }
//   notes_AAAA-MM  id           -> { habit, day, text, num, photos: [id], at, del }   registros do hábito
//   tasks          id           -> { text, day, done, r, order, del }                 tarefas do dia

export const emptyDocs = () => ({ habits: {}, parts: {}, profile: {}, tasks: {}, metas: {} });
/** Nomes de documento que uma cópia trazida de volta pode ter. */
export const isDoc = (id) => Object.hasOwn(emptyDocs(), id) || /^(log|focus|notes)_\d{4}-\d\d$/.test(id);

const wins = (a, b) => {
  if (!b) return true;
  if (!a) return false;
  if (a.t !== b.t) return a.t > b.t;
  return JSON.stringify(sorted(a)) >= JSON.stringify(sorted(b)); // empate: mesma escolha em todo aparelho
};

const sorted = (v) =>
  v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])]))
    : v;

/** Junta `b` em `a` e devolve um novo conjunto de documentos. */
export function mergeDocs(a, b) {
  const out = {};
  for (const id of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
    const da = a?.[id] || {}, db = b?.[id] || {};
    const doc = {};
    for (const key of new Set([...Object.keys(da), ...Object.keys(db)]))
      doc[key] = wins(da[key], db[key]) ? da[key] : db[key];
    out[id] = doc;
  }
  return out;
}

/** Entradas em que `local` está à frente de `remote`: exatamente o que falta enviar. */
export function diffDocs(local, remote) {
  const out = {};
  for (const [id, doc] of Object.entries(local))
    for (const [key, entry] of Object.entries(doc)) {
      const other = remote?.[id]?.[key];
      const same = other && JSON.stringify(sorted(other)) === JSON.stringify(sorted(entry));
      if (!same && wins(entry, other)) (out[id] ||= {})[key] = entry;
    }
  return out;
}

export const isEmptyDiff = (d) => Object.keys(d).length === 0;

export const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
