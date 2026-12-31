// "Meu monstro": trocar peças e tingir. Comprar e ver conjuntos ficam em shop.js.
import * as R from '../core/rules.js';
import { icon } from '../art/icons.js';
import { SLOTS, PARTS, PART, MONSTERS, DYES, KIND_NAME, lookOf, partThumb } from '../art/monster.js';
import { t } from '../core/i18n.js';
import { esc, toast } from './dom.js';
import { play } from './sound.js';
import { lab } from './lab.js';
import { spinControls, whenReady } from './spin.js';

export const partName = (p) => `${t(KIND_NAME[p.kind])} · ${t(MONSTERS[p.monster].name)}`;
export const partRank = (p) => `${t(R.TIERS[p.tier].name)} · ${t(R.SCIENCES[p.sci].name)}`;
export const coins = (n) => `<span class="cost">${icon('ficha')}${n}</span>`;
export const views = (now) => `<div class="seg views" role="group" aria-label="${t('Loja ou montagem')}">${[['loja', 'Loja'], ['montar', 'Meu monstro']].map(([id, name]) => `<button data-act="view" data-view="${id}" aria-pressed="${id === now}">${t(name)}</button>`).join('')}</div>`;

/** Um quadro por peça, com preço ou situação. `on` diz se está em uso. */
export function partTile(app, p, { flip = false, on = false, sel = false, title = t(MONSTERS[p.monster].name), deal = null, w } = {}) {
  const st = R.partStatus(app.store.docs, p, deal, w), state = st.state === 'owned' ? (on ? t('Em uso') : t('Sua')) : null;
  return `<button class="part ${st.state}${on ? ' on' : ''}${app.ui.busy === p.id ? ' busy' : ''}" data-key="${p.id}" data-act="part" data-id="${p.id}" aria-pressed="${sel}" aria-label="${esc(`${title}, ${t(R.TIERS[p.tier].name)}, ${state || t('custa {0} moedas', st.cost)}`)}">${partThumb(p.id, { flip })}<b>${esc(title)}</b><small>${state || coins(st.cost)}</small></button>`;
}

/** A barra que aparece ao tocar numa peça: o que ela é, comprar e o caminho para o conjunto (ou para provar). */
export function partBar(app, p, { inSet = false, deal = null, w } = {}) {
  const st = R.partStatus(app.store.docs, p, deal, w), on = Object.values(lookOf(app.store.docs)).some((x) => x.v === p.id);
  return `<div class="craft" data-key="craft"><div><b>${esc(partName(p))}</b><small>${partRank(p)}${st.state === 'owned' ? ` · ${on ? t('Em uso') : t('Sua')}` : ''}</small></div><button class="x" data-act="untry" aria-label="${t('Fechar')}">${icon('fechar')}</button>
    ${st.state === 'poor' ? `<p>${t('Faltam {0} moedas. Elas vêm de hábitos, tarefas e foco.', st.missing)}</p>` : ''}${st.state === 'ready' ? `<button class="btn" data-act="craft">${t('Comprar')} ${coins(st.cost)}</button>` : ''}
    ${inSet ? `<button class="btn paper" data-act="try-on">${st.state === 'owned' ? t('Usar') : t('Experimentar')}</button>` : `<button class="btn paper" data-act="see-set" data-id="${p.monster}">${icon('conjunto')}${t('Ver conjunto')}</button>`}</div>`;
}

const partsFor = (kind) => PARTS.filter((p) => p.kind === kind).sort((a, b) => a.tier - b.tier);

export function workshop(app) {
  const { store: { docs }, ui } = app, w = R.wallet(docs), slot = ui.slot, S = SLOTS[slot], look = lookOf(docs), deal = app.deal();
  const picked = ui.picked && PART[ui.picked], trying = picked && !R.owns(docs, picked), shown = trying ? { ...look, [slot]: { v: picked.id, dye: null } } : look;
  const list = partsFor(S.kind), mine = list.filter((p) => R.owns(docs, p)), rest = list.filter((p) => !R.owns(docs, p));
  const tile = (p) => partTile(app, p, { flip: !!S.flip, on: look[slot].v === p.id, sel: trying ? picked.id === p.id : look[slot].v === p.id, deal, w });
  const dye = look[slot].dye, next = DYES.find((d) => d.level > w.level);
  return lab(app, { look: shown, pose: ui.pose, charge: 0.85, name: app.monsterName(), spin: ui.spin, frame: ui.frame, extra: `${spinControls(app, shown)}${trying ? `<span class="trying">${t('Prévia')}</span>` : ''}` }) + `<section class="panel bench">
    ${views('montar')}
    <div class="slots" role="tablist" aria-label="${t('Parte do corpo')}">${Object.entries(SLOTS).map(([k, s]) => `<button role="tab" aria-selected="${k === slot}" data-act="slot" data-slot="${k}" aria-label="${t(s.name)}">${t(s.short || s.name)}</button>`).join('')}</div>
    <div class="dyes" role="group" aria-label="${t('Tinta da peça')}"><span>${t('Tinta')}</span>${DYES.map((d) => {
      const locked = w.level < d.level;
      return `<button data-act="dye" data-dye="${d.id || ''}" style="--c:${d.id || MONSTERS[PART[look[slot].v].monster].main}" class="${locked ? 'locked' : ''}${d.id ? '' : ' natural'}${ui.busy && ui.busy === (d.id || 'natural') ? ' busy' : ''}" aria-pressed="${dye === d.id}" title="${t(d.name)}${locked ? ` (${t('Nível {0}', d.level)})` : ''}" aria-label="${t(d.name)}${locked ? `, ${t('libera no nível {0}', d.level)}` : ''}">${locked ? `<small>${d.level}</small>` : ''}</button>`;
    }).join('')}</div>
    ${next ? `<p class="hint dye-next">${t('Próxima tinta no nível {0}: {1}.', next.level, t(next.name))}</p>` : ''}
    <div class="head"><h2>${t('Suas peças')}</h2><small>${mine.length}</small></div><div class="parts">${mine.map(tile).join('')}</div>
    ${rest.length ? `<div class="head"><h2>${t('Para comprar')}</h2><small>${rest.length}</small></div><div class="parts">${rest.map(tile).join('')}</div>` : ''}
    ${picked ? partBar(app, picked, { deal, w }) : ''}
    <button class="btn paper wide mix" data-act="shuffle">${icon('dado')}${t('Montar ao acaso')}</button>
  </section>`;
}

export const equip = (slot, id, dye = null) => ({ doc: 'profile', key: `slot_${slot}`, value: { v: id, dye } });

export const workshopActions = {
  slot: (app, d) => { app.ui.slot = d.slot; app.ui.picked = null; app.render(); },
  /** Tocar numa peça: na montagem, veste (se já é sua) ou mostra como fica; no conjunto, só abre a barra. */
  part: (app, d) => {
    const { docs } = app.store, { slot, set, picked } = app.ui, look = lookOf(docs), mine = R.owns(docs, PART[d.id]);
    if (set) { app.ui.picked = picked === d.id ? null : d.id; return app.render(); }
    if (picked === d.id && !mine) { app.ui.picked = null; return app.render(); }
    whenReady(app, { ...look, [slot]: { v: d.id, dye: null } }, () => {
      app.ui.picked = d.id;
      if (!mine || look[slot].v === d.id) return app.render();
      play('lever');
      app.store.apply([equip(slot, d.id)]);
      app.react('jolt', '', 450);
    }, { slot, mark: d.id });
  },
  untry: (app) => { app.ui.picked = null; app.render(); },
  dye: (app, d) => {
    const { slot } = app.ui, dye = DYES.find((x) => (x.id || '') === d.dye), look = lookOf(app.store.docs);
    if (R.wallet(app.store.docs).level < dye.level) return toast(t('A tinta {0} libera no nível {1}.', t(dye.name), dye.level));
    whenReady(app, { ...look, [slot]: { ...look[slot], dye: dye.id } }, () => { app.ui.picked = null; app.store.apply([equip(slot, look[slot].v, dye.id)]); }, { slot, mark: dye.id || 'natural' });
  },
  shuffle: (app) => {
    const { docs } = app.store, w = R.wallet(docs), any = (l) => l[Math.floor(Math.random() * l.length)];
    const look = Object.fromEntries(Object.entries(SLOTS).map(([slot, s]) => [slot, { v: any(partsFor(s.kind).filter((p) => R.owns(docs, p))).id, dye: Math.random() < 0.3 ? any(DYES.filter((d) => d.level <= w.level)).id : null }]));
    whenReady(app, look, () => {
      app.ui.picked = null;
      play('zap');
      app.store.apply(Object.entries(look).map(([slot, x]) => equip(slot, x.v, x.dye)));
      app.react('jolt', '', 650);
    });
  },
  equip: (app, d) => {
    const s = d.slot;
    app.store.apply([equip(s, d.part)]);
    app.toShop({ view: 'montar', set: null, slot: s, picked: null });
    app.closeCelebration();
    app.react('jolt', '', 700);
  },
};
