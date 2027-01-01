// Metas: o que a pessoa quer, dividido em hábitos. Cada hábito guarda em `goal` a meta a que serve. Só funções puras.
import * as R from './rules.js';
import { CATALOG, TOP } from './catalog.js';

export const goalList = (docs) => Object.entries(docs.metas || {}).filter(([, g]) => !g.del).map(([id, g]) => ({ id, ...g })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.id < b.id ? -1 : 1));
/** Põe as metas na ordem dada, repartindo entre elas as posições que já ocupavam: só muda quem trocou de lugar. */
export function sortGoals(docs, ids) {
  const at = [];
  for (const g of goalList(docs)) if (ids.includes(g.id)) at.push(Math.max(g.order ?? 0, at.length ? at[at.length - 1] + 0.001 : -Infinity)); // posições iguais se desempatam
  return ids.map((id, i) => ({ id, order: at[i] })).filter(({ id, order }) => docs.metas[id].order !== order)
    .map(({ id, order }) => { const { t: _, ...g } = docs.metas[id]; return { doc: 'metas', key: id, value: { ...g, order } }; });
}
export const goalHabits = (docs, id) => R.habitList(docs).filter((h) => h.goal === id);

/** Esta semana, de domingo a sábado: quantas vezes os hábitos da meta estão previstos e quantas já foram. */
export function goalWeek(docs, id, today) {
  const days = Array.from({ length: 7 }, (_, i) => R.addDays(R.weekStart(today), i));
  let due = 0, done = 0;
  for (const h of goalHabits(docs, id)) {
    if (h.created > days[6]) continue;
    if (R.isWeekly(h)) { const goal = R.weekGoal(h, today); due += goal; done += Math.min(goal, R.weekCount(docs, h, today)); continue; }
    for (const k of days) if (R.isScheduled(h, k)) { due++; if (R.isDone(docs, k, h.id)) done++; }
  }
  return { due, done, ratio: due ? done / due : 0 };
}

/** Quantas vezes os hábitos da meta foram cumpridos desde o começo. */
export function goalTotal(docs, id) {
  const mine = new Set(goalHabits(docs, id).map((h) => h.id));
  let n = 0;
  if (mine.size) for (const [doc, entries] of Object.entries(docs)) if (doc.startsWith('log_')) for (const [key, e] of Object.entries(entries)) if (e.done && mine.has(key.slice(11))) n++;
  return n;
}

/** Virada do ano, de 26 de dezembro a 10 de janeiro: para que ano são as metas, e em que momento estamos. */
export function yearTurn(today) {
  const [y, m, d] = today.split('-').map(Number);
  if (m === 12 && d >= 26) return { year: y + 1, when: d === 31 ? 'noite' : 'antes' };
  return m === 1 && d <= 10 ? { year: y, when: d === 1 ? 'dia' : 'depois' } : null;
}

// ---------- que hábitos servem a uma meta escrita com as palavras da pessoa ----------
const WORDS = {
  corpo: 'corpo academia treino treinar musculo massa peso quilos kg emagrecer gordura barriga correr corrida maratona km saude saudavel esporte forte forca fisico nadar natacao bike pedalar lutar luta yoga postura coluna body gym workout muscle weight fat run running marathon health healthy sport strong fit fitness swim',
  comida: 'emagrecer peso quilos kg dieta comer comida alimentacao cozinhar acucar doce refrigerante saude saudavel agua weight diet eat eating food cook sugar healthy water',
  sono: 'dormir sono insonia acordar cedo descansar descanso cansaco energia sleep insomnia wake early rest tired energy',
  mente: 'ansiedade ansioso calma calmo mente mental meditar meditacao terapia estresse paz paciencia depressao emocional espiritual feliz felicidade autoestima anxiety calm mind meditate therapy stress peace patience happy happiness',
  foco: 'estudar estudo estudos prova concurso vestibular enem faculdade tcc mestrado trabalho emprego promocao empresa projeto negocio carreira curso foco produtividade procrastinar ingles idioma lingua espanhol frances study exam college degree work job promotion company project business career course focus productivity procrastinate english language spanish',
  ordem: 'organizar organizacao casa quarto arrumar rotina mudar limpar limpeza apartamento organize house home room tidy routine clean apartment',
  criar: 'aprender ler leitura livro livros escrever desenhar desenho tocar violao guitarra piano musica disco album banda pintar criar ingles idioma arte cantar foto fotografia filme portfolio learn read reading book books write draw play guitar music record band paint create language art sing photo film',
  gente: 'amigos amizade familia mae pai filhos namorar namoro casar casamento relacionamento social gente pessoas amor friends family mother father kids children date dating marry wedding relationship people love',
  telas: 'celular tela telas redes instagram tiktok fumar cigarro beber bebida alcool vicio jogo aposta maconha vape phone screen social smoking smoke drink drinking alcohol addiction gambling',
  grana: 'dinheiro economizar guardar juntar viajar viagem divida dividas investir investimento comprar carro reserva gastar salario grana reais money save saving travel trip debt invest buy car spend salary',
};
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const tokens = (s) => plain(s).split(/[^a-z]+/).filter((w) => w.length > 1 && !STOP.has(w));
// Palavras que não dizem o assunto: "passar no concurso" não tem a ver com "passar o dia sem fumar".
const STOP = new Set('passar ficar dar usar ir fazer parar conseguir comecar melhorar melhor novo nova grande primeiro quero muito go get stop quit keep start become make take better new first want de da do das dos um uma no na nos nas em ao os as que por para pra com sem meu minha meus minhas mais menos ate ser ter estar fazer todo toda dia dias minutos vez vezes ano mes semana the to of my in on an and for with more less be have do day days every minutes time times year month week'.split(' '));
/** Mesma palavra, ou só com o final diferente (livro e livros, treino e treinar). */
const near = (a, b) => {
  if (a === b) return true;
  const min = Math.min(a.length, b.length);
  if (min < 4 || Math.abs(a.length - b.length) > 3) return false;
  let n = 0;
  while (n < min && a[n] === b[n]) n++;
  return n >= Math.max(4, min - 1);
};
/** Palavras que apontam para um hábito do catálogo escrito de outro jeito. */
const ALIAS = { ingles: 'idioma', espanhol: 'idioma', frances: 'idioma', english: 'language', spanish: 'language', violao: 'instrumento', guitarra: 'instrumento', piano: 'instrumento', musica: 'instrumento', disco: 'instrumento', album: 'instrumento', banda: 'instrumento', guitar: 'instrument', music: 'instrument', record: 'instrument', maratona: 'correr', corrida: 'correr', marathon: 'run', livro: 'ler', livros: 'ler', book: 'read', books: 'read', academia: 'treinar', musculo: 'treinar', muscular: 'treinar', gym: 'work', muscle: 'work', concurso: 'estudar', prova: 'estudar', faculdade: 'estudar', vestibular: 'estudar', exam: 'study', college: 'study' };
const AREAS = Object.entries(WORDS).map(([area, w]) => [area, w.split(' ')]);
const NAMES = CATALOG.map((c) => [c, tokens(`${c.pt} ${c.en}`)]);

/** Catálogo em ordem de quanto cada hábito serve ao texto. Só entram os que têm algo a ver. */
function ranked(text) {
  const typed = tokens(text), said = [...new Set([...typed, ...typed.map((w) => ALIAS[w]).filter(Boolean)])], areas = AREAS.filter(([, w]) => said.some((a) => w.includes(a) || w.some((b) => near(a, b)))).map(([a]) => a);
  return NAMES.map(([c, name]) => [c, said.filter((a) => name.some((b) => near(a, b))).length * 6 + areas.reduce((n, a) => n + (c.goals[0] === a ? 4 : c.goals.includes(a) ? 2 : 0), 0)])
    .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || best(a[0]) - best(b[0])).map(([c]) => c);
}
const best = (c) => (TOP.indexOf(c.id) + 1 || 99); // empate: primeiro o que costuma funcionar para começar
const START = ['planejar', 'caminhada', 'ler', 'dormir', 'dezmin', 'gastos'].map((id) => CATALOG.find((c) => c.id === id)).filter(Boolean);
export const stepsFor = (text, max = 6) => { const list = ranked(text); return (list.length ? list : START).slice(0, max); };
/** Ícone e área de um hábito escrito à mão, pelo que ele mais parece no catálogo. */
export const guess = (name, goal = '') => { const c = ranked(name)[0] || ranked(goal)[0]; return { icon: c?.icon || 'estrela', sci: c?.sci || 'bio' }; };
