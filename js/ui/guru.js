// Mestre Sutura: quem fala com a pessoa. Conduz a conversa do começo e aparece com conselhos no resto do app.
import * as R from '../core/rules.js';
import { local } from '../core/store.js';
import { t, lang } from '../core/i18n.js';
import { GOALS, CAT, CATALOG, suggest, toHabit } from '../core/catalog.js';
import { newId } from '../core/state.js';
import { icon } from '../art/icons.js';
import { roomHtml } from '../art/scene.js';
import { motionOn } from '../art/idle.js';
import { MONSTERS, SLOT_KINDS, monsterHtml, starterLook } from '../art/monster.js';
import { esc, dialog } from './dom.js';
import { play } from './sound.js';
import { lab } from './lab.js';
import { catalogList, pickRow } from './catalog.js';

export const GURU = 'Mestre Sutura';

// ---------- figura ----------
// Quadros da tira: 0 parado, 1 e 2 boca, 3 piscando, 4 a 6 e 7 a 9 olhando para cada lado.
export const guruHtml = () => '<div class="guru" role="img" aria-label="Mestre Sutura"><img class="g-body" src="art/guru-body.webp" alt="" draggable="false"><span class="g-head"><span><img src="art/guru-head.webp" alt="" draggable="false"></span></span></div>';
export const guruFace = () => '<img class="g-face" src="art/guru-face.webp" alt="" draggable="false" width="44" height="44">';

let until = 0, busy = false;
const frame = (n) => document.querySelectorAll('.g-head > span').forEach((e) => e.style.setProperty('--f', n));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Mexe a boca enquanto o texto aparece. */
function speak(words) {
  until = performance.now() + words * 62;
  play('voz');
}
export function startGuru() {
  (async () => {
    for (;;) {
      if (document.hidden || !motionOn() || !document.querySelector('.g-head')) { await wait(500); continue; }
      if (performance.now() < until) { for (const f of [1, 2, 1, 0]) { frame(f); await wait(f === 2 ? 95 : 70); } continue; }
      if (busy) { await wait(100); continue; }
      busy = true;
      if (Math.random() < 0.72) { frame(3); await wait(130); frame(0); }
      else { const a = Math.random() < 0.5 ? 4 : 7; for (const f of [a, a + 1, a + 2]) { frame(f); await wait(70); } for (let i = 0; i < 12 && performance.now() > until; i++) await wait(100); for (const f of [a + 1, a, 0]) { frame(f); await wait(70); } }
      busy = false;
      for (let i = 0, n = 14 + Math.random() * 22; i < n && performance.now() > until; i++) await wait(100);
    }
  })();
}

const words = (text) => text.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)} </span>`).join('');
let last = '';
/** Caixa de fala. O texto entra palavra por palavra; leitores de tela recebem a frase inteira. */
export function speech(key, text) {
  if (last !== key + lang) { last = key + lang; queueMicrotask(() => speak(text.split(' ').length)); }
  return `<div class="speech"><b>${GURU}</b><p class="say" data-key="say-${key}-${lang}"><span class="sr">${esc(text)}</span><span aria-hidden="true">${words(text)}</span></p></div>`;
}

// ---------- conversa ----------
const STEPS = ['oi', 'nome', 'objetivos', 'trava', 'tempo', 'lista', 'monstro'];
const AGAIN = ['objetivos', 'trava', 'tempo', 'lista'];
const BLOCKS = { tempo: 'Falta de tempo', esqueco: 'Eu esqueço', constancia: 'Começo bem e depois paro', cansaco: 'Cansaço', nada: 'Não sei dizer' };
const TIMES = { 10: ['Uns 10 minutos', 'Dá para começar'], 30: ['Meia hora', 'Bom ritmo'], 60: ['Uma hora ou mais', 'Muita disposição'] };
const STARTERS = ['remendo', 'lata', 'gosma'];

const fresh = (again) => ({ step: again ? 'objetivos' : 'oi', again, you: '', goals: [], block: '', time: 0, picks: null, all: false, q: '' });
const state = (app) => (app.ui.talk ||= fresh(false));
export const openTalk = (app) => { app.ui.talk = { ...fresh(true), goals: app.store.docs.profile.goals?.v || [] }; app.render(); scrollTo(0, 0); };

const LINES = {
  oi: () => t('Aproxime-se, não mordo mais. Sou o Mestre Sutura. Passei a vida costurando corpos que ninguém quis e aprendi uma coisa: ninguém muda de uma vez. A gente muda um ponto por dia.'),
  nome: () => t('Antes de pegar a agulha: como devo chamar você?'),
  objetivos: (s) => (s.you ? t('{0}, o que você quer costurar na sua vida agora? Escolha até três.', s.you) : t('O que você quer costurar na sua vida agora? Escolha até três.')),
  trava: () => t('E o que costuma arrebentar a linha no meio do caminho?'),
  tempo: () => t('Seja sincero comigo: quanto tempo por dia você consegue dar a si mesmo?'),
  lista: (s) => (s.block === 'tempo' || s.block === 'cansaco' ? t('Então vamos de pontos curtos. Estes seguram bem em você. Já marquei alguns; tire ou ponha os que quiser.') : s.block === 'constancia' ? t('Quem para no meio começou com pontos demais. Marquei poucos de propósito. Quando eles firmarem, a gente aperta.') : t('Estes seguram bem em você. Já marquei alguns para começar; tire ou ponha os que quiser.')),
  monstro: () => t('Só falta o corpo. Escolha o primeiro monstro: cada hábito cumprido acende a sala e dá força a ele.'),
};

const option = (act, id, title, { on = false, sub = '', ic = '', cls = '' } = {}) => `<button class="opt ${cls}" data-act="${act}" data-id="${id}" aria-pressed="${on}">${ic ? icon(ic) : ''}<span>${title}${sub ? `<small>${sub}</small>` : ''}</span></button>`;

function answers(app, s) {
  const next = (label = t('Continuar'), off = false) => `<button class="btn big wide" data-act="talk-next"${off ? ' disabled' : ''}>${label}</button>`;
  if (s.step === 'oi') return next(t('Vamos começar'));
  if (s.step === 'nome') return `<form data-submit="talk-name" class="form"><label class="field">${t('Seu nome ou apelido')}<input name="you" maxlength="24" value="${esc(s.you)}" autocomplete="given-name" enterkeyhint="next"></label><button class="btn big wide">${t('Continuar')}</button></form>`;
  if (s.step === 'objetivos') return `<div class="opts two">${Object.entries(GOALS).map(([id, [name, ic]]) => option('talk-goal', id, t(name), { on: s.goals.includes(id), ic })).join('')}</div>${next(s.goals.length ? t('Continuar') : t('Escolha pelo menos um'), !s.goals.length)}`;
  if (s.step === 'trava') return `<div class="opts">${Object.entries(BLOCKS).map(([id, name]) => option('talk-block', id, t(name), { on: s.block === id })).join('')}</div>`;
  if (s.step === 'tempo') return `<div class="opts">${Object.entries(TIMES).map(([id, [name, sub]]) => option('talk-time', id, t(name), { on: s.time === Number(id), sub: t(sub) })).join('')}</div>`;
  if (s.step === 'lista') {
    const n = s.picks.length, have = new Set(R.habitList(app.store.docs).map((h) => h.cat));
    const list = s.all ? catalogList({ q: s.q, picks: s.picks, have, act: 'talk-pick' }) : `<div class="rows">${[...new Set([...suggest(s).list.map((c) => c.id), ...s.picks])].filter((id) => !have.has(id)).map((id) => pickRow(CAT[id], { on: s.picks.includes(id), act: 'talk-pick' })).join('')}</div>`;
    return `${s.all ? `<label class="search"><span class="sr">${t('Procurar hábito')}</span>${icon('busca')}<input type="search" data-input="talk-search" placeholder="${t('Procurar hábito')}" value="${esc(s.q)}" autocomplete="off"></label>` : ''}${list}
      <button class="btn paper wide" data-act="talk-all">${s.all ? t('Ver só as sugestões') : t('Ver todos os hábitos ({0})', CATALOG.length)}</button>
      <p class="hint center">${t('Não achou o seu? Você pode criar os próprios hábitos depois, em "Novo hábito".')}</p>
      <div class="sticky">${next(n ? (n === 1 ? t('Ficar com 1 hábito') : t('Ficar com {0} hábitos', n)) : t('Escolher hábitos depois'))}</div>`;
  }
  const id = app.ui.starter || STARTERS[0], m = MONSTERS[id];
  return `<div class="starters">${STARTERS.map((x) => `<button class="${MONSTERS[x].sci}" data-act="starter" data-id="${x}" aria-pressed="${x === id}"><span class="monster mini">${monsterHtml(starterLook(x))}</span><b>${t(MONSTERS[x].name)}</b><small>${t(R.SCIENCES[MONSTERS[x].sci].name)}</small></button>`).join('')}</div>
    <form data-submit="born" class="form"><label class="field">${t('Nome do monstro')}<input name="name" maxlength="24" required value="${esc(t(m.name))}" autocomplete="off" data-key="n-${id}"></label><button class="btn big wide">${t('Dar vida')}</button></form>`;
}

export function talk(app) {
  const s = state(app), steps = s.again ? AGAIN : STEPS, i = steps.indexOf(s.step), body = s.step === 'monstro';
  const stage = body ? lab(app, { look: starterLook(app.ui.starter || STARTERS[0]), pose: app.ui.pose, charge: 0.9 })
    : `<section class="lab talk-lab at-${s.step}" style="--charge:.8" data-charge="full">${roomHtml()}${guruHtml()}</section>`;
  return `${stage}<section class="panel gate talk-panel" data-key="t-${s.step}">
    <div class="talk-top">${i || s.again ? `<button class="back" data-act="talk-back" aria-label="${t('Voltar')}">${icon('volta')}</button>` : ''}<ol class="dots" aria-label="${t('Etapa {0} de {1}', i + 1, steps.length)}">${steps.map((x, k) => `<li class="${k < i ? 'past' : k === i ? 'now' : ''}"></li>`).join('')}</ol></div>
    ${speech(s.step + (s.step === 'lista' ? s.block : s.step === 'objetivos' ? s.you : ''), LINES[s.step](s))}
    ${answers(app, s)}</section>`;
}

const go = (app, step) => { const s = state(app); s.step = step; if (step === 'lista' && !s.picks) { const x = suggest(s), have = new Set(R.habitList(app.store.docs).map((h) => h.cat)); s.picks = x.list.filter((c) => !have.has(c.id)).slice(0, x.picked).map((c) => c.id); } app.render(); document.querySelector('.talk-panel')?.scrollTo(0, 0); scrollTo(0, 0); };
const forward = (app) => { const s = state(app), steps = s.again ? AGAIN : STEPS; go(app, steps[steps.indexOf(s.step) + 1]); };
const chosen = (app, s) => (s.picks || []).map((id, i) => ({ doc: 'habits', key: newId() + i, value: toHabit(CAT[id], lang, app.today, Date.now() + i) }));
const aboutYou = (s) => [...(s.you ? [{ doc: 'profile', key: 'you', value: { v: s.you } }] : []), { doc: 'profile', key: 'goals', value: { v: s.goals } }];

export const guruActions = {
  'talk-next': (app) => {
    const s = state(app);
    if (s.step !== 'lista' || !s.again) return forward(app);
    const add = chosen(app, s);
    app.ui.talk = null;
    app.store.apply([...aboutYou(s), ...add]);
    app.ui.screen = 'home';
    app.render();
  },
  'talk-back': (app) => { const s = state(app), steps = s.again ? AGAIN : STEPS, i = steps.indexOf(s.step); if (i) return go(app, steps[i - 1]); app.ui.talk = null; app.render(); },
  'talk-name': (app, form) => { state(app).you = form.get('you').trim(); forward(app); },
  'talk-goal': (app, d) => { const s = state(app); s.goals = s.goals.includes(d.id) ? s.goals.filter((g) => g !== d.id) : [...s.goals, d.id].slice(-3); s.picks = null; app.render(); },
  'talk-block': (app, d) => { const s = state(app); s.block = d.id; s.picks = null; forward(app); },
  'talk-time': (app, d) => { const s = state(app); s.time = Number(d.id); s.picks = null; forward(app); },
  'talk-pick': (app, d) => { const s = state(app); s.picks = s.picks.includes(d.id) ? s.picks.filter((x) => x !== d.id) : [...s.picks, d.id]; play('pulse'); app.render(); },
  'talk-all': (app) => { const s = state(app); s.all = !s.all; s.q = ''; app.render(); },
  'talk-search': (app, d, el) => { state(app).q = el.value; app.render(); },
  starter: (app, d) => { app.ui.starter = d.id; play('lever'); app.react('jolt', '', 450); },
  born: (app, form) => {
    const s = state(app), id = app.ui.starter || STARTERS[0], at = Date.now();
    play('win');
    app.ui.talk = null;
    app.store.apply([
      { doc: 'profile', key: 'starter', value: { v: id } }, { doc: 'profile', key: 'name', value: { v: form.get('name').trim() || t(MONSTERS[id].name) } }, ...aboutYou(s),
      ...SLOT_KINDS.map((k) => ({ doc: 'parts', key: `${id}-${k}`, value: { cost: 0, sci: MONSTERS[id].sci, at } })), ...chosen(app, s),
    ]);
    scrollTo(0, 0);
  },
  talk: (app) => openTalk(app),
  /** Tocar no guru em outras telas abre um conselho. */
  guru: (app) => {
    const n = (local.get('tip', -1) + 1) % TIPS.length;
    local.set('tip', n);
    play('voz');
    const d = dialog(`<div class="tip-card">${guruFace()}<div><h2>${GURU}</h2><p>${esc(t(TIPS[n]))}</p></div></div><div class="row end"><button class="btn quiet" data-close="talk">${t('Sugerir hábitos')}</button><button class="btn" data-close="">${t('Entendi')}</button></div>`, { cls: 'small', onClose: (v) => { if (v === 'talk') openTalk(app); } });
    d.querySelector('.btn:last-child').focus();
  },
};

const TIPS = [
  'Prenda o hábito novo em um que já existe. Depois do café, a água. Depois do banho, a leitura. Costura nova pede tecido firme.',
  'Falhou um dia? Um ponto solto não desfaz a roupa. Dois seguidos, sim. Volte amanhã.',
  'Comece tão pequeno que dê vergonha não fazer. Cinco minutos contam.',
  'Deixe a ferramenta à vista. Tênis na porta, livro no travesseiro, celular longe.',
  'Quatro hábitos bem apertados valem mais que doze frouxos.',
  'Foco curto se faz com tomate. Foco longo muda a câmara inteira. Passe dos 25 minutos e veja.',
  'Não espere vontade. A mão começa e a vontade vem atrás, atrasada como sempre.',
  'Anote o que foi difícil. Com três anotações você já sabe onde a linha arrebenta.',
  'Descansar também é ponto. Quem não descansa costura torto.',
  'Faça a tarefa mais feia primeiro. O resto do dia fica bonito por comparação.',
  'Respire antes de recomeçar. Quatro tempos para dentro, seis para fora.',
  'Um dia completo acende tudo. Mas meia luz ainda é luz.',
];
