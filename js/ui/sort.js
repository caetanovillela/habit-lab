// Arrastar para pôr em ordem: qualquer <ol data-sort="nome"> com linhas <li data-id> e uma alça [data-grip] em cada uma.
import { calm } from './dom.js';

/** `drop(nome, ids)` recebe a ordem nova. Enquanto a pessoa arrasta, `app.held` segura os redesenhos da tela. */
export function startSort(app, drop) {
  const ids = (list) => [...list.children].map((li) => li.dataset.id);
  const moved = (all, from, to) => { const out = [...all]; out.splice(to, 0, ...out.splice(from, 1)); return out; };

  addEventListener('pointerdown', (e) => {
    const grip = e.target.closest?.('[data-grip]');
    if (!grip || e.button || app.held) return;
    const row = grip.closest('li'), list = row.parentElement, rows = [...list.children], from = rows.indexOf(row);
    if (rows.length < 2) return;
    const box = rows.map((r) => ({ top: r.offsetTop, h: r.offsetHeight, mid: r.offsetTop + r.offsetHeight / 2 })), me = box[from], end = box[box.length - 1];
    const size = me.h + box[1].top - box[0].top - box[0].h, y0 = e.clientY, top0 = list.getBoundingClientRect().top;
    let to = from;
    e.preventDefault(); // não seleciona texto
    grip.focus({ preventScroll: true });
    grip.setPointerCapture(e.pointerId);
    app.held = true;
    list.classList.add('sorting');
    row.classList.add('held');

    const move = (ev) => {
      // A lista pode rolar durante o gesto: desconta o quanto ela andou.
      const dy = Math.max(box[0].top - me.top, Math.min(end.top + end.h - me.top - me.h, ev.clientY - y0 - (list.getBoundingClientRect().top - top0))), mid = me.mid + dy;
      to = from;
      box.forEach((b, i) => { if (i < from && mid < b.mid) to = Math.min(to, i); else if (i > from && mid > b.mid) to = Math.max(to, i); });
      rows.forEach((r, i) => { r.style.transform = i === from ? `translateY(${dy}px)` : i >= to && i < from ? `translateY(${size}px)` : i <= to && i > from ? `translateY(${-size}px)` : ''; });
      row.scrollIntoView({ block: 'nearest' });
    };
    const stop = (ev) => {
      for (const [n, fn] of [['pointermove', move], ['pointerup', stop], ['pointercancel', stop]]) grip.removeEventListener(n, fn);
      const was = row.getBoundingClientRect().top, order = moved(ids(list), from, to);
      rows.forEach((r) => { r.style.transform = ''; });
      list.classList.remove('sorting');
      row.classList.remove('held');
      app.held = false;
      if (ev.type === 'pointerup' && to !== from) drop(list.dataset.sort, order);
      app.paint();
      const gap = was - row.getBoundingClientRect().top;
      if (gap && !calm()) row.animate([{ transform: `translateY(${gap}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' });
    };
    for (const [n, fn] of [['pointermove', move], ['pointerup', stop], ['pointercancel', stop]]) grip.addEventListener(n, fn);
  });

  addEventListener('keydown', (e) => {
    const grip = e.target.closest?.('[data-grip]'), by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!grip || !by || app.held) return;
    e.preventDefault();
    const row = grip.closest('li'), list = row.parentElement, from = [...list.children].indexOf(row), to = from + by;
    if (to < 0 || to >= list.children.length) return;
    drop(list.dataset.sort, moved(ids(list), from, to));
    app.paint();
    grip.focus(); // mudar de lugar na página tira o foco
  });
}
