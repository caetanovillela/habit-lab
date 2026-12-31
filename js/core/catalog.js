// Catálogo de sugestões de hábitos e a conta que escolhe quais combinam com cada pessoa.
// [id, português, inglês, ícone, área, vezes por dia, dias (ou quantas vezes na semana), minutos, objetivos]
const ALL = [0, 1, 2, 3, 4, 5, 6], WORK = [1, 2, 3, 4, 5], ALT = 3, ONCE = 1, // um número são vezes na semana, em qualquer dia
  SAT = [6], SUN = [0], TUE = [2];

export const GOALS = {
  corpo: ['Cuidar do corpo', 'haltere'], sono: ['Dormir melhor', 'lua'], mente: ['Acalmar a mente', 'lotus'], foco: ['Estudar ou trabalhar com foco', 'cerebro'],
  ordem: ['Organizar a vida', 'lista'], comida: ['Comer melhor', 'maca'], criar: ['Criar e aprender coisas novas', 'pincel'], gente: ['Ficar mais perto das pessoas', 'conversa'],
  telas: ['Largar telas e vícios', 'celular'], grana: ['Cuidar do dinheiro', 'moeda'],
};
export const GROUPS = {
  corpo: 'Corpo e movimento', comida: 'Comida e água', sono: 'Sono', mente: 'Mente e respiração', saude: 'Saúde e autocuidado', foco: 'Estudo e trabalho',
  ordem: 'Casa e organização', grana: 'Dinheiro', criar: 'Criatividade', gente: 'Pessoas', telas: 'Telas e vícios',
};

const LIST = {
  corpo: [
    ['treino', 'Treinar na academia', 'Work out at the gym', 'haltere', 'bio', 1, ALT, 60, 'corpo'],
    ['caminhada', 'Caminhar 30 minutos', 'Walk for 30 minutes', 'tenis', 'bio', 1, ALL, 30, 'corpo mente'],
    ['corrida', 'Correr', 'Go for a run', 'tenis', 'bio', 1, ALT, 40, 'corpo'],
    ['alongar', 'Alongar 10 minutos', 'Stretch for 10 minutes', 'tenis', 'bio', 1, ALL, 10, 'corpo sono'],
    ['flexoes', 'Fazer 20 flexões', 'Do 20 push-ups', 'haltere', 'bio', 1, ALL, 5, 'corpo'],
    ['passos', 'Dar 8 mil passos', 'Reach 8,000 steps', 'tenis', 'bio', 1, ALL, 60, 'corpo'],
    ['escada', 'Usar a escada em vez do elevador', 'Take the stairs', 'tenis', 'bio', 1, WORK, 5, 'corpo'],
    ['bike', 'Pedalar', 'Ride a bike', 'tenis', 'bio', 1, ALT, 45, 'corpo'],
    ['yoga', 'Praticar yoga', 'Practice yoga', 'lotus', 'bio', 1, ALT, 25, 'corpo mente'],
    ['postura', 'Levantar da cadeira e corrigir a postura', 'Stand up and fix my posture', 'coracao', 'bio', 4, WORK, 5, 'corpo foco'],
    ['sol', 'Tomar sol pela manhã', 'Get morning sunlight', 'sol', 'bio', 1, ALL, 10, 'corpo sono'],
    ['esporte', 'Praticar um esporte', 'Play a sport', 'haltere', 'bio', 1, ONCE, 90, 'corpo gente'],
    ['progresso', 'Pesar e tirar foto do progresso', 'Weigh in and take a progress photo', 'camera', 'bio', 1, TUE, 5, 'corpo', { unit: 'kg' }],
  ],
  comida: [
    ['agua', 'Beber água', 'Drink water', 'gota', 'bio', 8, ALL, 2, 'corpo comida'],
    ['fruta', 'Comer uma fruta', 'Eat a piece of fruit', 'maca', 'bio', 2, ALL, 5, 'comida corpo'],
    ['salada', 'Colocar verdura no prato', 'Add greens to my plate', 'folha', 'bio', 1, ALL, 5, 'comida'],
    ['proteina', 'Bater a meta de proteína', 'Hit my protein goal', 'maca', 'bio', 1, ALL, 10, 'comida corpo'],
    ['cozinhar', 'Cozinhar em casa', 'Cook at home', 'casa', 'bio', 1, ALL, 45, 'comida grana criar'],
    ['marmita', 'Preparar a comida da semana', 'Prep meals for the week', 'lista', 'bio', 1, SUN, 90, 'comida ordem grana'],
    ['acucar', 'Passar o dia sem doce', 'Go a day without sweets', 'maca', 'bio', 1, WORK, 1, 'comida telas'],
    ['refri', 'Trocar refrigerante por água', 'Swap soda for water', 'gota', 'bio', 1, ALL, 1, 'comida telas'],
    ['devagar', 'Comer sem tela', 'Eat without screens', 'celular', 'bio', 1, ALL, 20, 'comida telas mente'],
    ['cafe', 'Tomar café da manhã', 'Have breakfast', 'sol', 'bio', 1, ALL, 15, 'comida'],
  ],
  sono: [
    ['dormir', 'Dormir antes das 23h', 'Be asleep by 11 pm', 'lua', 'bio', 1, ALL, 1, 'sono corpo'],
    ['acordar', 'Acordar sem apertar soneca', 'Wake up without snoozing', 'sol', 'bio', 1, ALL, 1, 'sono foco'],
    ['telanoite', 'Largar o celular 1 hora antes de dormir', 'Put my phone away an hour before bed', 'celular', 'alq', 1, ALL, 1, 'sono telas mente'],
    ['cafeina', 'Não tomar café depois das 15h', 'No coffee after 3 pm', 'lua', 'bio', 1, ALL, 1, 'sono'],
    ['quarto', 'Deixar o quarto escuro e fresco', 'Keep the bedroom dark and cool', 'casa', 'bio', 1, ALL, 5, 'sono'],
    ['ritual', 'Fazer um ritual calmo antes de dormir', 'Do a calm bedtime routine', 'lua', 'alq', 1, ALL, 20, 'sono mente'],
  ],
  mente: [
    ['respirar', 'Exercícios de respiração', 'Breathing exercises', 'vento', 'alq', 1, ALL, 5, 'mente sono foco'],
    ['gelado', 'Banho gelado', 'Cold shower', 'gelo', 'bio', 1, ALL, 5, 'mente corpo'],
    ['meditar', 'Meditar', 'Meditate', 'lotus', 'alq', 1, ALL, 10, 'mente foco'],
    ['gratidao', 'Anotar 3 coisas boas do dia', 'Write down 3 good things', 'lapis', 'alq', 1, ALL, 5, 'mente gente'],
    ['diario', 'Escrever no diário', 'Write in my journal', 'lapis', 'alq', 1, ALL, 10, 'mente criar'],
    ['silencio', 'Ficar 5 minutos em silêncio', 'Sit in silence for 5 minutes', 'lotus', 'alq', 1, ALL, 5, 'mente telas'],
    ['natureza', 'Passar um tempo na natureza', 'Spend time in nature', 'folha', 'alq', 1, ONCE, 60, 'mente corpo'],
    ['humor', 'Registrar como estou me sentindo', 'Log how I feel', 'coracao', 'alq', 1, ALL, 2, 'mente', {}],
    ['terapia', 'Ir à terapia', 'Go to therapy', 'conversa', 'alq', 1, [3], 60, 'mente'],
    ['nada', 'Descansar sem culpa', 'Rest without guilt', 'lua', 'alq', 1, SUN, 30, 'mente'],
  ],
  saude: [
    ['dentes', 'Escovar os dentes', 'Brush my teeth', 'dente', 'bio', 3, ALL, 3, 'corpo'],
    ['fio', 'Passar fio dental', 'Floss', 'dente', 'bio', 1, ALL, 2, 'corpo'],
    ['remedio', 'Tomar o remédio ou a vitamina', 'Take my medicine or vitamins', 'pilula', 'bio', 1, ALL, 1, 'corpo'],
    ['protetor', 'Passar protetor solar', 'Put on sunscreen', 'sol', 'bio', 1, ALL, 2, 'corpo'],
    ['pele', 'Cuidar da pele', 'Do my skincare', 'coracao', 'bio', 1, ALL, 5, 'corpo sono'],
    ['olhos', 'Descansar os olhos da tela', 'Rest my eyes from the screen', 'tela', 'bio', 3, WORK, 2, 'foco telas'],
    ['consulta', 'Conferir exames e consultas', 'Check my appointments', 'coracao', 'bio', 1, [1], 5, 'corpo ordem'],
  ],
  foco: [
    ['estudar', 'Estudar 30 minutos', 'Study for 30 minutes', 'cerebro', 'mec', 1, WORK, 30, 'foco criar'],
    ['pomodoro', 'Fazer 2 sessões de foco', 'Do 2 focus sessions', 'cerebro', 'mec', 2, WORK, 50, 'foco'],
    ['dificil', 'Fazer primeiro a tarefa mais difícil', 'Do the hardest task first', 'maleta', 'mec', 1, WORK, 30, 'foco ordem'],
    ['planejar', 'Planejar o dia', 'Plan my day', 'lista', 'mec', 1, ALL, 5, 'foco ordem'],
    ['revisar', 'Revisar o que aprendi', 'Review what I learned', 'livro', 'mec', 1, WORK, 15, 'foco criar'],
    ['ler', 'Ler 10 páginas', 'Read 10 pages', 'livro', 'alq', 1, ALL, 15, 'foco criar mente telas'],
    ['idioma', 'Praticar um idioma', 'Practice a language', 'conversa', 'mec', 1, ALL, 15, 'foco criar'],
    ['email', 'Responder e-mails só 2 vezes ao dia', 'Check email only twice a day', 'tela', 'mec', 1, WORK, 20, 'foco telas'],
    ['encerrar', 'Encerrar o trabalho na hora certa', 'Stop working on time', 'maleta', 'mec', 1, WORK, 1, 'foco mente sono'],
    ['curso', 'Avançar em um curso', 'Move forward in a course', 'tela', 'mec', 1, ALT, 40, 'foco criar'],
    ['projeto', 'Trabalhar no meu projeto pessoal', 'Work on my side project', 'maleta', 'mec', 1, ALT, 45, 'foco criar'],
  ],
  ordem: [
    ['cama', 'Arrumar a cama', 'Make my bed', 'casa', 'mec', 1, ALL, 2, 'ordem sono'],
    ['louca', 'Não deixar louça na pia', 'Leave no dishes in the sink', 'casa', 'mec', 1, ALL, 10, 'ordem'],
    ['dezmin', 'Arrumar a casa por 10 minutos', 'Tidy up for 10 minutes', 'casa', 'mec', 1, ALL, 10, 'ordem'],
    ['roupa', 'Lavar a roupa', 'Do the laundry', 'casa', 'mec', 1, ONCE, 30, 'ordem'],
    ['faxina', 'Fazer a faxina da semana', 'Do the weekly cleaning', 'casa', 'mec', 1, SAT, 90, 'ordem'],
    ['separar', 'Separar as coisas de amanhã', 'Set out things for tomorrow', 'lista', 'mec', 1, ALL, 5, 'ordem sono'],
    ['semana', 'Revisar a semana', 'Review my week', 'lista', 'mec', 1, SUN, 20, 'ordem foco'],
    ['plantas', 'Regar as plantas', 'Water the plants', 'folha', 'alq', 1, [1, 4], 5, 'ordem mente'],
    ['bicho', 'Passear com o cachorro', 'Walk the dog', 'tenis', 'bio', 2, ALL, 30, 'ordem corpo'],
    ['desapego', 'Separar algo para doar', 'Pick something to donate', 'casa', 'mec', 1, SUN, 10, 'ordem gente'],
  ],
  grana: [
    ['gastos', 'Anotar os gastos', 'Log my spending', 'moeda', 'mec', 1, ALL, 3, 'grana ordem'],
    ['semgastar', 'Passar o dia sem compra por impulso', 'No impulse buys today', 'moeda', 'mec', 1, ALL, 1, 'grana telas'],
    ['guardar', 'Guardar um pouco de dinheiro', 'Put some money aside', 'moeda', 'mec', 1, [5], 5, 'grana'],
    ['contas', 'Conferir as contas da semana', 'Check the bills of the week', 'lista', 'mec', 1, [1], 15, 'grana ordem'],
    ['financas', 'Aprender sobre finanças', 'Learn about personal finance', 'livro', 'mec', 1, ONCE, 30, 'grana criar'],
  ],
  criar: [
    ['desenhar', 'Desenhar', 'Draw', 'pincel', 'alq', 1, ALT, 20, 'criar mente'],
    ['instrumento', 'Tocar um instrumento', 'Play an instrument', 'nota', 'alq', 1, ALT, 30, 'criar'],
    ['escrever', 'Escrever uma página', 'Write one page', 'lapis', 'alq', 1, ALL, 20, 'criar foco'],
    ['foto', 'Tirar uma foto por dia', 'Take a photo a day', 'camera', 'alq', 1, ALL, 5, 'criar', {}],
    ['musica', 'Ouvir um álbum inteiro', 'Listen to a whole album', 'nota', 'alq', 1, ONCE, 45, 'criar mente'],
    ['novo', 'Aprender algo fora da minha área', 'Learn something outside my field', 'cerebro', 'alq', 1, ONCE, 30, 'criar'],
    ['maos', 'Fazer algo com as mãos', 'Make something by hand', 'pincel', 'alq', 1, SUN, 60, 'criar mente telas'],
  ],
  gente: [
    ['falar', 'Falar com alguém querido', 'Talk to someone I love', 'conversa', 'alq', 1, ALL, 10, 'gente mente'],
    ['familia', 'Ligar para a família', 'Call my family', 'conversa', 'alq', 1, SUN, 20, 'gente'],
    ['amigos', 'Encontrar os amigos', 'Meet up with friends', 'conversa', 'alq', 1, ONCE, 120, 'gente'],
    ['elogio', 'Fazer um elogio sincero', 'Give a sincere compliment', 'coracao', 'alq', 1, ALL, 1, 'gente'],
    ['jantar', 'Jantar sem celular na mesa', 'Have dinner with no phones', 'celular', 'alq', 1, ALL, 30, 'gente telas comida'],
    ['ajudar', 'Ajudar alguém', 'Help someone', 'coracao', 'alq', 1, ONCE, 30, 'gente'],
    ['brincar', 'Brincar com os filhos ou com o pet', 'Play with my kids or my pet', 'estrela', 'alq', 1, ALL, 20, 'gente mente'],
  ],
  telas: [
    ['redes', 'Ficar no máximo 30 minutos em redes sociais', 'Keep social media under 30 minutes', 'celular', 'alq', 1, ALL, 1, 'telas foco mente'],
    ['manha', 'Começar o dia sem celular', 'Start the day without my phone', 'celular', 'alq', 1, ALL, 1, 'telas mente foco'],
    ['cigarro', 'Passar o dia sem fumar', 'Go the day without smoking', 'coracao', 'bio', 1, ALL, 1, 'telas corpo'],
    ['alcool', 'Passar o dia sem álcool', 'Go the day without alcohol', 'coracao', 'bio', 1, ALL, 1, 'telas corpo sono'],
    ['notif', 'Deixar as notificações desligadas', 'Keep notifications off', 'celular', 'mec', 1, WORK, 1, 'telas foco'],
    ['offline', 'Ter uma tarde sem telas', 'Have a screen-free afternoon', 'sol', 'alq', 1, SUN, 120, 'telas mente gente'],
  ],
};

export const CATALOG = Object.entries(LIST).flatMap(([group, rows]) => rows.map(([id, pt, en, icon, sci, target, days, minutes, goals, log]) => ({ id, group, pt, en, icon, sci, target, days: days.length ? days : ALL, ...(days > 0 && !days.length && { week: days }), minutes, goals: goals.split(' '), ...(log && { log }) })));
export const CAT = Object.fromEntries(CATALOG.map((c) => [c.id, c]));

export const TOP = ['agua', 'dormir', 'caminhada', 'planejar', 'ler', 'respirar', 'cama', 'falar', 'gastos', 'manha', 'estudar', 'fruta', 'treino', 'meditar', 'desenhar', 'gelado', 'telanoite', 'salada', 'gratidao', 'dezmin']; // o que costuma funcionar para começar

/**
 * Sugestões para um perfil. `time` são os minutos que a pessoa tem por dia e `block` o que costuma atrapalhar.
 * Devolve a lista em ordem e quantos já vêm marcados.
 */
export function suggest({ goals = [], time = 30, block = '' } = {}) {
  const small = block === 'tempo' || block === 'cansaco' || block === 'constancia';
  /** Quanto o hábito serve ao objetivo `g`: conta mais ser o assunto principal dele e ser um dos que costumam dar certo. */
  const score = (c, g) => {
    let s = (c.goals[0] === g ? 5 : 2) + c.goals.filter((x) => goals.includes(x)).length + (TOP.includes(c.id) ? 5 - TOP.indexOf(c.id) / 5 : 0);
    if (c.minutes > time) s -= 20; else if (small && c.minutes <= 10) s += 2;
    if (block === 'esqueco' && c.days.length === 7 && !c.week) s += 1.5; // todo dia cria o gatilho mais depressa
    if (c.days.length < 3 || c.week < 2) s -= 2;
    return s;
  };
  // reveza os objetivos para nenhum deles tomar a lista inteira
  const lists = goals.map((g) => CATALOG.filter((c) => c.goals.includes(g)).map((c) => [score(c, g), c]).sort((a, b) => b[0] - a[0]).map(([, c]) => c)), out = [];
  while (out.length < 12 && lists.some((l) => l.length)) for (const l of lists) { while (l.length && out.includes(l[0])) l.shift(); if (l.length) out.push(l.shift()); }
  out.sort((a, b) => (a.minutes > time) - (b.minutes > time)); // o que não cabe no tempo dito fica no fim, nunca já marcado
  const list = out.slice(0, 12), fit = list.filter((c) => c.minutes <= time).length;
  return { list, picked: Math.min(fit, small ? 3 : time >= 60 ? 5 : 4) };
}
/** Ao trocar o idioma, traduz os hábitos do catálogo que a pessoa não renomeou. */
export const renamed = (docs, lang) => Object.entries(docs.habits).flatMap(([key, { t, ...h }]) => { const c = CAT[h.cat] || CATALOG.find((x) => x.pt === h.name || x.en === h.name); return c && !h.del && h.name !== c[lang] && [c.pt, c.en].includes(h.name) ? [{ doc: 'habits', key, value: { ...h, name: c[lang] } }] : []; });
export const toHabit = (c, lang, today, order) => ({ name: c[lang] || c.pt, icon: c.icon, sci: c.sci, target: c.target, days: [...c.days], ...(c.week && { week: c.week }), cat: c.id, created: today, order, ...(c.log && { log: { ...c.log } }) });
