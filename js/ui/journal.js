// Registros de um hábito: fotos, anotações e, se a pessoa quiser, uma medida que vira gráfico.
import * as R from '../core/rules.js';
import { t, dateShort, dateLong, locale } from '../core/i18n.js';
import { newId } from '../core/state.js';
import { shrink, writePhoto, photoUrl, dropPhoto } from '../core/photos.js';
import { icon } from '../art/icons.js';
import { esc, morph, dialog, confirmBox, toast } from './dom.js';
import { play } from './sound.js';

const known = new Map(); // endereços já resolvidos, para a foto não piscar a cada redesenho
const photo = (id, cls = '') => `<img class="${cls}" data-photo="${id}" alt="" ${known.has(id) ? `src="${known.get(id)}"` : ''}>`;
function fill(root, app) {
  root.querySelectorAll('img[data-photo]:not([src])').forEach(async (img) => {
    const { photo: id } = img.dataset, url = await photoUrl(id, app).catch(() => null);
    if (url) { known.set(id, url); img.src = url; } else img.classList.add('lost');
  });
}
const num = (n) => n.toLocaleString(locale(), { maximumFractionDigits: 2 });
const parse = (s) => { const n = Number(String(s).trim().replace(',', '.')); return String(s).trim() && Number.isFinite(n) ? n : null; };

/** Linha da medida ao longo do tempo. */
function chart(list, unit) {
  const pts = list.filter((n) => n.num != null).reverse();
  if (pts.length < 2) return '';
  const W = 320, H = 96, xs = pts.map((p) => R.parseDay(p.day).getTime()), ys = pts.map((p) => p.num);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), dy = y1 - y0 || 1;
  const at = pts.map((p, i) => [8 + (x1 === x0 ? i / (pts.length - 1) : (xs[i] - x0) / (x1 - x0)) * (W - 16), H - 10 - ((ys[i] - y0) / dy) * (H - 20)]);
  const diff = ys.at(-1) - ys[0];
  return `<figure class="measure"><figcaption><b>${num(ys.at(-1))} ${esc(unit)}</b><span>${diff ? `${diff > 0 ? '+' : '−'}${num(Math.abs(diff))} ${esc(unit)} ${t('desde {0}', dateShort(R.parseDay(pts[0].day)))}` : t('Igual desde {0}', dateShort(R.parseDay(pts[0].day)))}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(pts.map((p) => `${dateShort(R.parseDay(p.day))}: ${num(p.num)} ${unit}`).join('; '))}"><polyline points="${at.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ')}"/>${at.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" data-tip="${esc(`${dateShort(R.parseDay(pts[i].day))}: ${num(pts[i].num)} ${unit}`)}"/>`).join('')}</svg></figure>`;
}

function compare(list) {
  const shots = list.filter((n) => n.photos?.length);
  if (shots.length < 2) return '';
  const cell = (n, label) => `<figure><button type="button" data-view="${n.photos[0]}">${photo(n.photos[0])}</button><figcaption>${label}<small>${dateShort(R.parseDay(n.day))}</small></figcaption></figure>`;
  return `<div class="compare">${cell(shots.at(-1), t('Primeira'))}${cell(shots[0], t('Mais recente'))}</div>`;
}

const LIMIT = 6;
/** Monta os registros dentro de `el` e devolve a função que joga fora fotos escolhidas e não salvas. */
export function mountJournal(el, app, habitId) {
  const blank = () => ({ id: null, day: app.ui.day, num: '', text: '', photos: [], fresh: [] });
  let draft = blank(), busy = 0;
  const habit = () => ({ id: habitId, ...app.store.docs.habits[habitId] });

  const draw = () => {
    const h = habit(), unit = h.log?.unit || '', list = R.notesOf(app.store.docs, habitId);
    morph(el, `<form class="entry" data-key="entry">
        <div class="entry-top"><label class="field">${t('Dia')}<input type="date" name="day" max="${app.today}" required value="${draft.day}"></label>
        ${unit ? `<label class="field">${t('Medida')}<span class="unit"><input name="num" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(draft.num)}"><i>${esc(unit)}</i></span></label>` : ''}</div>
        <label class="field">${t('Anotação')}<textarea name="text" rows="3" maxlength="2000" placeholder="${t('Como foi? O que mudou?')}">${esc(draft.text)}</textarea></label>
        <div class="shots">${draft.photos.map((id) => `<span data-key="s-${id}">${photo(id)}<button type="button" data-drop="${id}" aria-label="${t('Tirar foto')}">${icon('fechar')}</button></span>`).join('')}${busy ? '<span class="busy" data-key="busy"></span>' : ''}${draft.photos.length + busy < LIMIT ? `<label data-key="add">${icon('retrato')}<b>${t('Adicionar foto')}</b><input type="file" accept="image/*" multiple class="sr"></label>` : ''}</div>
        <div class="row">${draft.id ? `<button type="button" class="btn quiet" data-cancel>${t('Cancelar')}</button>` : ''}<button class="btn grow"${busy ? ' disabled' : ''}>${draft.id ? t('Salvar alteração') : t('Guardar registro')}</button></div>
      </form>
      ${chart(list, unit)}${compare(list)}
      ${list.length ? `<ol class="entries">${list.map((n) => `<li data-key="e-${n.id}"><div class="entry-head"><b>${dateLong(R.parseDay(n.day))}</b>${n.num != null ? `<span>${num(n.num)} ${esc(unit)}</span>` : ''}<button type="button" data-edit="${n.id}" aria-label="${t('Editar registro')}">${icon('editar')}</button><button type="button" data-remove="${n.id}" aria-label="${t('Apagar registro')}">${icon('lixo')}</button></div>${n.text ? `<p>${esc(n.text)}</p>` : ''}${n.photos?.length ? `<div class="thumbs">${n.photos.map((id) => `<button type="button" data-view="${id}" aria-label="${t('Ver foto')}">${photo(id)}</button>`).join('')}</div>` : ''}</li>`).join('')}</ol>` : `<p class="hint">${t('Nenhum registro ainda. O primeiro vira o ponto de partida para comparar.')}</p>`}`);
    fill(el, app);
  };
  const form = () => el.querySelector('.entry');
  const keep = () => { const f = form(); draft.day = f.elements.day.value || draft.day; draft.text = f.elements.text.value; if (f.elements.num) draft.num = f.elements.num.value; };
  /** Troca o rascunho e devolve os campos ao valor dele; o navegador guarda o que foi digitado. */
  const load = (d) => { draft = d; draw(); const f = form(); f.elements.day.value = d.day; f.elements.text.value = d.text; if (f.elements.num) f.elements.num.value = d.num; };

  el.addEventListener('change', async (e) => {
    if (e.target.type !== 'file') return;
    keep();
    const files = [...e.target.files].slice(0, LIMIT - draft.photos.length), mine = draft;
    e.target.value = '';
    busy = files.length;
    draw();
    for (const file of files) {
      try { const id = `p${newId()}`; await writePhoto(id, await shrink(file)); mine.photos.push(id); mine.fresh.push(id); }
      catch { toast(t('Não consegui abrir essa imagem. Tente uma foto em JPG ou PNG.'), 'bad'); }
      busy--;
      if (el.isConnected) { keep(); draw(); }
    }
  });
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const { drop, edit, remove, view } = b.dataset, all = R.notesOf(app.store.docs, habitId);
    if (view) { const d = dialog(`<img data-photo="${view}" alt="">`, { cls: 'photo' }); d.addEventListener('click', () => d.close()); fill(d, app); }
    if (drop) { keep(); draft.photos = draft.photos.filter((x) => x !== drop); if (draft.fresh.includes(drop)) { draft.fresh = draft.fresh.filter((x) => x !== drop); dropPhoto(drop, app); } draw(); }
    if ('cancel' in b.dataset) { clean(); load(blank()); }
    if (edit) { clean(); const n = all.find((x) => x.id === edit); load({ id: n.id, doc: n.doc, at: n.at, day: n.day, num: n.num ?? '', text: n.text || '', photos: [...(n.photos || [])], fresh: [] }); form().scrollIntoView({ block: 'start' }); }
    if (remove && (await confirmBox({ title: t('Apagar este registro?'), text: t('As fotos e a anotação dele somem de vez.'), ok: t('Apagar'), danger: true }))) {
      const n = all.find((x) => x.id === remove);
      app.store.apply([{ doc: n.doc, key: n.id, value: { habit: habitId, day: n.day, del: true } }]);
      (n.photos || []).forEach((id) => dropPhoto(id, app));
      if (draft.id === remove) load(blank()); else draw();
    }
  });
  el.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    keep();
    const h = habit(), n = parse(draft.num), text = draft.text.trim();
    if (!text && n == null && !draft.photos.length) return toast(t('Escreva algo ou adicione uma foto antes de guardar.'));
    if (draft.day > app.today) draft.day = app.today;
    const id = draft.id || newId(), doc = R.notesDoc(draft.day), old = draft.id && app.store.docs[draft.doc]?.[id];
    const changes = [{ doc, key: id, value: { habit: habitId, day: draft.day, text, num: n, photos: draft.photos, at: draft.at || Date.now() } }];
    if (old && draft.doc !== doc) changes.push({ doc: draft.doc, key: id, value: { habit: habitId, day: old.day, del: true } }); // mudou de mês
    const entry = R.logEntry(app.store.docs, draft.day, habitId), marks = !draft.id && !entry?.done && R.isScheduled(h, draft.day);
    if (marks) changes.push(...R.setProgress(app.store.docs, h, draft.day, (entry?.n || 0) + 1).changes);
    app.store.apply(changes);
    (old?.photos || []).filter((x) => !draft.photos.includes(x)).forEach((x) => dropPhoto(x, app));
    play('pulse');
    toast(marks ? t('Registro guardado e hábito marcado.') : t('Registro guardado.'));
    load(blank());
  });
  const clean = () => { draft.fresh.forEach((id) => dropPhoto(id, app)); draft.fresh = []; };
  draw();
  return clean;
}
