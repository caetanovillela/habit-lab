// Idiomas. O texto em português é a própria chave; os outros idiomas são dicionários em js/i18n.
import { local } from './store.js';

export const LANGS = { pt: 'Português', en: 'English' };
const guess = () => (navigator.languages?.[0] || navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
export let lang = 'pt';
let dict = {};
export const missing = new Set(); // textos sem tradução, para os testes

/** Traduz e preenche {0}, {1}… */
export function t(text, ...args) {
  let out = text;
  if (lang !== 'pt') { out = dict[text]; if (out === undefined) { missing.add(text); out = text; } }
  return args.length ? out.replace(/\{(\d)\}/g, (_, i) => args[i]) : out;
}
export const plural = (n, one, many) => `${n} ${t(n === 1 ? one : many)}`;
export const locale = () => (lang === 'pt' ? 'pt-BR' : 'en-US');

export async function setLang(code, save = true) {
  const next = LANGS[code] ? code : 'pt';
  if (next !== 'pt') dict = (await import(`../i18n/${next}.js`)).default;
  lang = next;
  document.documentElement.lang = locale();
  if (save) local.set('lang', next);
}
export const startLang = () => setLang(local.get('lang') || guess(), false).catch(() => {});

// ---------- datas ----------
const cache = new Map();
const fmt = (name, opts) => { const k = lang + name; if (!cache.has(k)) cache.set(k, new Intl.DateTimeFormat(locale(), opts)); return cache.get(k); };
const clean = (s) => s.replace(/\./g, '');
const week = (style) => Array.from({ length: 7 }, (_, i) => clean(fmt(`w${style}`, { weekday: style }).format(new Date(2026, 1, 1 + i, 12)))); // 1/2/2026 foi domingo
export const dow = () => week('short').map((s) => s.slice(0, 3).toLowerCase());
export const dowFull = () => week('long').map((s) => s.replace('-feira', ''));
export const dowLetter = () => week('narrow').map((s) => s.toUpperCase());
export const monthShort = (d) => clean(fmt('m', { month: 'short' }).format(d));
export const dateShort = (d) => (lang === 'pt' ? `${d.getDate()} ${monthShort(d)}` : `${monthShort(d)} ${d.getDate()}`);
/** '21:30' como se lê em cada idioma. */
export const timeText = (hm) => { const [h, m] = hm.split(':'); return fmt('h', { hour: '2-digit', minute: '2-digit' }).format(new Date(2026, 1, 1, h, m)).replace(/^0(?=\d:\d\d\s?[AP]M)/, ''); };
export const dateLong = (d) => fmt('d', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
