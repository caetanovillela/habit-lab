// Adaptador do Firebase: contas por e-mail e senha + Firestore.
// O resto do app só conhece os métodos desta classe.
import { t, locale } from './i18n.js';

const SDK = 'https://www.gstatic.com/firebasejs/12.12.0/';

const MESSAGES = {
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Use "Entrar".',
  'auth/invalid-email': 'Esse e-mail não parece válido. Confira se falta algo.',
  'auth/weak-password': 'Senha curta demais. Use pelo menos 8 caracteres.',
  'auth/password-does-not-meet-requirements': 'Senha fraca demais. Misture letras e números.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/user-disabled': 'Essa conta foi desativada.',
  'auth/too-many-requests': 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
  'auth/network-request-failed': 'Sem conexão. Confira a internet e tente de novo.',
  'auth/operation-not-allowed': 'O login por e-mail e senha está desligado no Firebase. Ative em Authentication > Sign-in method.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'A chave do Firebase em js/config.js não é válida.',
  'auth/requires-recent-login': 'Por segurança, saia e entre de novo antes de apagar a conta.',
};
export const cloudMessage = (e) => (MESSAGES[e?.code] ? t(MESSAGES[e.code]) : t('Não deu certo ({0}). Tente de novo.', e?.code || e?.message || t('erro desconhecido')));

const plain = (v) => JSON.parse(JSON.stringify(v)); // o Firestore recusa `undefined`

export class Cloud {
  constructor(config) { this.config = config; }

  async init(onUser) {
    const [app, auth, fs] = await Promise.all(['app', 'auth', 'firestore'].map((m) => import(`${SDK}firebase-${m}.js`)));
    this.a = auth; this.f = fs;
    const instance = app.initializeApp(this.config);
    this.auth = auth.initializeAuth(instance, { persistence: [auth.indexedDBLocalPersistence, auth.browserLocalPersistence] });
    this.auth.languageCode = locale();
    this.db = fs.getFirestore(instance);
    auth.onAuthStateChanged(this.auth, (u) => onUser(u && { uid: u.uid, email: u.email }));
  }

  signUp(email, password) { return this.a.createUserWithEmailAndPassword(this.auth, email, password); }
  signIn(email, password) { return this.a.signInWithEmailAndPassword(this.auth, email, password); }
  resetPassword(email) { return this.a.sendPasswordResetEmail(this.auth, email); }
  signOut() { return this.a.signOut(this.auth); }

  docs(uid) { return this.f.collection(this.db, 'users', uid, 'docs'); }

  listen(uid, { docs, error }) {
    return this.f.onSnapshot(this.docs(uid), { includeMetadataChanges: true }, (snap) => {
      const out = {};
      for (const c of snap.docChanges()) if (c.type !== 'removed') out[c.doc.id] = c.doc.data();
      docs(out, !snap.metadata.fromCache);
    }, error);
  }

  async push(uid, diff) {
    const batch = this.f.writeBatch(this.db), col = this.docs(uid);
    for (const [id, entries] of Object.entries(diff)) batch.set(this.f.doc(col, id), plain(entries), { merge: true });
    await batch.commit();
  }

  // Fotos: um documento por foto, em base de bytes. Cabe no plano gratuito, sem o serviço de arquivos.
  photo(uid, id) { return this.f.doc(this.f.collection(this.db, 'users', uid, 'photos'), id); }
  async putPhoto(uid, id, blob) { await this.f.setDoc(this.photo(uid, id), { type: blob.type, bytes: this.f.Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer())) }); }
  async getPhoto(uid, id) { const s = await this.f.getDoc(this.photo(uid, id)), d = s.exists() && s.data(); return d ? new Blob([d.bytes.toUint8Array()], { type: d.type }) : null; }
  deletePhoto(uid, id) { return this.f.deleteDoc(this.photo(uid, id)); }

  // Amigos e salas de foco. Quem pode ler e escrever cada coisa está em firestore.rules.
  ref(path) { return this.f.doc(this.db, ...path.split('/')); }
  put(path, data) { return this.f.setDoc(this.ref(path), plain(data)); }
  patch(path, data) { return this.f.updateDoc(this.ref(path), plain(data)); }
  drop(path) { return this.f.deleteDoc(this.ref(path)); }
  async read(path) { const s = await this.f.getDoc(this.ref(path)); return s.exists() ? s.data() : null; }
  watch(path, fn) { return this.f.onSnapshot(this.ref(path), (s) => fn(s.exists() ? s.data() : null), () => fn(null)); }
  /** Os documentos de uma coleção em que a pessoa está na lista `ids`. */
  mine(col, uid) { return this.f.query(this.f.collection(this.db, col), this.f.where('ids', 'array-contains', uid)); }
  watchMine(col, uid, fn, error) { return this.f.onSnapshot(this.mine(col, uid), (s) => fn(s.docs.map((d) => ({ id: d.id, ...d.data() }))), error); }

  async deleteAccount(password, code) {
    const user = this.auth.currentUser;
    await this.a.reauthenticateWithCredential(user, this.a.EmailAuthProvider.credential(user.email, password));
    const [all, photos] = await Promise.all([this.docs(user.uid), this.f.collection(this.db, 'users', user.uid, 'photos')].map((c) => this.f.getDocs(c)));
    const refs = [...all.docs, ...photos.docs].map((d) => d.ref);
    if (code) { // usava os amigos: some também para eles
      const [links, rooms] = await Promise.all(['friends', 'rooms'].map((c) => this.f.getDocs(this.mine(c, user.uid))));
      refs.push(...links.docs.map((d) => d.ref), ...rooms.docs.filter((d) => d.data().host === user.uid).map((d) => d.ref), this.ref(`codes/${code}`), this.ref(`people/${user.uid}`));
    }
    for (let i = 0; i < refs.length; i += 400) { const batch = this.f.writeBatch(this.db); refs.slice(i, i + 400).forEach((r) => batch.delete(r)); await batch.commit(); }
    await this.a.deleteUser(user);
  }
}
