// Deixa o Habit Lab abrir sem internet.
// Código (FILES): vem sempre da cópia guardada, um conjunto inteiro da mesma versão. A versão nova é baixada por trás e só entra completa e
// conferida pelo CARIMBO: misturar arquivos de duas versões deixa a tela vazia. Mudou qualquer arquivo de FILES: rode python tools/versao.py.
// Imagens de art/ e icons/, fontes e Firebase: cópia guardada primeiro. Com o app parado (mensagem { resto: [monstros] }) vêm as das primeiras
// telas, as câmaras, os retratos e miniaturas da loja e as peças que a pessoa tem. As demais, e as folhas do giro (-spin), que são grandes, só
// ficam guardadas depois de usadas. Se uma imagem mudar, aumente o número em ART.
const CARIMBO = 'c57af651464d';
const APP = `habit-lab-app-${CARIMBO}`, ART = 'habit-lab-art-v10', LIBS = 'habit-lab-libs-v1';
const MONSTERS = ['esboco', 'remendo', 'lata', 'gosma', 'idolo', 'carpideira', 'pierro', 'vulto', 'planta', 'corda', 'abobora', 'dolorosa', 'lobo', 'anfitria', 'peste', 'carranca', 'careta', 'cosmonauta', 'brejo', 'harpia', 'mergulho', 'mumia', 'nosferatu', 'prometeu', 'condessa', 'dama', 'sereia', 'fungo', 'volt', 'diabrete', 'esfolado', 'visitante', 'gorgona', 'astro', 'sutura'];
const BEHIND = ['abobora', 'brejo', 'carpideira', 'diabrete', 'idolo', 'mergulho', 'mumia', 'sereia', 'sutura']; // cabeças com a imagem de trás (a mesma lista de js/art/rig.js)
const parts = (list) => list.flatMap((m) => ['head', 'head-shut', 'head-m', 'head-turn', 'head-turn-m', 'torso', 'torso-m', 'arm', 'arm-l', 'arm-m', 'arm-hold', 'arm-hold-l', 'arm-hold-m', 'arm-hold-l-m', 'arm-read', 'arm-read-l', 'arm-read-m', 'arm-lotus', 'arm-lotus-l', 'arm-lotus-m', 'head-read', 'head-read-m', 'leg-lotus', 'leg-lotus-l', 'leg-lotus-m', 'leg', 'leg-l', 'leg-m', ...(BEHIND.includes(m) ? ['head-b', 'head-turn-b', 'head-read-b'] : [])].map((k) => `art/${m}-${k}.webp`));
const FILES = [
  'index.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/config.js', 'js/i18n/en.js',
  'js/core/catalog.js', 'js/core/cloud.js', 'js/core/friends.js', 'js/core/goals.js', 'js/core/i18n.js', 'js/core/kinds.js', 'js/core/notices.js', 'js/core/photos.js', 'js/core/rules.js', 'js/core/state.js', 'js/core/store.js',
  'js/art/entrance.js', 'js/art/icons.js', 'js/art/idle.js', 'js/art/monster.js', 'js/art/rig.js', 'js/art/scene.js', 'js/art/tint.js',
  'js/ui/account.js', 'js/ui/block.js', 'js/ui/catalog.js', 'js/ui/dom.js', 'js/ui/focus.js', 'js/ui/friends.js', 'js/ui/goals.js', 'js/ui/guru.js', 'js/ui/home.js', 'js/ui/journal.js', 'js/ui/lab.js',
  'js/ui/notices.js', 'js/ui/progress.js', 'js/ui/shop.js', 'js/ui/sort.js', 'js/ui/sound.js', 'js/ui/spin.js', 'js/ui/tasks.js', 'js/ui/workshop.js',
];
const REST = [
  ...['room-on.webp', 'room-off.webp', 'grain.png', 'logo.svg', 'guru-head.webp', 'guru-body.webp', 'guru-face.webp'].map((f) => `art/${f}`),
  'icons/eye-192.png', 'icons/eye-180.png', 'icons/badge.png',
  ...parts(['esboco']), // o corpo do começo
  ...['book.webp', 'bell.webp', 'aura.webp', 'jar.webp', 'honey.webp', 'hourglass.webp', 'flask.webp', ...[1, 2, 3, 4].flatMap((n) => [`chamber-${n}.webp`, `chamber-${n}-mini.webp`])].map((f) => `art/${f}`),
  ...MONSTERS.flatMap((m) => ['card', 'head-mini', 'torso-mini', 'arm-mini', 'leg-mini'].map((k) => `art/${m}-${k}.webp`)),
];

/** Guarda aos poucos o que ainda falta. Se for interrompido, continua na próxima visita. Para quando chega versão nova, que só entra com este parado. */
async function saveRest(mine) {
  const cache = await caches.open(ART), have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname.split('/').slice(-2).join('/')));
  const queue = [...REST, ...parts(mine.filter((m) => MONSTERS.includes(m)))].filter((f) => !have.has(f));
  await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length && !self.registration.installing && !self.registration.waiting) await cache.add(new Request(queue.shift(), { cache: 'no-cache' })).catch(() => {}); }));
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

const hex = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');
const fresh = async (f, tries = 3) => {
  try {
    const res = await fetch(new Request(f, { cache: 'reload' }));
    if (!res.ok) throw new Error(`${f}: ${res.status}`);
    return { f, type: res.headers.get('Content-Type'), body: await res.arrayBuffer() };
  } catch (e) { if (tries > 1) return fresh(f, tries - 1); throw e; }
};
/** Baixa o código inteiro e só guarda se for exatamente o desta versão. Se falhar, a cópia anterior continua valendo e o navegador tenta depois. */
async function saveCode() {
  const files = await Promise.all(FILES.map((f) => fresh(f))), sums = await Promise.all(files.map(async (x) => `${x.f} ${await hex(x.body)}\n`));
  if ((await hex(new TextEncoder().encode(sums.join('')))).slice(0, 12) !== CARIMBO) throw new Error('A versão nova ainda não chegou inteira.');
  const cache = await caches.open(APP);
  await Promise.all(files.map((x) => cache.put(x.f, new Response(x.body, { headers: { 'Content-Type': x.type } }))));
}

self.addEventListener('install', (e) => { e.waitUntil(saveCode().then(() => Promise.race([saveFonts().catch(() => {}), new Promise((ok) => setTimeout(ok, 4000))])).then(() => self.skipWaiting())); });

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('habit-lab-') && ![APP, ART, LIBS].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isLib = (url) => url.hostname === 'fonts.gstatic.com' || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'));

const HOME = new URL('./', self.location.href).pathname, CODE = new Set(FILES);

/** O código desta versão. A rede só entra se o navegador apagou a cópia. */
async function code(req, path) {
  const cache = await caches.open(APP);
  return (await cache.match(path || 'index.html')) || fetch(req);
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
  if (url.origin === location.origin) {
    const path = url.pathname.slice(HOME.length); // a partir da raiz do app: js/art/ é código, só art/ é imagem
    if (!path || CODE.has(path)) e.respondWith(code(e.request, path));
    else if (/^(art|icons)\//.test(path)) e.respondWith(cacheFirst(e.request, ART));
  } else if (isLib(url)) e.respondWith(cacheFirst(e.request, LIBS));
  else if (url.hostname === 'fonts.googleapis.com') e.respondWith(staleThenFresh(e.request));
});

// Aviso que chegou com o app fechado (pasta push/). O iPhone exige mostrar sempre; no Chrome, com o app na frente, a própria tela já avisa.
self.addEventListener('push', (e) => {
  let d;
  try { d = e.data.json(); } catch { d = { title: 'Habit Lab' }; }
  const timer = d.tag === 'timer';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((wins) => {
    if (/timer|chamado/.test(d.tag) && 'userAgentData' in navigator && wins.some((w) => w.focused)) return;
    return self.registration.showNotification(d.title, { body: d.body, tag: d.tag, icon: 'icons/eye-192.png', badge: 'icons/badge.png', data: { url: d.url }, requireInteraction: timer, vibrate: timer ? [400, 150, 400, 150, 800] : [200, 100, 200] });
  }));
});

/** Tocou no aviso: abre o app na tela certa. */
self.addEventListener('notificationclick', (e) => {
  const url = e.notification.data?.url || './';
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => { if (!w[0]) return self.clients.openWindow(url); w[0].postMessage({ go: url.split('#')[1] || '' }); return w[0].focus(); }));
});
