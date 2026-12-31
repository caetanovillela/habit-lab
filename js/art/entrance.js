// O monstro só aparece quando todas as peças chegaram; antes disso seria uma cabeça flutuando na sala.
import { painting } from './tint.js';

const seen = new WeakSet(); // quem já apareceu não some de novo ao trocar uma peça
let again = 0;
const whole = (m) => [...m.querySelectorAll('img')].every((i) => i.complete || i.closest('.spin'));

export function settle() {
  clearTimeout(again);
  for (const m of document.querySelectorAll('.monster')) {
    if (seen.has(m)) continue;
    const ok = whole(m) && !painting();
    m.toggleAttribute('data-wait', !ok);
    if (ok) seen.add(m); else again = setTimeout(settle, 400); // garantia, caso algum aviso de carregamento se perca
  }
}
// Em `document`: o aviso de carregamento de uma imagem nunca chega à `window`.
for (const type of ['load', 'error']) document.addEventListener(type, (e) => { if (e.target.closest?.('[data-wait]')) settle(); }, true);
