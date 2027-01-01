// Serviço de avisos do Habit Lab, para Cloudflare Workers (plano gratuito).
//
// O app manda a agenda pronta: que horas avisar e com que texto. Aqui só se guarda e se entrega, na hora, mesmo com o app fechado.
// Cada conta tem uma Agenda, num endereço secreto que só os aparelhos dela conhecem. Nada daqui lê hábitos ou contas no Firebase.
//
//   GET    /chave            a chave pública com que o navegador aceita os avisos
//   PUT    /a/<segredo>      guarda a agenda de um aparelho e devolve a campainha (`bell`), um endereço público que não revela o segredo
//   GET    /a/<segredo>      quando o foco foi consultado pela última vez
//   DELETE /a/<segredo>      esquece um aparelho
//   POST   /a/<segredo>/teste
//   GET    /foco/<bell>      "Em foco por mais 12 min." ou "livre": a automação do iPhone usa isto para bloquear apps
//   POST   /chamar/<bell>    um amigo chamando para focar junto
import { newKeys, send } from './webpush.js';

const ORIGINS = ['https://caetanovillela.github.io'];
const SUBJECT = 'https://caetanovillela.github.io/habit-lab/';
// Só serviços de aviso conhecidos: sem isto, qualquer um poderia usar este endereço para bater em outros sites.
const PUSH = /^https:\/\/([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)\//;
const MAX = { body: 200000, list: 400, devices: 8 };
const cut = (s, n) => String(s ?? '').slice(0, n);
const say = (status, body = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const WORDS = {
  pt: { on: (n) => `Em foco por mais ${n} min.`, call: 'Foco junto', who: (n) => `${n} está chamando você para focar.` },
  en: { on: (n) => `In focus for ${n} more min.`, call: 'Focus together', who: (n) => `${n} is calling you to focus.` },
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '', [, route, id, extra] = url.pathname.split('/');
    const res = await handle(req, env, route, id, extra, url).catch((e) => { console.error(e); return say(500); });
    const out = new Response(res.body, res);
    out.headers.set('Cache-Control', 'no-store');
    if (ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin)) { out.headers.set('Access-Control-Allow-Origin', origin); out.headers.set('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE'); out.headers.set('Access-Control-Allow-Headers', 'Content-Type'); out.headers.set('Access-Control-Max-Age', '86400'); }
    return out;
  },
};

async function handle(req, env, route, id, extra, url) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  const ask = (stub, path, method = 'GET', body) => stub.fetch(`https://agenda${path}`, { method, body });
  if (route === 'chave' && req.method === 'GET') return say(200, { key: (await keysOf(env)).pub });
  if (route === 'a' && /^[0-9a-f]{32}$/.test(id || '')) {
    const stub = env.AGENDA.get(env.AGENDA.idFromName(id));
    if (req.method === 'GET') return ask(stub, '/ver');
    if (req.method === 'DELETE') return ask(stub, `/sair?device=${encodeURIComponent(url.searchParams.get('device') || '')}`);
    const body = await req.text();
    if (body.length > MAX.body) return say(413);
    return ask(stub, extra === 'teste' ? '/teste' : '/guardar', 'POST', body);
  }
  if ((route === 'foco' || route === 'chamar') && id) {
    let stub;
    try { stub = env.AGENDA.get(env.AGENDA.idFromString(id)); } catch { return say(404); }
    return route === 'foco' ? ask(stub, '/foco') : req.method === 'POST' ? ask(stub, '/chamar', 'POST', (await req.text()).slice(0, 500)) : say(405);
  }
  return say(404);
}

let keys = null;
/** A identidade deste serviço perante os navegadores. Nasce sozinha no primeiro uso e fica numa Agenda reservada. */
const keysOf = async (env) => (keys ||= await (await env.AGENDA.get(env.AGENDA.idFromName('chave')).fetch('https://agenda/chave')).json());

export class Agenda {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.db = ctx.storage; }

  async fetch(req) {
    const url = new URL(req.url), body = req.method === 'POST' ? await req.json().catch(() => null) : null;
    switch (url.pathname) {
      case '/chave': { let k = await this.db.get('keys'); if (!k) await this.db.put('keys', k = await newKeys()); return say(200, k); }
      case '/guardar': return this.keep(body);
      case '/ver': return say(200, { seen: (await this.db.get('seen')) || 0 });
      case '/sair': return this.forget(url.searchParams.get('device'));
      case '/teste': return this.test(body);
      case '/foco': return this.focus();
      case '/chamar': return this.call(body);
      default: return say(404);
    }
  }

  devices() { return this.db.get('devices').then((d) => d || {}); }

  async keep(b) {
    if (!b || !/^[\w-]{8,64}$/.test(b.device || '')) return say(400);
    const all = await this.devices(), ok = b.sub && PUSH.test(b.sub.endpoint || '') && b.sub.keys?.p256dh && b.sub.keys?.auth, now = Date.now();
    // Um mesmo navegador não recebe duas vezes: a inscrição vale para o último aparelho que a mandou.
    if (ok) for (const [k, d] of Object.entries(all)) if (k !== b.device && d.sub?.endpoint === b.sub.endpoint) delete all[k];
    all[b.device] = {
      at: now, lang: b.lang === 'en' ? 'en' : 'pt', timer: !!b.timer, habits: !!b.habits, sub: ok ? { endpoint: cut(b.sub.endpoint, 1000), keys: { p256dh: cut(b.sub.keys.p256dh, 120), auth: cut(b.sub.keys.auth, 60) } } : null,
      run: b.run?.at > now ? { at: Number(b.run.at), block: !!b.run.block, title: cut(b.run.title, 120), body: cut(b.run.body, 200) } : null,
    };
    const old = Object.entries(all).sort((x, y) => y[1].at - x[1].at).slice(MAX.devices);
    for (const [k] of old) delete all[k];
    const list = (Array.isArray(b.list) ? b.list : []).filter((x) => x?.at > now).slice(0, MAX.list).map((x) => ({ at: Number(x.at), tag: cut(x.tag, 40), title: cut(x.title, 120), body: cut(x.body, 300) })).sort((x, y) => x.at - y.at);
    await this.db.put({ devices: all, list });
    await this.plan(all, list);
    return say(200, { bell: this.ctx.id.toString() });
  }

  /** Um alarme só, no próximo aviso. Ao tocar, marca o seguinte. */
  async plan(all, list) {
    const next = Math.min(...Object.values(all).map((d) => d.run?.at ?? Infinity), list[0]?.at ?? Infinity);
    if (next === Infinity) await this.db.deleteAlarm(); else await this.db.setAlarm(next);
  }

  async alarm() {
    const now = Date.now() + 500, all = await this.devices(), list = (await this.db.get('list')) || [], jobs = [];
    const fresh = (at) => at <= now && now - at < 600000;
    for (const d of Object.values(all)) if (d.run && d.run.at <= now) { if (fresh(d.run.at)) jobs.push(['timer', { tag: 'timer', url: './#focus', title: d.run.title, body: d.run.body }, 1800]); d.run = null; }
    for (const x of list) if (fresh(x.at)) jobs.push(['habits', { tag: x.tag, url: './#home', title: x.title, body: x.body }, 7200]);
    const rest = list.filter((x) => x.at > now);
    await this.db.put({ devices: all, list: rest }); // antes de enviar: se algo falhar no meio, ninguém recebe duas vezes
    for (const [kind, msg, ttl] of jobs) await this.deliver(msg, ttl, (d) => d[kind]);
    await this.plan(await this.devices(), (await this.db.get('list')) || []); // a agenda pode ter mudado durante o envio
  }

  async deliver(msg, ttl, pick = () => true) {
    const all = await this.devices(), k = await keysOf(this.env), gone = [];
    const sent = await Promise.all(Object.entries(all).filter(([, d]) => d.sub && pick(d)).map(async ([id, d]) => {
      const code = await send(d.sub, typeof msg === 'function' ? msg(d) : msg, k, { ttl, subject: SUBJECT }).catch((e) => { console.error(e); return 0; });
      if (code === 404 || code === 410) gone.push(id);
      return code >= 200 && code < 300;
    }));
    if (gone.length) { const now = await this.devices(); for (const id of gone) if (now[id]) now[id].sub = null; await this.db.put('devices', now); }
    return sent.filter(Boolean).length;
  }

  async test(b) {
    const all = await this.devices(), mine = all[b?.device]?.sub;
    if (!mine) return say(404);
    const n = await this.deliver({ tag: 'teste', url: './', title: cut(b.title, 120), body: cut(b.body, 200) }, 300, (d) => d.sub.endpoint === mine.endpoint);
    return n ? say(200) : say(502);
  }

  async focus() {
    const now = Date.now(), runs = Object.values(await this.devices()).filter((d) => d.run?.block && d.run.at > now).sort((a, b) => b.run.at - a.run.at);
    if (runs.length || (await this.db.get('devices'))) await this.db.put('seen', now);
    return new Response(runs[0] ? WORDS[runs[0].lang].on(Math.ceil((runs[0].run.at - now) / 60000)) : 'livre', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }

  /** Chamado de um amigo: no máximo um a cada 20 segundos, com texto fixo. */
  async call(b) {
    const now = Date.now(), name = cut(b?.name, 24).trim();
    if (!name || now - ((await this.db.get('called')) || 0) < 20000) return say(429);
    if (!(await this.db.get('devices'))) return say(404);
    await this.db.put('called', now);
    await this.deliver((d) => ({ tag: 'chamado', url: './#focus', title: WORDS[d.lang].call, body: WORDS[d.lang].who(name) }), 600);
    return say(200);
  }

  async forget(device) {
    const all = await this.devices();
    delete all[device];
    if (Object.keys(all).length) await this.db.put('devices', all); else { await this.db.deleteAlarm(); await this.db.deleteAll(); }
    return say(200);
  }
}
