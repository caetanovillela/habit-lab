// Categorias do foco: em que a pessoa gastou os minutos. Cada sessão guarda a sua em `cat`.
import * as R from './rules.js';

/** `pose` é o que o monstro faz na câmara; sem ela, segura o objeto da fase. `presets` são os atalhos de tempo e `start`, o tempo da primeira vez. */
export const KINDS = {
  livre: { name: 'Livre', icon: 'tubo' },
  estudo: { name: 'Estudo', icon: 'cerebro', pose: 'read' },
  leitura: { name: 'Leitura', icon: 'livro', pose: 'read' },
  meditacao: { name: 'Meditação', icon: 'lotus', pose: 'lotus', presets: [5, 10, 20, 30], start: 10 },
  movimento: { name: 'Atividade física', icon: 'haltere', pose: 'lift', presets: [20, 30, 45, 60], start: 30 },
  trabalho: { name: 'Trabalho', icon: 'maleta' },
};
export const PRESETS = [25, 45, 60, 90];
export const kindOf = (id) => (Object.hasOwn(KINDS, id || '') ? id : 'livre');

// Os hábitos do catálogo que dizem sozinhos a categoria. Um hábito escrito à mão vale pelo ícone.
const FROM = {
  meditacao: ['meditar', 'respirar', 'silencio'],
  movimento: ['treino', 'caminhada', 'corrida', 'alongar', 'flexoes', 'passos', 'escada', 'bike', 'yoga', 'esporte', 'bicho'],
  leitura: ['ler'],
  estudo: ['estudar', 'revisar', 'idioma', 'curso', 'financas', 'novo'],
  trabalho: ['dificil', 'projeto', 'email', 'planejar'],
};
const ICON = { lotus: 'meditacao', vento: 'meditacao', haltere: 'movimento', tenis: 'movimento', livro: 'leitura', cerebro: 'estudo', maleta: 'trabalho' };
/** A categoria que combina com um hábito, ou null. */
export const kindOfHabit = (h) => (!h ? null : h.cat ? Object.keys(FROM).find((k) => FROM[k].includes(h.cat)) || null : ICON[h.icon] || null);

/** Todas as sessões de foco: dia, minutos e categoria. As de antes das categorias valem pelo hábito a que estavam ligadas. */
export const sessions = (docs) => Object.entries(docs).filter(([id]) => id.startsWith('focus_')).flatMap(([, d]) => Object.values(d)).filter((f) => f.min > 0 && f.day)
  .map((f) => ({ day: f.day, min: f.min, kind: f.cat ? kindOf(f.cat) : kindOfHabit(docs.habits?.[f.habit]) || 'livre' }));

const sum = (list) => list.reduce((n, f) => n + f.min, 0);
/** Minutos por categoria, da maior para a menor. */
export const byKind = (list) => Object.keys(KINDS).map((id) => ({ id, min: sum(list.filter((f) => f.kind === id)) })).filter((x) => x.min).sort((a, b) => b.min - a.min);

/** Os períodos do gráfico: 7 dias, 30 dias ou 12 meses. Cada coluna é um dia ou um mês (`key` é o começo da data). */
export const SPANS = { week: 7, month: 30, year: 12 };
export function columns(span, today) {
  if (span !== 'year') return Array.from({ length: SPANS[span] }, (_, i) => ({ key: R.addDays(today, i + 1 - SPANS[span]) }));
  const [y, m] = today.split('-').map(Number);
  return Array.from({ length: 12 }, (_, i) => { const n = y * 12 + m - 1 - 11 + i; return { key: `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}` }; });
}
/** O gráfico de um período. `kind` vazio soma tudo. */
export function focusChart(docs, today, span, kind = '') {
  const cols = columns(span, today), all = sessions(docs).filter((f) => f.day <= today), inside = all.filter((f) => f.day >= cols[0].key), pick = (list) => (kind ? list.filter((f) => f.kind === kind) : list), shown = pick(inside);
  return { cols: cols.map((c) => ({ ...c, min: sum(shown.filter((f) => f.day.startsWith(c.key))) })), kinds: byKind(inside), total: sum(shown), ever: sum(pick(all)) };
}
