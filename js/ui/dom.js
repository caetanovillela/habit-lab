// Utilidades de tela: atualização parcial do HTML, janelas, avisos e efeitos.
import { t as tr } from '../core/i18n.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const keyOf = (n) => n.nodeType === 1 ? n.getAttribute('data-key') : null;

/** Deixa os filhos de `el` iguais ao HTML dado, mexendo só no que mudou. */
export function morph(el, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  children(el, tpl.content);
}

function children(old, next) {
  const keyed = new Map();
  for (const c of old.childNodes) { const k = keyOf(c); if (k) keyed.set(k, c); }
  let cur = old.firstChild;
  for (const want of [...next.childNodes]) {
    const k = keyOf(want);
    let have = k ? keyed.get(k) : cur;
    if (!k && have && keyOf(have)) have = null;
    if (have && have.nodeType === want.nodeType && have.nodeName === want.nodeName) {
      if (have !== cur) old.insertBefore(have, cur); else cur = cur.nextSibling;
      patch(have, want);
    } else old.insertBefore(want, cur);
  }
  while (cur) { const n = cur.nextSibling; cur.remove(); cur = n; }
}

function patch(old, next) {
  if (old.isEqualNode(next)) return;
  if (old.nodeType !== 1) { if (old.nodeValue !== next.nodeValue) old.nodeValue = next.nodeValue; return; }
  for (const { name } of [...old.attributes]) if (!next.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of [...next.attributes]) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
  children(old, next);
}

// ---------- janelas ----------
export function dialog(html, { cls = '', onClose } = {}) {
  const d = document.createElement('dialog');
  d.className = `dlg ${cls}`;
  d.innerHTML = `<div class="dlg-body">${html}</div>`;
  document.body.append(d);
  let done = false;
  const finish = () => { if (done) return; done = true; d.remove(); onClose?.(d.returnValue); };
  d.addEventListener('close', finish);
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-close]');
    if (e.target !== d && !b) return;
    d.close(b?.dataset.close || '');
    finish(); // o evento "close" pode demorar com a aba em segundo plano
  });
  d.showModal();
  return d;
}

export const confirmBox = ({ title, text, ok, cancel = tr('Cancelar'), danger = false }) => new Promise((resolve) => {
  dialog(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row end"><button class="btn quiet" data-close="">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : ''}" data-close="ok">${esc(ok)}</button></div>`, { cls: 'small', onClose: (v) => resolve(v === 'ok') });
});

export function toast(text, kind = '') {
  const box = document.getElementById('toasts'), t = document.createElement('div');
  for (const old of [...box.children]) if (old.textContent === text || box.children.length > 1) old.remove(); // o mesmo aviso não empilha
  t.className = `toast ${kind}`;
  t.textContent = text;
  box.append(t);
  // Uma janela aberta fica na camada de cima; o aviso precisa subir junto.
  if (box.showPopover) { try { box.hidePopover(); } catch { /* ainda fechado */ } box.showPopover(); }
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 4200);
}

/** Números que voam do hábito até o frasco de essência. */
export function flyReward(from, reward) {
  if (calm() || !from) return;
  const a = from.getBoundingClientRect();
  Object.entries(reward).forEach(([sci, n], i) => {
    const target = document.querySelector(`.ess.${sci}`)?.getBoundingClientRect();
    if (!target || !n) return;
    const s = document.createElement('span');
    s.className = `fly ${sci}`;
    s.textContent = `+${n}`;
    s.style.left = `${a.left + a.width / 2}px`;
    s.style.top = `${a.top}px`;
    document.body.append(s);
    s.animate([
      { transform: 'translate(-50%,0) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%,-34px) scale(1.25)', opacity: 1, offset: 0.25 },
      { transform: 'translate(-50%,-34px) scale(1.25)', opacity: 1, offset: 0.5 },
      { transform: `translate(calc(-50% + ${target.left + target.width / 2 - a.left - a.width / 2}px),${target.top - a.top}px) scale(.7)`, opacity: 0.3 },
    ], { duration: 1050, delay: i * 90, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }).onfinish = () => s.remove();
  });
}

/** Vibra só depois de um toque de verdade; antes disso o navegador recusa. */
export const buzz = (pattern) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern); };
