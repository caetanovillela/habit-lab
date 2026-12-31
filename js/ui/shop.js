// Loja: a vitrine dos conjuntos, a página de cada um, a oferta do dia e a peça surpresa.
import * as R from '../core/rules.js';
import { icon } from '../art/icons.js';
import { SLOTS, PARTS, PART, MONSTERS, lookOf, setOf, starterLook, cardUrl } from '../art/monster.js';
import { t } from '../core/i18n.js';
import { esc, toast, confirmBox } from './dom.js';
import { play } from './sound.js';
import { lab } from './lab.js';
import { spinControls, resetSpin } from './spin.js';
import { workshop, partTile, partBar, partRank, views, coins, equip } from './workshop.js';

const SETS = Object.keys(MONSTERS);
/** O conjunto em oferta hoje. */
export const dealToday = (day) => R.dealOf(day, SETS.filter((id) => MONSTERS[id].tier > 0 && MONSTERS[id].tier < 5));
const PLURAL = { 0: 'Do começo', 1: 'Comuns', 2: 'Incomuns', 3: 'Raros', 4: 'Lendários', 5: 'Único' };
const wearing = (docs, id) => Object.values(lookOf(docs)).every((x) => PART[x.v].monster === id);

const portrait = (id, lazy = true) => `<img src="${cardUrl(id)}" alt=""${lazy ? ' loading="lazy" fetchpriority="low"' : ''} width="270" height="552" draggable="false">`;
function card(app, id, deal, w) {
  const m = MONSTERS[id], st = R.setStatus(app.store.docs, setOf(id), deal, w), sale = id === deal && st.state !== 'owned';
  const foot = st.state === 'owned' ? `<span class="has">${icon('check')}${t('Completo')}</span>` : coins(st.cost);
  return `<button class="skin ${st.state}" data-key="k-${id}" data-act="see-set" data-id="${id}" aria-label="${esc(`${t(m.name)}, ${t(R.TIERS[m.tier].name)}, ${st.state === 'owned' ? t('Completo') : t('custa {0} moedas', st.cost)}`)}">${portrait(id)}${sale ? `<i class="sale">−${R.DEAL * 100}%</i>` : ''}<b>${esc(t(m.name))}</b><small>${foot}${st.have && st.state !== 'owned' ? `<span>${st.have}/4</span>` : ''}</small></button>`;
}

function front(app) {
  const { store: { docs }, ui, today } = app, w = R.wallet(docs), deal = app.deal(), now = ui.filter || 'todas';
  const fits = (id) => now === 'todas' ? MONSTERS[id].tier > 0 : now === 'minhas' ? setOf(id).some((p) => R.owns(docs, p)) : MONSTERS[id].tier > 0 && MONSTERS[id].sci === now;
  const list = SETS.filter(fits), st = R.setStatus(docs, setOf(deal), deal, w), box = R.surprise(docs, PARTS), have = PARTS.filter((p) => R.owns(docs, p)).length;
  const chips = [['todas', 'Todas'], ...R.SCI.map((s) => [s, R.SCIENCES[s].name]), ['minhas', 'Minhas']];
  return `<section class="page store-page">${views('loja')}
    <button class="deal" data-act="see-set" data-id="${deal}"><span><small>${t('Oferta do dia')}</small><b>${esc(t(MONSTERS[deal].name))}</b><em>${t(MONSTERS[deal].note)}</em>${st.state === 'owned' ? `<span class="has">${icon('check')}${t('Completo')}</span>` : `<span class="price">${coins(st.cost)}<s>${Math.round((st.full * (1 - (st.missing.length > 1 ? R.SET_OFF : 0))) / 5) * 5}</s><span>${t('até meia-noite')}</span></span>`}</span>${portrait(deal, false)}</button>
    <div class="chips" role="group" aria-label="${t('Filtrar')}">${chips.map(([id, name]) => `<button data-act="filter" data-id="${id}" aria-pressed="${id === now}">${R.SCIENCES[id] ? icon(id) : ''}${t(name)}</button>`).join('')}</div>
    ${Object.keys(R.TIERS).map((tier) => { const rows = list.filter((id) => MONSTERS[id].tier === Number(tier)); return rows.length ? `<section class="shelf tier-${tier}" data-key="tier-${tier}"><div class="head"><h2>${t(PLURAL[tier])}</h2>${Number(tier) ? `<small>${t('{0} moedas por peça', R.TIERS[tier].cost)}</small>` : ''}</div><div class="skins">${rows.map((id) => card(app, id, deal, w)).join('')}</div></section>` : ''; }).join('')}
    <div class="card box-card"><div><h2>${t('Peça surpresa')}</h2><p class="hint">${box.pool.length ? t('Uma peça sorteada entre as que faltam. Custa menos que escolher e nunca repete.') : t('Você já tem todas as peças do sorteio.')} ${t('{0} de {1} peças', have, PARTS.length)}.</p></div>${box.pool.length ? `<button class="btn" data-act="surprise"${w.balance < box.cost ? ' aria-disabled="true"' : ''}>${icon('dado')}${t('Sortear')} ${coins(box.cost)}</button>` : ''}</div>
  </section>`;
}

function setPage(app) {
  const { store: { docs }, ui } = app, id = ui.set, m = MONSTERS[id], parts = setOf(id), w = R.wallet(docs), deal = app.deal(), st = R.setStatus(docs, parts, deal, w), look = starterLook(id), worn = lookOf(docs);
  const buy = st.state === 'owned' ? `<button class="btn big wide" data-act="wear" data-id="${id}"${wearing(docs, id) ? ' disabled' : ''}>${wearing(docs, id) ? t('Em uso') : t('Vestir conjunto')}</button>`
    : `<button class="btn big wide" data-act="buy-set" data-id="${id}"${st.state === 'poor' ? ' aria-disabled="true"' : ''}>${st.have ? t('Completar conjunto') : t('Comprar conjunto')} ${coins(st.cost)}</button>
    <p class="hint center">${st.state === 'poor' ? t('Faltam {0} moedas. Elas vêm de hábitos, tarefas e foco.', st.short) : st.missing.length > 1 ? t('Levando tudo junto sai {0}% mais barato.', Math.round((1 - st.cost / st.full) * 100)) : t('Só falta uma peça.')}</p>`;
  return lab(app, { look, pose: ui.pose, charge: 1, spin: ui.spin, frame: ui.frame, extra: `<button class="nameplate" data-act="close-set">${icon('volta')}${ui.view === 'montar' ? t('Meu monstro') : t('Loja')}</button>${spinControls(app, look)}` }) + `<section class="panel bench set-page">
    <p class="kicker">${partRank(parts[0])}${id === deal && st.state !== 'owned' ? `<i class="sale">−${R.DEAL * 100}%</i>` : ''}</p><h1>${esc(t(m.name))}</h1><p class="lore">${t(m.note)}</p>
    ${buy}
    <div class="head"><h2>${t('Peças')}</h2><small>${t('{0} de {1}', st.have, 4)}</small></div>
    <div class="parts four">${parts.map((p) => partTile(app, p, { title: t({ head: 'Cabeça', torso: 'Tronco', arm: 'Braços', leg: 'Pernas' }[p.kind]), on: Object.values(worn).some((x) => x.v === p.id), sel: ui.picked === p.id, deal, w })).join('')}</div>
    ${ui.picked ? partBar(app, PART[ui.picked], { inSet: true, deal, w }) : ''}
  </section>`;
}

/** A tela da aba Loja e a classe dela: `store` é a vitrine; `shop` tem o palco (conjunto ou montagem). */
export const shopClass = (ui) => (ui.set || ui.view === 'montar' ? 'shop' : 'store');
export const shop = (app) => (app.ui.set ? setPage(app) : app.ui.view === 'montar' ? workshop(app) : front(app));

const slotOf = (p) => Object.keys(SLOTS).find((k) => SLOTS[k].kind === p.kind);
const bought = (parts, costs) => parts.map((p, i) => ({ doc: 'parts', key: p.id, value: { cost: costs[i], at: Date.now() } }));
const poor = (n) => toast(t('Faltam {0} moedas. Elas vêm de hábitos, tarefas e foco.', n));
function gain(app, part, cost) {
  play('zap');
  app.store.apply(bought([part], [cost]));
  app.celebrate({ type: 'part', part: part.id }, 0);
}
const scroller = () => { const m = document.querySelector('main'); return m && m.scrollHeight > m.clientHeight + 1 && getComputedStyle(m).overflowY !== 'visible' ? m : document.scrollingElement; };

function closeSet(app) {
  resetSpin(app);
  Object.assign(app.ui, { set: null, picked: app.ui.before || null, before: null });
  app.paint();
  scroller().scrollTop = app.ui.scroll || 0;
}
/** O botão "voltar" do celular fecha a página do conjunto em vez de sair do app. */
export const startShop = (app) => addEventListener('popstate', () => { if (app.ui.screen === 'shop' && app.ui.set) closeSet(app); });

export const shopActions = {
  view: (app, d) => { app.toShop({ view: d.view, set: null, picked: null }); scrollTo(0, 0); },
  filter: (app, d) => { app.ui.filter = d.id; app.render(); },
  'see-set': (app, d) => {
    Object.assign(app.ui, { scroll: scroller().scrollTop, before: app.ui.view === 'montar' ? app.ui.picked : null });
    history.pushState({ set: d.id }, '');
    app.toShop({ set: d.id, picked: null });
    scrollTo(0, 0);
  },
  'close-set': (app) => { if (history.state?.set) history.back(); else closeSet(app); },
  craft: (app) => {
    const p = PART[app.ui.picked], st = p && R.partStatus(app.store.docs, p, app.deal());
    if (st?.state === 'ready') gain(app, p, st.cost);
  },
  'buy-set': async (app, d) => {
    const st = () => R.setStatus(app.store.docs, setOf(d.id), app.deal()), s = st(), name = t(MONSTERS[d.id].name);
    if (s.state === 'owned') return;
    if (s.state === 'poor') return poor(s.short);
    if (!(await confirmBox({ title: t('Comprar {0}?', name), text: t('São {0} moedas. Sobram {1}.', s.cost, R.wallet(app.store.docs).balance - s.cost), ok: t('Comprar') }))) return;
    const now = st();
    if (now.state !== 'ready') return;
    play('zap');
    app.ui.picked = null;
    app.store.apply(bought(now.missing, now.costs));
    app.celebrate({ type: 'set', set: d.id }, 0);
  },
  wear: (app, d) => {
    play('lever');
    app.store.apply(Object.entries(starterLook(d.id)).map(([slot, x]) => equip(slot, x.v)));
    if (app.fx) { app.toShop({ view: 'montar', set: null, picked: null }); app.closeCelebration(); } else toast(t('{0} está vestido.', t(MONSTERS[d.id].name)));
    app.react('jolt', '', 700);
  },
  'try-on': (app) => {
    const p = PART[app.ui.picked], slot = slotOf(p), mine = R.owns(app.store.docs, p);
    if (mine) app.store.apply(Object.keys(SLOTS).filter((k) => SLOTS[k].kind === p.kind).map((k) => equip(k, p.id)));
    play('lever');
    app.toShop({ view: 'montar', set: null, slot, picked: p.id });
    scrollTo(0, 0);
  },
  surprise: (app) => {
    const { docs } = app.store, x = R.surprise(docs, PARTS), short = x.cost - R.wallet(docs).balance;
    if (!x.pool.length) return;
    if (short > 0) return poor(short);
    gain(app, x.pool[Math.floor(Math.random() * x.pool.length)], x.cost);
  },
};
