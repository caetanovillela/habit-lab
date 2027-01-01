// Amigos e salas de foco: códigos, pares e estados. Só funções puras.
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem I, L, O, 0 e 1, que se confundem
export const newCode = () => [...crypto.getRandomValues(new Uint32Array(8))].map((n) => LETTERS[n % LETTERS.length]).join('');
/** O que a pessoa digitou, sem traço nem espaço, ou vazio se não tiver cara de código. Aceita o link inteiro. */
export const readCode = (text) => { const s = String(text || '').toUpperCase().split('AMIGO=').pop().replace(/[^A-Z0-9]/g, ''); return new RegExp(`^[${LETTERS}]{8}$`).test(s) ? s : ''; };
export const showCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;

/** O documento da amizade entre duas pessoas é sempre o mesmo, não importa quem pediu. */
export const pairOf = (a, b) => (a < b ? [a, b] : [b, a]);
export const pairId = (a, b) => pairOf(a, b).join('_');
export const otherOf = (link, me) => link.ids.find((id) => id !== me);

export const MAX_ROOM = 4;
const HOURS = 3 * 3600e3; // sala esquecida sem começar
/** 'wait' antes de começar, 'on' rodando, 'over' acabada ou esquecida. */
export const roomState = (r, now = Date.now()) => (r.end ? (r.end > now ? 'on' : 'over') : now - r.at < HOURS ? 'wait' : 'over');
/** 'in' na sala, 'out' saiu ou recusou, 'called' ainda não respondeu. */
export const seat = (r, uid) => { const p = r.people?.[uid]; return !p ? 'called' : p.out ? 'out' : 'in'; };
/** Salas que ainda esperam a minha resposta. Entrar faltando menos de 5 minutos não rende nada, então nem chama. */
export const calls = (rooms, me, friends, now = Date.now()) => rooms.filter((r) => r.host !== me && friends.includes(r.host) && seat(r, me) === 'called' && roomState(r, now) !== 'over' && (!r.end || r.end - now >= 300000));
