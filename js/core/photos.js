// Fotos dos registros. Ficam no IndexedDB deste aparelho; com conta, uma cópia vai para a nuvem.
// Cada foto é reduzida antes de guardar, então cabe em um documento do Firestore (limite de 1 MB).
const SIDE = 1280, LIMIT = 620_000;

let opening = null;
const db = () => (opening ||= new Promise((ok, no) => {
  const r = indexedDB.open('habitlab', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('photos'); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { opening = null; no(r.error); };
}));
const run = async (mode, fn) => { const s = (await db()).transaction('photos', mode).objectStore('photos'); return new Promise((ok, no) => { const r = fn(s); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };

export const readPhoto = (id) => run('readonly', (s) => s.get(id));
export const writePhoto = (id, blob) => run('readwrite', (s) => s.put(blob, id));
export const erasePhoto = (id) => run('readwrite', (s) => s.delete(id));
export const photoIds = () => run('readonly', (s) => s.getAllKeys());

/** Diminui a imagem e tira os dados escondidos do arquivo, como o local onde foi feita. */
export async function shrink(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  let side = SIDE, blob;
  for (const quality of [0.82, 0.72, 0.6, 0.5]) {
    const k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', quality));
    if (blob.size <= LIMIT) break;
    side *= 0.85;
  }
  img.close();
  return blob;
}

const urls = new Map();
/** Endereço para mostrar a foto; busca na nuvem se ela foi tirada em outro aparelho. */
export async function photoUrl(id, app) {
  if (urls.has(id)) return urls.get(id);
  let blob = await readPhoto(id).catch(() => null);
  if (!blob && app?.cloud?.auth && app.store.cloud) {
    blob = await app.cloud.getPhoto(app.store.space, id);
    if (blob) await writePhoto(id, blob).catch(() => {});
  }
  if (!blob) return null;
  if (!urls.has(id)) urls.set(id, URL.createObjectURL(blob));
  return urls.get(id);
}
export async function dropPhoto(id, app) {
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
  await erasePhoto(id).catch(() => {});
  if (app?.store.cloud) await app.cloud.deletePhoto(app.store.space, id).catch(() => {});
}

export const toDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
export const fromDataUrl = async (url) => (await fetch(url)).blob();

/** Envia para a nuvem as fotos deste aparelho que ainda não foram. `sent` guarda quais já estão lá. */
export async function syncPhotos(app, local, ids) {
  const { store, cloud } = app, space = store.space;
  if (!store.cloud || !cloud?.auth || !navigator.onLine || syncPhotos.busy) return;
  syncPhotos.busy = true;
  try {
    const sent = new Set(local.get(`sent:${space}`, []));
    for (const id of ids) {
      if (sent.has(id) || store.space !== space) continue;
      const blob = await readPhoto(id).catch(() => null);
      if (blob) await cloud.putPhoto(space, id, blob); // sem a foto aqui, ela veio de outro aparelho e já está na nuvem
      sent.add(id);
      local.set(`sent:${space}`, [...sent]);
    }
  } catch { /* tenta de novo na próxima mudança */ } finally { syncPhotos.busy = false; }
}
