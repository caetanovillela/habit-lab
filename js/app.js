// Ponto de partida: junta dados, telas, conta e relógio.
import { firebaseConfig } from './config.js';
import { Store, local, GUEST } from './core/store.js';
import * as R from './core/rules.js';
import { icon } from './art/icons.js';
import { MONSTERS, PART, SLOTS, DYES, monsterHtml, lookOf, starterLook, partThumb } from './art/monster.js';
import { t, startLang } from './core/i18n.js';
import { syncPhotos } from './core/photos.js';
import { morph, esc, toast, confirmBox } from './ui/dom.js';
import { play } from './ui/sound.js';
import { startIdle } from './art/idle.js';
import { settle } from './art/entrance.js';
import { home, homeActions } from './ui/home.js';
import { taskActions } from './ui/tasks.js';
import { talk, guruActions, startGuru } from './ui/guru.js';
import { goalsView, goalTalk, goalActions, orderGoals, offerYear } from './ui/goals.js';
import { startSort } from './ui/sort.js';
import { workshopActions, partName, partRank } from './ui/workshop.js';
import { shop, shopActions, shopClass, startShop, dealToday } from './ui/shop.js';
import { spinActions, startSpin, resetSpin } from './ui/spin.js';
import { focus, focusActions, running, tick, startBreak } from './ui/focus.js';
import { progressView, progressActions, statBar, hours } from './ui/progress.js';
import { KINDS, focusChart } from './core/kinds.js';
import { welcome, loading, account, accountActions, statusText, photosIn, ownerPass } from './ui/account.js';
import { noticeActions, syncNotices, leaveNotices, remind } from './ui/notices.js';
import { blockActions } from './ui/block.js';
import { friendsView, friendActions, syncFriends, callCard, invited, useInvite } from './ui/friends.js';

const root = document.getElementById('app');
const SCREENS = { home, focus, shop, progress: progressView, goals: goalsView, account, friends: friendsView };
const NAV = [['home', 'hoje', 'Hoje'], ['focus', 'foco', 'Foco'], ['shop', 'loja', 'Loja'], ['progress', 'registro', 'Progresso'], ['account', 'conta', 'Conta']];

const app = {
  store: new Store(),
  cloud: null,
  email: local.get('session')?.email,
  installer: null,
  today: R.dayKey(),
  ui: { screen: 'home', day: R.dayKey(), view: 'loja', set: null, slot: 'head', picked: null, busy: '', pose: '', say: '', frame: 0, spin: false },

  monsterName() { const p = this.store.docs.profile; return p.name?.v || t(MONSTERS[p.starter?.v]?.name || 'Monstro'); },

  deal() { return dealToday(this.today); },
  /** Abre a aba Loja num ponto dela: a vitrine, a página de um conjunto (`set`) ou a montagem (`view: 'montar'`). */
  toShop(where) { resetSpin(this); Object.assign(this.ui, { screen: 'shop', busy: '', pose: '', say: '' }, where); this.render(); },

  mode() {
    const { store, ui } = this;
    if (!store.space) return 'welcome';
    if (store.docs.profile.starter) return ui.talk?.again || ui.meta ? 'talk' : 'main';
    if (store.space !== GUEST && !store.ready) return 'loading'; // a conta pode já ter um monstro na nuvem
    return 'talk';
  },

  // ---------- desenho ----------
  render() {
    if (this.queued) return;
    this.queued = true;
    queueMicrotask(() => { this.queued = false; this.paint(); });
  },

  paint() {
    if (this.held) return; // alguém está arrastando uma linha
    const mode = this.mode();
    document.body.dataset.mode = mode;
    document.body.dataset.screen = mode === 'main' ? this.ui.screen : mode;
    if (mode !== 'main') { morph(root, `<main class="screen ${mode}">${{ welcome, loading, talk: this.ui.meta ? goalTalk : talk }[mode](this)}</main>`); return settle(); }
    const w = R.wallet(this.store.docs), run = running(this), cls = this.ui.screen === 'shop' ? shopClass(this.ui) : this.ui.screen;
    morph(root, `<header class="hud">
        <button class="lvl" data-act="go" data-to="progress" aria-label="${t('Nível {0}, {1} de {2} de experiência', w.level, w.levelXp, w.levelSize)}"><span><b>${t('Nível {0}', w.level)}</b><i><u style="width:${(w.levelXp / w.levelSize) * 100}%"></u></i></span></button>
        <button class="ess" data-act="go" data-to="shop" title="${t('Moedas')}">${icon('ficha')}<b>${w.balance}</b><span class="sr"> ${t('moedas')}</span></button>
        ${this.store.space === GUEST ? '' : `<button class="cloud ${this.store.status}" data-act="go" data-to="account" title="${esc(statusText(this))}" aria-label="${esc(statusText(this))}">${icon('nuvem')}</button>`}
      </header>
      <main class="screen ${cls}" data-key="s-${cls}">${SCREENS[this.ui.screen](this)}</main>
      <nav aria-label="${t('Seções')}"><img class="brand" src="art/logo.svg" alt="Habit Lab" width="1899" height="1232" draggable="false">${NAV.map(([id, ic, name]) => `<button data-act="go" data-to="${id}"${this.ui.screen === id || (id === 'progress' && this.ui.screen === 'goals') || (id === 'focus' && this.ui.screen === 'friends') ? ' aria-current="page"' : ''}>${icon(ic)}<span>${id === 'focus' && run ? run.text : t(name)}</span></button>`).join('')}</nav>${callCard(this)}`);
    document.title = run && run.paused == null ? `${run.text} · Habit Lab` : 'Habit Lab';
    if (this.fx) this.paintFx();
    settle();
  },

  /** Reação curta do monstro: pose e legenda por um instante. */
  react(pose, say = '', ms = 2600) {
    Object.assign(this.ui, { pose, say });
    clearTimeout(this.reacting);
    this.reacting = setTimeout(() => { Object.assign(this.ui, { pose: '', say: '' }); this.render(); }, ms);
    this.render();
  },

  // ---------- celebrações ----------
  queue: [],
  celebrate(item, delay = 0) { setTimeout(() => { this.queue.push(item); if (!this.fx) this.nextFx(); }, delay); },
  nextFx() {
    this.fx = this.queue.shift() || null;
    const d = document.getElementById('fx');
    if (!this.fx) { if (d.open) d.close(); return this.render(); }
    this.paintFx();
    if (!d.open) d.showModal();
    play(/part|set/.test(this.fx.type) ? 'zap' : 'win');
  },
  closeCelebration() { this.fx = null; this.nextFx(); },
  paintFx() {
    const f = this.fx, { docs } = this.store, name = esc(this.monsterName());
    const go = () => `<button class="btn paper go" data-act="fx-close" autofocus>${t('Continuar')}${icon('seta')}</button>`;
    const levelUp = (n) => { const dye = DYES.find((x) => x.level === n && x.id); return statBar(t('Nível'), n) + (dye ? `<p class="unlock"><i class="drop" style="--c:${dye.id}"></i>${t('Tinta nova: {0}. Está em Meu monstro.', t(dye.name))}</p>` : ''); };
    const coin = (n) => `<span class="cost">${icon('ficha')}+${n}</span>`;
    let html;
    if (f.type === 'part') {
      const p = PART[f.part], slots = Object.keys(SLOTS).filter((s) => SLOTS[s].kind === p.kind);
      html = `<div class="fx-part"><h2>${t('Peça nova')}</h2><div class="tray">${partThumb(p.id, { big: true })}</div><p><b>${esc(partName(p))}</b><br>${partRank(p)}</p><p class="note">${t(MONSTERS[p.monster].note)}</p><div class="row center">${slots.map((s) => `<button class="btn" data-act="equip" data-slot="${s}" data-part="${p.id}">${slots.length > 1 ? t(SLOTS[s].name) : t('Usar agora')}</button>`).join('')}<button class="btn quiet" data-act="fx-close">${t('Guardar')}</button></div></div>`;
    } else if (f.type === 'set') {
      const m = MONSTERS[f.set];
      html = `<div class="victory"><div class="monster" data-pose="rise">${monsterHtml(starterLook(f.set))}</div><div class="v-side"><h2>${t('Conjunto novo')}</h2><p><b>${esc(t(m.name))}</b><br>${t(m.note)}</p><div class="row"><button class="btn paper" data-act="fx-close">${t('Guardar')}</button><button class="btn go" data-act="wear" data-id="${f.set}">${t('Vestir agora')}</button></div></div></div>`;
    } else {
      const day = f.type === 'day' && R.dayProgress(docs, f.day);
      const body = f.type === 'day' ? statBar(t('Hábitos'), `${day.done}/${day.due}`) + statBar(t('Bônus'), coin(R.PERFECT_BONUS))
        : f.type === 'focus' ? statBar(t('Minutos'), f.min) + statBar(t('Moedas'), coin(R.focusReward(f.min))) + (f.kind && f.kind !== 'livre' ? statBar(t('{0} em 7 dias', t(KINDS[f.kind].name)), hours(focusChart(docs, this.today, 'week', f.kind).total)) : '') + (f.names?.length ? `<p class="unlock">${esc(t('Com {0}.', f.names.join(', ')))}</p>` : '') + (f.marked ? `<p class="unlock">${esc(t('"{0}" marcado.', f.marked))}</p>` : '')  : f.type === 'goal' ? `<p class="unlock">${esc(f.text)}</p>` : '';
      html = `<div class="victory"><div class="monster" data-pose="rise">${monsterHtml(lookOf(docs))}</div><div class="v-side"><h2>${t({ day: 'Dia completo', focus: 'Foco completo', level: 'Nível novo', goal: 'Meta alcançada' }[f.type])}</h2><p>${t({ day: '{0} está de pé.', focus: '{0} saiu da câmara mais forte.', level: '{0} ficou mais forte.', goal: '{0} viu você chegar lá.' }[f.type], name)}</p>${body}${f.level ? levelUp(f.level) : ''}<div class="row">${f.type === 'focus' ? `<button class="btn" data-act="fx-break">${t('Pausa de 5 min')}</button>` : ''}${go()}</div></div></div>`;
    }
    morph(document.getElementById('fx'), html);
    settle();
  },

  // ---------- entrada e saída ----------
  enter(space, email) {
    this.email = email;
    local.set('session', { space, email });
    Object.assign(this.ui, { screen: 'home', day: this.today, talk: null, meta: null, view: 'loja', set: null, picked: null });
    if (this.store.space !== space) this.store.open(space);
    if (space !== GUEST && this.cloud?.auth) this.store.attach(this.cloud);
    this.render();
  },
  /** O foco começou, parou ou acabou. */
  ran() { syncFriends(this); },
  leave() { leaveNotices(); local.del('session'); this.email = null; this.store.close(); this.ui.talk = this.ui.meta = null; this.render(); },

  onUser(user) {
    if (user) ownerPass(this, user);
    if (!user) { if (this.store.space && this.store.space !== GUEST) { this.leave(); toast(t('Sua sessão terminou. Entre de novo para continuar.')); } return; }
    if (this.store.space === user.uid) { this.email = user.email; this.store.attach(this.cloud); return this.render(); }
    const guest = local.get(`data:${GUEST}`), hasGuest = !!guest?.profile?.starter, how = this.arriving;
    this.arriving = null;
    if (!how && this.store.space === GUEST) return; // visitante por escolha: não troca de conta sozinho
    this.enter(user.uid, user.email);
    if (!hasGuest) return;
    if (how === 'up') { this.store.absorb(guest); local.del(`data:${GUEST}`); toast(t('Conta criada. Seu progresso de visitante veio junto.')); } else this.guestToMerge = guest;
  },
  async offerMerge() {
    const guest = this.guestToMerge;
    this.guestToMerge = null;
    if (!(await confirmBox({ title: t('Juntar o progresso de visitante?'), text: t('Você usou o app sem conta neste aparelho. Posso somar aqueles hábitos, moedas e peças a esta conta.'), ok: t('Juntar'), cancel: t('Agora não') }))) return;
    const { profile, ...rest } = guest;
    this.store.absorb(this.store.docs.profile.starter ? rest : guest);
    local.del(`data:${GUEST}`);
  },
};

// ---------- eventos ----------
const actions = {
  ...homeActions, ...taskActions, ...goalActions, ...guruActions, ...workshopActions, ...shopActions, ...spinActions, ...focusActions, ...progressActions, ...accountActions, ...noticeActions, ...blockActions, ...friendActions,
  go: (a, d) => { resetSpin(a); Object.assign(a.ui, { screen: d.to, view: d.view || 'loja', set: null, picked: null, sorting: false, busy: '', pose: '', say: '' }); if (d.to === 'home') a.ui.day = a.today; a.render(); scrollTo(0, 0); },
  'fx-close': (a) => a.closeCelebration(),
  'fx-break': (a) => { startBreak(a); a.ui.screen = 'focus'; a.closeCelebration(); },
};
addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el) actions[el.dataset.act]?.(app, el.dataset, el); });
addEventListener('input', (e) => { const n = e.target.dataset?.input; if (n) actions[n]?.(app, e.target.dataset, e.target); });
addEventListener('submit', (e) => { const n = e.target.dataset.submit; if (n) { e.preventDefault(); actions[n](app, new FormData(e.target), e.target); } });
document.getElementById('fx').addEventListener('cancel', (e) => { e.preventDefault(); app.closeCelebration(); });

// Dica dos gráficos, por mouse ou toque.
const tip = document.getElementById('tip');
const showTip = (e) => {
  const el = e.target.closest?.('[data-tip]');
  tip.hidden = !el;
  if (!el) return;
  tip.textContent = el.dataset.tip;
  const r = el.getBoundingClientRect(), w = tip.offsetWidth;
  tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
  tip.style.top = `${Math.max(8, r.top - tip.offsetHeight - 8)}px`;
};
addEventListener('pointerover', showTip);
addEventListener('pointerdown', showTip);
addEventListener('scroll', () => { tip.hidden = true; }, true);

app.store.subscribe(() => {
  if (app.guestToMerge && app.store.ready) app.offerMerge();
  if (app.store.stored === false && !app.warned) { app.warned = true; toast(t('Este navegador não está deixando salvar. O progresso some ao fechar a aba.'), 'bad'); }
  if (app.store.ready) syncPhotos(app, local, photosIn(app));
  syncNotices(app);
  syncFriends(app);
  app.render();
});
addEventListener('storage', (e) => { if (e.key === `habitlab:data:${app.store.space}` && e.newValue) app.store.fromOtherTab(JSON.parse(e.newValue)); else if (e.key?.startsWith('habitlab:focus:')) app.render(); });
addEventListener('online', () => app.store.queuePush(0));
addEventListener('offline', () => app.store.cloud && app.store.setStatus('offline'));
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); app.installer = e; app.render(); });

function beat() {
  const now = R.dayKey();
  if (now !== app.today) { if (app.ui.day === app.today) app.ui.day = now; app.today = now; app.render(); }
  tick(app);
  if (app.mode() === 'main') { remind(app); useInvite(app); }
  if (app.store.space && (running(app) || app.ui.meta?.when === 'noite')) app.render(); // o relógio do foco e o da virada
  if (app.store.space && !document.hidden) offerYear(app);
}
setInterval(beat, 500);
document.documentElement.dataset.motion = local.get('motion', true) ? 'on' : 'off';
startIdle();
startSpin(app);
startShop(app);
startGuru();
startSort(app, (name, ids) => orderGoals(app, ids));
document.addEventListener('tinta', () => { app.render(); if (app.fx) app.paintFx(); settle(); }); // uma cor ficou pronta
document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); });

// Endereços que abrem numa tela: #home e #focus vêm dos avisos; #amigo=CODIGO, do convite de um amigo.
function follow(hash) {
  if (/^amigo=/i.test(hash)) invited(hash);
  else if (Object.hasOwn(SCREENS, hash) && app.mode() === 'main') { Object.assign(app.ui, { screen: hash, day: app.today }); app.render(); }
}
const followHash = () => { const h = location.hash.slice(1); if (h) { history.replaceState(null, '', location.pathname + location.search); follow(h); } };
addEventListener('hashchange', followHash);
navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data?.go) follow(e.data.go); });

// ---------- partida ----------
await startLang();
const session = local.get('session');
if (session?.space) app.store.open(session.space);
if (session?.space && session.space !== GUEST && !firebaseConfig) app.store.close();
followHash();
app.paint();

try { sessionStorage.removeItem('retry'); } catch { /* sem sessionStorage */ } // abriu: zera as tentativas do index.html

if (firebaseConfig) {
  app.cloudReady = import('./core/cloud.js').then(async ({ Cloud }) => { const c = new Cloud(firebaseConfig); app.cloud = c; await c.init((u) => app.onUser(u)); })
    .catch((e) => { console.warn('Firebase indisponível', e); if (app.store.space && app.store.space !== GUEST) app.store.setStatus(navigator.onLine ? 'error' : 'offline'); });
}
if ('serviceWorker' in navigator && !/^(localhost|127\.)/.test(location.hostname)) {
  // Versão nova pronta logo depois de abrir, antes de qualquer toque: recarrega já nela. Senão, fica para a próxima abertura.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (performance.now() < 20000 && !navigator.userActivation?.hasBeenActive) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Modo sem internet indisponível', e));
  if (!navigator.connection?.saveData) navigator.serviceWorker.ready.then((reg) => setTimeout(() => reg.active.postMessage({ resto: [...new Set([...Object.keys(app.store.docs?.parts || {}).map((id) => PART[id]?.monster), ...(app.store.docs ? Object.values(lookOf(app.store.docs)).map((x) => PART[x.v].monster) : [])])].filter(Boolean) }), 4000)); // guarda o que a pessoa usa sem disputar com a abertura
}
if (/^(localhost|127\.)/.test(location.hostname)) window.habitlab = app; // facilita testar em desenvolvimento
