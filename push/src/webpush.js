// Web Push sem biblioteca: assinatura do servidor (VAPID, RFC 8292) e mensagem cifrada (aes128gcm, RFC 8291).
const text = new TextEncoder(), { subtle } = crypto;
const EC = { name: 'ECDH', namedCurve: 'P-256' };
export const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const raw = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...list) => { const out = new Uint8Array(list.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of list) { out.set(x, i); i += x.length; } return out; };
const jwk = ({ pub, priv }) => { const p = raw(pub); return { kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33)), d: priv }; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

/** Um par de chaves P-256: { pub, priv } em base64url. */
export async function newKeys() {
  const pair = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { pub: b64(await subtle.exportKey('raw', pair.publicKey)), priv: (await subtle.exportKey('jwk', pair.privateKey)).d };
}

/** Cifra `message` para um aparelho. `own` e `salt` só são passados nos testes. */
export async function encrypt(message, { p256dh, auth }, own = null, salt = crypto.getRandomValues(new Uint8Array(16))) {
  own ||= await newKeys();
  const theirs = raw(p256dh), mine = raw(own.pub), key = await subtle.importKey('jwk', jwk(own), EC, false, ['deriveBits']);
  const shared = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: await subtle.importKey('raw', theirs, EC, false, []) }, key, 256));
  const ikm = await hkdf(raw(auth), shared, join(text.encode('WebPush: info\0'), theirs, mine), 32);
  const cek = await hkdf(salt, ikm, text.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, text.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv: nonce }, await subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), join(text.encode(message), [2])));
  return join(salt, [0, 0, 16, 0, mine.length], mine, body);
}

export async function vapid(endpoint, keys, subject, now = Date.now()) {
  const part = (o) => b64(text.encode(JSON.stringify(o))), head = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub: subject })}`;
  const key = await subtle.importKey('jwk', jwk(keys), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${head}.${b64(await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, text.encode(head)))}, k=${keys.pub}`;
}

/** Entrega uma mensagem. Devolve o código HTTP: 404 e 410 querem dizer que o aparelho não existe mais. */
export async function send(sub, data, keys, { ttl = 3600, subject }) {
  const res = await fetch(sub.endpoint, { method: 'POST', body: await encrypt(JSON.stringify(data), sub.keys), headers: { Authorization: await vapid(sub.endpoint, keys, subject), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'high' } });
  return res.status;
}
