// Mesa de montagem: trocar peças, fabricar e tingir.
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
const partsFor = (kind) => PARTS.filter((p) => p.kind === kind).sort((a, b) => a.tier - b.tier); // primeiro as que liberam antes
const cost = (sci, n) => `<span class="cost ${sci}">${icon(sci)}${n}</span>`;

export function workshop(app) {
  const { store: { docs }, ui } = app, w = R.wallet(docs), slot = ui.slot, S = SLOTS[slot], look = lookOf(docs);
  const trying = ui.preview && PART[ui.preview], shown = trying ? { ...look, [slot]: { v: ui.preview, dye: null } } : look;
  const have = PARTS.filter((p) => R.owns(docs, p.id)).length;

  const tiles = partsFor(S.kind).map((p) => {
    const st = R.partStatus(docs, p, w), on = look[slot].v === p.id, sel = ui.preview === p.id;
    const foot = st.state === 'owned' ? (on ? t('Em uso') : t('Sua')) : st.state === 'level' ? `${icon('cadeado')}${t('Nível {0}', st.need)}` : cost(p.sci, st.cost);
    return `<button class="part ${p.sci} ${st.state}${on ? ' on' : ''}" data-key="${p.id}" data-act="part" data-id="${p.id}" aria-pressed="${sel || (on && !trying)}" aria-label="${esc(`${t(MONSTERS[p.monster].name)}, ${t(R.TIERS[p.tier].name)}, ${st.state === 'owned' ? (on ? t('Em uso') : t('Sua')) : st.state === 'level' ? t('libera no nível {0}', st.need) : t('custa {0} de {1}', st.cost, t(R.SCIENCES[p.sci].essence))}`)}">${partThumb(p.id, { flip: !!S.flip })}<b>${esc(t(MONSTERS[p.monster].name))}</b><small>${foot}</small></button>`;
  }).join('');

  let bar = '';
  if (trying) {
    const p = trying, st = R.partStatus(docs, p, w), ess = t(R.SCIENCES[p.sci].essence);
    bar = `<div class="craft" data-key="craft"><div><b>${esc(partName(p))}</b><small>${partRank(p)}</small></div>${st.state === 'ready' ? `<button class="btn" data-act="craft">${t('Fabricar')} ${cost(p.sci, st.cost)}</button>` : `<p>${st.state === 'level' ? t('Libera no nível {0}. Você está no {1}.', st.need, w.level) : t('Faltam {0} de {1}. Cumpra hábitos de {2} ou use o foco.', st.missing, ess, t(R.SCIENCES[p.sci].name))}</p>`}<button class="btn quiet slim" data-act="untry">${t('Cancelar')}</button><p class="note">${t(MONSTERS[p.monster].note)}</p></div>`;
  }

  const dye = look[slot].dye;
  return lab(app, { look: shown, pose: ui.pose, charge: 0.85, name: app.monsterName(), spin: true, frame: ui.frame, extra: `${spinControls(app, shown)}${trying ? `<span class="trying">${t('Prévia')}</span>` : ''}` }) + `<section class="panel bench">
    <div class="slots" role="tablist" aria-label="${t('Parte do corpo')}">${Object.entries(SLOTS).map(([k, s]) => `<button role="tab" aria-selected="${k === slot}" data-act="slot" data-slot="${k}" aria-label="${t(s.name)}">${t(s.short || s.name)}</button>`).join('')}</div>
    <div class="dyes" role="group" aria-label="${t('Tinta da peça')}"><span>${t('Tinta')}</span>${DYES.map((d) => {
      const locked = w.level < d.level;
      return `<button data-act="dye" data-dye="${d.id || ''}" style="--c:${d.id || MONSTERS[PART[look[slot].v].monster].main}" class="${locked ? 'locked' : ''}${d.id ? '' : ' natural'}" aria-pressed="${dye === d.id}" title="${t(d.name)}${locked ? ` (${t('Nível {0}', d.level)})` : ''}" aria-label="${t(d.name)}${locked ? `, ${t('libera no nível {0}', d.level)}` : ''}">${locked ? icon('cadeado') : ''}</button>`;
    }).join('')}</div>
    <div class="parts">${tiles}</div>${bar}
    <div class="head"><h2>${t('Peça surpresa')}</h2><small>${t('{0} de {1} peças', have, PARTS.length)}</small></div>
    <p class="hint">${t('Uma peça sorteada da ciência escolhida. Custa menos que escolher e nunca repete.')}</p>
    <div class="exps">${R.SCI.map((s) => {
      const x = R.experiment(docs, PARTS, s, w), all = PARTS.filter((p) => p.sci === s).every((p) => R.owns(docs, p.id));
      return `<button class="exp ${s}" data-act="experiment" data-sci="${s}"${!x.pool.length || w.balance[s] < x.cost ? ' aria-disabled="true"' : ''}>${icon(s, 'big')}<b>${t(R.SCIENCES[s].name)}</b>${x.pool.length ? cost(s, x.cost) : `<small>${all ? t('Completa') : t('Suba de nível')}</small>`}</button>`;
    }).join('')}</div>
    <button class="btn paper wide" data-act="shuffle">${icon('dado')}${t('Montar ao acaso')}</button>
  </section>`;
}

const equip = (slot, id, dye = null) => ({ doc: 'profile', key: `slot_${slot}`, value: { v: id, dye } });

function gain(app, part, price, slot) {
  play('zap');
  app.store.apply([{ doc: 'parts', key: part.id, value: { cost: price, sci: part.sci, at: Date.now() } }]);
  app.ui.preview = null;
  app.celebrate({ type: 'part', part: part.id, slot }, 0);
}

export const workshopActions = {
  slot: (app, d) => { app.ui.slot = d.slot; app.ui.preview = null; app.render(); },
  part: (app, d) => {
    const { docs } = app.store, { slot } = app.ui, look = lookOf(docs);
    whenReady(app, { ...look, [slot]: { v: d.id, dye: null } }, () => {
      if (!R.owns(docs, d.id)) { app.ui.preview = app.ui.preview === d.id ? null : d.id; app.render(); return; }
      app.ui.preview = null;
      if (look[slot].v === d.id) return app.render();
      play('lever');
      app.store.apply([equip(slot, d.id)]);
      app.react('jolt', '', 450);
    });
  },
  untry: (app) => { app.ui.preview = null; app.render(); },
  craft: (app) => {
    const p = PART[app.ui.preview], st = p && R.partStatus(app.store.docs, p);
    if (st?.state === 'ready') gain(app, p, st.cost, app.ui.slot);
  },
  experiment: (app, d) => {
    const w = R.wallet(app.store.docs), x = R.experiment(app.store.docs, PARTS, d.sci, w), s = R.SCIENCES[d.sci];
    if (!x.pool.length) return toast(t('Nenhuma peça de {0} disponível agora.', t(s.name)));
    if (w.balance[d.sci] < x.cost) return toast(t('Faltam {0} de {1}. Cumpra hábitos de {2} ou use o foco.', x.cost - w.balance[d.sci], t(s.essence), t(s.name)));
    const p = x.pool[Math.floor(Math.random() * x.pool.length)];
    gain(app, p, x.cost, Object.keys(SLOTS).find((k) => SLOTS[k].kind === p.kind));
  },
  dye: (app, d) => {
    const { slot } = app.ui, dye = DYES.find((x) => (x.id || '') === d.dye), look = lookOf(app.store.docs);
    if (R.wallet(app.store.docs).level < dye.level) return toast(t('A tinta {0} libera no nível {1}.', t(dye.name), dye.level));
    whenReady(app, { ...look, [slot]: { ...look[slot], dye: dye.id } }, () => { app.ui.preview = null; app.store.apply([equip(slot, look[slot].v, dye.id)]); });
  },
  shuffle: (app) => {
    const { docs } = app.store, w = R.wallet(docs), any = (l) => l[Math.floor(Math.random() * l.length)];
    const look = Object.fromEntries(Object.entries(SLOTS).map(([slot, s]) => [slot, { v: any(partsFor(s.kind).filter((p) => R.owns(docs, p.id))).id, dye: Math.random() < 0.3 ? any(DYES.filter((d) => d.level <= w.level)).id : null }]));
    whenReady(app, look, () => {
      app.ui.preview = null;
      play('zap');
      app.store.apply(Object.entries(look).map(([slot, x]) => equip(slot, x.v, x.dye)));
      app.react('jolt', '', 650);
    });
  },
  equip: (app, d) => {
    const s = d.slot;
    app.store.apply([equip(s, d.part)]);
    Object.assign(app.ui, { screen: 'workshop', slot: s });
    app.closeCelebration();
    app.react('jolt', '', 700);
  },
};
