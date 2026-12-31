// Deixa o Habit Lab abrir sem internet.
// Arquivos do app: rede primeiro (sempre a versão nova), cópia guardada se a rede falhar.
// Imagens de art/, fontes e Firebase: cópia guardada primeiro. A instalação leva só o que as primeiras telas usam. Com o app parado
// (mensagem { resto: [monstros] }) vêm as câmaras, os retratos e miniaturas da loja e as peças que a pessoa tem. As demais, e as folhas do giro
// (-spin), que são grandes, só ficam guardadas depois de usadas.
// Se uma imagem mudar, aumente o número em APP.
const APP = 'habit-lab-app-v8', LIBS = 'habit-lab-libs-v1';
const MONSTERS = ['esboco', 'remendo', 'lata', 'gosma', 'idolo', 'carpideira', 'pierro', 'vulto', 'planta', 'corda', 'abobora', 'dolorosa', 'lobo', 'anfitria', 'peste', 'carranca', 'careta', 'cosmonauta', 'brejo', 'harpia', 'mergulho', 'mumia', 'nosferatu', 'prometeu', 'condessa', 'dama', 'sereia', 'fungo', 'volt', 'diabrete', 'esfolado', 'visitante', 'gorgona', 'astro', 'sutura'];
const parts = (list) => list.flatMap((m) => ['head', 'head-shut', 'head-m', 'head-turn', 'head-turn-m', 'torso', 'torso-m', 'arm', 'arm-l', 'arm-m', 'arm-hold', 'arm-hold-l', 'arm-hold-m', 'arm-hold-l-m', 'leg', 'leg-l', 'leg-m'].map((k) => `art/${m}-${k}.webp`));
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
  'js/app.js', 'js/config.js', 'js/i18n/en.js',
  ...['catalog', 'cloud', 'i18n', 'photos', 'rules', 'state', 'store'].map((f) => `js/core/${f}.js`),
  ...['entrance', 'icons', 'idle', 'monster', 'rig', 'scene', 'tint'].map((f) => `js/art/${f}.js`),
  ...['account', 'catalog', 'dom', 'focus', 'guru', 'home', 'journal', 'lab', 'progress', 'shop', 'sound', 'spin', 'tasks', 'workshop'].map((f) => `js/ui/${f}.js`),
  ...['room-on.webp', 'room-off.webp', 'grain.png', 'wordmark.webp', 'guru-head.webp', 'guru-body.webp', 'guru-face.webp'].map((f) => `art/${f}`),
];
const REST = [
  ...parts(['esboco']), // o corpo do começo
  ...['jar.webp', 'honey.webp', 'hourglass.webp', 'flask.webp', ...[1, 2, 3, 4].flatMap((n) => [`chamber-${n}.webp`, `chamber-${n}-mini.webp`])].map((f) => `art/${f}`),
  ...MONSTERS.flatMap((m) => ['card', 'head-mini', 'torso-mini', 'arm-mini', 'leg-mini'].map((k) => `art/${m}-${k}.webp`)),
];

/** Guarda aos poucos o que ainda falta. Se for interrompido, continua na próxima visita. */
async function saveRest(mine) {
  const cache = await caches.open(APP), have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname.split('/').slice(-2).join('/')));
  const queue = [...REST, ...parts(mine.filter((m) => MONSTERS.includes(m)))].filter((f) => !have.has(f));
  await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await cache.add(new Request(queue.shift(), { cache: 'no-cache' })).catch(() => {}); }));
}
let saving = null;
self.addEventListener('message', (e) => { if (e.data?.resto) e.waitUntil(saving ||= saveRest(e.data.resto).finally(() => { saving = null; })); });

/** Guarda as letras já na primeira visita. O endereço vem da própria página. */
async function saveFonts() {
  const page = await (await (await caches.open(APP)).match('index.html')).text();
  const url = page.match(/https:\/\/fonts\.googleapis\.com[^"]+/)[0], res = await fetch(url), libs = await caches.open(LIBS);
  await libs.put(url, res.clone());
  await libs.addAll(new Set([...(await res.text()).matchAll(/\/\* latin \*\/[^}]*?url\((.*?)\)/g)].map((m) => m[1])));
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => saveFonts().catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('habit-lab-') && k !== APP && k !== LIBS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isLib = (url) => url.hostname === 'fonts.gstatic.com' || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'));

let badUntil = 0; // depois de uma falha, usa a cópia direto por um tempo em vez de esperar arquivo por arquivo

async function networkFirst(req) {
  const cache = await caches.open(APP);
  const saved = async () => (await cache.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' && (await cache.match('./')));
  const net = fetch(req, { cache: 'no-cache' }).then((res) => { if (res.ok) cache.put(req, res.clone()); badUntil = 0; return res; });
  net.catch(() => { badUntil = Date.now() + 30000; });
  if (Date.now() < badUntil) { const hit = await saved(); if (hit) return hit; }
  try {
    return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000, new Error('lento')))]);
  } catch {
    badUntil = Date.now() + 30000;
    return (await saved()) || net;
  }
}

async function cacheFirst(req, name) {
  const cache = await caches.open(name), hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function staleThenFresh(req) {
  const cache = await caches.open(LIBS), hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
  if (hit) { net.catch(() => {}); return hit; }
  return net;
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) e.respondWith(url.pathname.includes('/art/') ? cacheFirst(e.request, APP) : networkFirst(e.request));
  else if (isLib(url)) e.respondWith(cacheFirst(e.request, LIBS));
  else if (url.hostname === 'fonts.googleapis.com') e.respondWith(staleThenFresh(e.request));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => w[0] ? w[0].focus() : self.clients.openWindow('./')));
});
