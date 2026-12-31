// Guarda os dados neste aparelho e, quando há conta, mantém a nuvem igual.
import { emptyDocs, mergeDocs, diffDocs, isEmptyDiff } from './state.js';

const PREFIX = 'habitlab:';
export const GUEST = 'guest';
const memory = new Map(); // navegação privada pode bloquear o localStorage

const read = (k) => { try { return memory.get(k) ?? localStorage.getItem(PREFIX + k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(PREFIX + k, v); memory.delete(k); return true; } catch { memory.set(k, v); return false; } };
const erase = (k) => { memory.delete(k); try { localStorage.removeItem(PREFIX + k); } catch { /* sem armazenamento */ } };

export const local = {
  get: (k, fallback = null) => { try { return JSON.parse(read(k)) ?? fallback; } catch { return fallback; } },
  set: (k, v) => write(k, JSON.stringify(v)),
  del: erase,
};

export class Store {
  constructor() {
    this.docs = emptyDocs();
    this.space = null;       // 'guest' ou o id da conta
    this.status = 'local';   // local | syncing | synced | offline | error
    this.listeners = new Set();
    this.cloud = null;
  }

  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(reason) { for (const fn of this.listeners) fn(reason); }

  open(space) {
    this.detach();
    this.space = space;
    this.docs = mergeDocs(emptyDocs(), local.get(`data:${space}`, {}));
    this.status = 'local';
    this.emit('open');
  }

  close() { this.detach(); this.space = null; this.docs = emptyDocs(); this.emit('open'); }

  save() { if (this.space) this.stored = local.set(`data:${this.space}`, this.docs); }

  /** changes: [{ doc, key, value }] */
  apply(changes) {
    const docs = { ...this.docs };
    for (const { doc, key, value } of changes) {
      const t = Math.max(Date.now(), (docs[doc]?.[key]?.t || 0) + 1); // relógio atrasado não perde a edição
      docs[doc] = { ...docs[doc], [key]: { ...value, t } };
    }
    this.docs = docs;
    this.save();
    this.emit('change');
    this.queuePush();
  }

  absorb(docs) {
    this.docs = mergeDocs(this.docs, docs);
    this.save();
    this.emit('change');
    this.queuePush();
  }

  /** Outra aba salvou: junta sem regravar. */
  fromOtherTab(docs) {
    const merged = mergeDocs(this.docs, docs);
    if (isEmptyDiff(diffDocs(merged, this.docs))) return;
    this.docs = merged;
    this.emit('remote');
    this.queuePush();
  }

  // ---------- nuvem ----------
  attach(cloud) {
    this.detach();
    this.cloud = cloud;
    this.remote = {};
    this.ready = false; // nada é enviado antes de conhecer o que já está na nuvem
    this.setStatus('syncing');
    this.stop = cloud.listen(this.space, {
      docs: (docs, fromServer) => {
        Object.assign(this.remote, docs);
        const merged = mergeDocs(this.docs, docs);
        if (!isEmptyDiff(diffDocs(merged, this.docs))) { this.docs = merged; this.save(); this.emit('remote'); }
        if (fromServer) { const first = !this.ready; this.ready = true; if (first) this.emit('ready'); this.queuePush(0); }
        else if (!this.ready) this.setStatus('offline');
      },
      error: () => this.setStatus('error'),
    });
  }

  detach() {
    this.stop?.();
    clearTimeout(this.timer);
    this.stop = this.cloud = null;
    this.ready = false;
  }

  queuePush(wait = 700) {
    if (!this.cloud || !this.ready) return;
    clearTimeout(this.timer);
    if (wait && navigator.onLine && this.pending) this.setStatus('syncing');
    this.timer = setTimeout(() => this.push(), wait);
  }

  async push() {
    const cloud = this.cloud;
    if (!cloud || !this.ready) return;
    const diff = diffDocs(this.docs, this.remote);
    if (isEmptyDiff(diff)) return this.setStatus(navigator.onLine ? 'synced' : 'offline');
    this.setStatus(navigator.onLine ? 'syncing' : 'offline');
    try {
      await cloud.push(this.space, diff);
      if (cloud !== this.cloud) return;
      this.remote = mergeDocs(this.remote, diff);
      this.queuePush(0); // confere se algo mudou durante o envio
    } catch {
      if (cloud === this.cloud) { this.setStatus('error'); this.queuePush(15000); }
    }
  }

  get pending() { return this.cloud ? !isEmptyDiff(diffDocs(this.docs, this.remote)) : false; }
  setStatus(s) { if (s !== this.status) { this.status = s; this.emit('status'); } }
}
