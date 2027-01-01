// Entrada, idioma, cópias e ajustes da conta.
import * as R from '../core/rules.js';
import { local, GUEST } from '../core/store.js';
import { isDoc } from '../core/state.js';
import { cloudMessage } from '../core/cloud.js';
import { icon } from '../art/icons.js';
import { logo } from '../art/scene.js';
import { motionOn } from '../art/idle.js';
import { esc, dialog, confirmBox, toast } from './dom.js';
import { play, soundOn } from './sound.js';
import { t, lang, setLang, LANGS } from '../core/i18n.js';
import { renamed } from '../core/catalog.js';
import { passHash, owners } from '../config.js';
import { readPhoto, writePhoto, erasePhoto, toDataUrl, fromDataUrl } from '../core/photos.js';
import { GURU, guruFace } from './guru.js';
import { lab } from './lab.js';
import { noticesCard } from './notices.js';

/** Contas que já nascem com todas as peças (config.js). O e-mail só é comparado pelo resumo dele, neste aparelho. */
export async function ownerPass(app, { uid, email }) {
  if (!email || !crypto.subtle || local.get(`dono:${uid}`) === owners.hash) return;
  try {
    const text = new TextEncoder(), key = await crypto.subtle.importKey('raw', text.encode(email.trim().toLowerCase()), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(owners.salt), iterations: owners.rounds }, key, 256);
    const yes = [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('') === owners.hash;
    if (app.store.space !== uid) return;
    if (yes && !R.hasPass(app.store.docs)) { app.store.apply([{ doc: 'profile', key: 'pass', value: { v: true } }]); toast(t('Pronto. Todas as peças da loja são suas.')); }
    if (!yes) local.set(`dono:${uid}`, owners.hash); // não é: não precisa conferir de novo a cada abertura
  } catch (e) { console.warn('Não consegui conferir a conta', e); }
}

// ---------- boas-vindas ----------
const HERO = { head: 'diabrete-head', torso: 'remendo-torso', armL: 'lata-arm', armR: 'planta-arm', legL: 'volt-leg', legR: 'brejo-leg' };
export const welcome = (app) => lab(app, { look: Object.fromEntries(Object.entries(HERO).map(([k, v]) => [k, { v, dye: null }])), charge: 1, cls: 'hero' }) + `<section class="panel gate">
  ${logo()}<p class="lead">${t('Cumpra seus hábitos e monte um monstro, parte por parte.')}</p>
  <button class="btn big wide" data-act="auth" data-mode="up">${t('Criar conta')}</button>
  <button class="btn paper wide" data-act="auth" data-mode="in">${t('Já tenho conta')}</button>
  <button class="btn quiet wide" data-act="guest">${t('Testar sem conta')}</button>
  ${langPick()}
</section>`;

export const loading = (app) => `<section class="wait">${logo()}<p role="status">${app.store.status === 'error' ? t('Não consegui abrir seus dados na nuvem.') : t('Abrindo seu laboratório…')}</p>${app.store.status === 'error' ? `<div class="row center"><button class="btn" data-act="reload">${t('Tentar de novo')}</button><button class="btn quiet" data-act="logout">${t('Sair')}</button></div>` : ''}</section>`;
const langPick = () => `<div class="seg" role="group" aria-label="${t('Idioma')}">${Object.entries(LANGS).map(([id, name]) => `<button data-act="lang" data-lang="${id}" lang="${id}" aria-pressed="${lang === id}">${name}</button>`).join('')}</div>`;

// ---------- conta ----------
const STATUS = { local: 'Salvo só neste aparelho', syncing: 'Sincronizando…', synced: 'Tudo sincronizado', offline: 'Sem conexão. Envio quando a internet voltar.', error: 'Não consegui sincronizar. Vou tentar de novo.' };
export const statusText = (app) => t(STATUS[app.store.status]);

export function account(app) {
  const guest = app.store.space === GUEST, ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const toggle = (name, on, label) => `<label class="switch"><input type="checkbox" data-input="${name}"${on ? ' checked' : ''}><span></span>${label}</label>`;
  return `<section class="page narrow"><h1>${t('Conta')}</h1>
    <button class="card master" data-act="talk">${guruFace()}<span><b>${GURU}</b><small>${t('Conte como você está e receba novas sugestões de hábitos.')}</small></span>${icon('seta')}</button>
    <div class="card"><h2>${guest ? t('Modo visitante') : esc(app.email || t('Sua conta'))}</h2><p class="hint">${guest ? t('Seu progresso está só neste navegador. Crie uma conta para usar no celular e no computador.') : statusText(app)}</p>
      <div class="row">${guest ? `<button class="btn" data-act="auth" data-mode="up">${t('Criar conta')}</button><button class="btn paper" data-act="auth" data-mode="in">${t('Entrar')}</button>` : `<button class="btn paper" data-act="logout">${t('Sair')}</button>`}</div>
      ${R.hasPass(app.store.docs) ? `<p class="pass">${icon('check')}${t('Todas as peças da loja estão liberadas aqui.')}</p>` : `<details class="off code" data-key="code"><summary>${t('Tenho um código')}</summary><form class="row" data-submit="code"><input name="code" required maxlength="40" placeholder="${t('Código de acesso')}" aria-label="${t('Código de acesso')}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn paper">${t('Liberar')}</button></form></details>`}</div>
    ${standalone ? '' : `<div class="card"><h2>${t('Instalar no celular')}</h2>${app.installer ? `<p class="hint">${t('O Habit Lab vira um ícone e abre em tela cheia.')}</p><button class="btn" data-act="install">${t('Instalar')}</button>` : `<p class="hint">${ios ? t('No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".') : t('No Chrome do celular, abra o menu ⋮ e toque em "Instalar app" ou "Adicionar à tela inicial". No iPhone, use o Safari: Compartilhar, "Adicionar à Tela de Início".')}</p>`}</div>`}
    ${noticesCard()}
    <button class="card master" data-act="go" data-to="friends"><span class="badge">${icon('amigos')}</span><span><b>${t('Amigos')}</b><small>${t('Adicione amigos e foquem juntos.')}</small></span>${icon('seta')}</button>
    <div class="card"><h2>${t('Idioma')}</h2>${langPick()}</div>
    <div class="card"><h2>${t('Som e movimento')}</h2>${toggle('sound', soundOn(), t('Efeitos sonoros'))}${toggle('motion', motionOn(), t('Movimento dos personagens'))}</div>
    <div class="card"><h2>${t('Cópia dos dados')}</h2><p class="hint">${t('Baixe um arquivo com tudo, fotos incluídas, ou traga um arquivo de volta. Trazer junta com o que já existe.')}</p><div class="row"><button class="btn paper" data-act="export">${t('Baixar cópia')}</button><label class="btn paper"><input type="file" accept="application/json" data-input="import" class="sr">${t('Trazer cópia')}</label></div></div>
    <div class="card"><h2>${guest ? t('Recomeçar') : t('Apagar conta')}</h2><p class="hint">${guest ? t('Apaga hábitos, tarefas, registros, peças e monstro deste navegador.') : t('Apaga a conta e todos os dados, em todos os aparelhos.')}</p><button class="btn danger" data-act="${guest ? 'wipe' : 'delete-account'}">${guest ? t('Apagar tudo') : t('Apagar conta')}</button></div>
  </section>`;
}

const password = (mode) => `<label class="field">${t('Senha')}<input name="password" type="password" required minlength="${mode === 'up' ? 8 : 1}" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}"></label>`;

function authBox(app, mode) {
  if (!app.cloud) {
    dialog(`<h2>${t('Contas ainda desligadas')}</h2><p>${t('Falta ligar este site ao Firebase, o serviço gratuito que guarda as contas. O passo a passo está no README do projeto.')}</p><p>${t('Enquanto isso, o modo visitante funciona por completo neste aparelho, e o progresso pode ir para a conta depois.')}</p><div class="row end"><button class="btn" data-close="">${t('Entendi')}</button></div>`, { cls: 'small' });
    return;
  }
  const up = mode === 'up';
  const d = dialog(`<form method="dialog" class="form"><h2>${up ? t('Criar conta') : t('Entrar')}</h2>
    <label class="field">${t('E-mail')}<input name="email" type="email" required autocomplete="email" inputmode="email"></label>${password(mode)}
    ${up ? `<p class="hint">${t('Use pelo menos 8 caracteres.')}</p>` : `<button type="button" class="link" data-forgot>${t('Esqueci a senha')}</button>`}
    <p class="error" role="alert" hidden></p>
    <button class="btn wide">${up ? t('Criar conta') : t('Entrar')}</button>
    <button type="button" class="link" data-swap>${up ? t('Já tenho conta') : t('Quero criar uma conta')}</button></form>`, { cls: 'small' });
  const f = d.querySelector('form'), err = d.querySelector('.error'), go = f.querySelector('.btn');
  const fail = (m) => { err.textContent = m; err.hidden = false; };
  d.querySelector('[data-swap]').onclick = () => { d.close(); authBox(app, up ? 'in' : 'up'); };
  d.querySelector('[data-forgot]')?.addEventListener('click', async () => {
    const email = f.elements.email.value.trim();
    if (!email) { fail(t('Escreva seu e-mail acima e toque de novo em "Esqueci a senha".')); return; }
    try { await app.cloud.resetPassword(email); d.close(); toast(t('Se houver conta com esse e-mail, chega uma mensagem para criar outra senha.')); } catch (e) { fail(cloudMessage(e)); }
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true; go.disabled = true;
    app.arriving = up ? 'up' : 'in';
    try {
      await app.cloudReady;
      if (!app.cloud.auth) throw { code: 'auth/network-request-failed' };
      await app.cloud[up ? 'signUp' : 'signIn'](f.elements.email.value.trim(), f.elements.password.value);
      d.close();
    } catch (x) { app.arriving = null; fail(cloudMessage(x)); } finally { go.disabled = false; }
  });
}

export const photosIn = (app) => R.notesOf(app.store.docs).flatMap((n) => n.photos || []);
/** Tira deste aparelho os dados e as fotos do espaço aberto. */
function forget(app) {
  const { space } = app.store;
  photosIn(app).forEach((id) => erasePhoto(id).catch(() => {}));
  for (const k of ['data', 'focus', 'sent']) local.del(`${k}:${space}`);
}

export const accountActions = {
  /** Código de acesso: libera todas as peças nesta conta. As tintas continuam vindo do nível. */
  code: async (app, form, el) => {
    const text = form.get('code').toUpperCase().replace(/[^A-Z0-9]/g, ''), sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    if ([...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('') !== passHash) return toast(t('Esse código não existe. Confira as letras.'), 'bad');
    el.reset();
    play('win');
    app.store.apply([{ doc: 'profile', key: 'pass', value: { v: true } }]);
    toast(t('Pronto. Todas as peças da loja são suas.'));
  },
  auth: (app, d) => authBox(app, d.mode),
  guest: (app) => app.enter(GUEST),
  reload: () => location.reload(),
  logout: async (app) => {
    if (app.store.pending && !(await confirmBox({ title: t('Sair agora?'), text: t('Algumas mudanças ainda não foram para a nuvem. Elas ficam guardadas neste aparelho até você entrar de novo aqui.'), ok: t('Sair') }))) return;
    if (!app.store.pending && app.store.ready) { // já está na nuvem: não deixa cópia para trás
      const sent = local.get(`sent:${app.store.space}`, []);
      if (photosIn(app).every((id) => sent.includes(id))) forget(app);
    }
    app.leave();
    await app.cloud?.signOut().catch(() => {});
  },
  install: async (app) => { const p = app.installer; app.installer = null; await p?.prompt(); app.render(); },
  sound: (app, d, el) => { local.set('sound', el.checked); if (el.checked) play('pulse'); },
  motion: (app, d, el) => { local.set('motion', el.checked); document.documentElement.dataset.motion = el.checked ? 'on' : 'off'; },
  lang: async (app, d) => {
    try { await setLang(d.lang); } catch { toast(t('Sem internet para trocar o idioma agora.'), 'bad'); }
    const changes = app.store.space ? renamed(app.store.docs, lang) : [];
    if (changes.length) app.store.apply(changes); else app.render();
  },
  export: async (app) => {
    const a = document.createElement('a'), photos = {};
    for (const id of photosIn(app)) { const blob = await readPhoto(id).catch(() => null); if (blob) photos[id] = await toDataUrl(blob); }
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'habit-lab', v: 2, docs: app.store.docs, photos })], { type: 'application/json' }));
    a.download = `habit-lab-${app.today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  import: async (app, d, el) => {
    const file = el.files[0];
    el.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const ok = data.app === 'habit-lab' && Object.entries(data.docs).every(([id, doc]) => isDoc(id) && Object.values(doc).every((e) => e && typeof e.t === 'number'));
      if (!ok) throw new Error('formato');
      for (const [id, url] of Object.entries(data.photos || {})) if (/^p[a-z0-9]+$/.test(id) && /^data:image\/(jpeg|png|webp);base64,/.test(url)) await writePhoto(id, await fromDataUrl(url));
      app.store.absorb(data.docs);
      toast(t('Cópia trazida e somada ao que já existia.'));
    } catch { toast(t('Esse arquivo não é uma cópia do Habit Lab.'), 'bad'); }
  },
  wipe: async (app) => {
    if (await confirmBox({ title: t('Apagar tudo?'), text: t('Hábitos, tarefas, registros, fotos, peças e monstro somem deste navegador. Não dá para desfazer.'), ok: t('Apagar tudo'), danger: true })) { forget(app); app.leave(); }
  },
  'delete-account': (app) => {
    const d = dialog(`<form method="dialog" class="form"><h2>${t('Apagar conta?')}</h2><p>${t('Hábitos, tarefas, registros, fotos, peças e monstro somem de todos os aparelhos. Não dá para desfazer.')}</p>${password('in')}<p class="error" role="alert" hidden></p><div class="row end"><button type="button" class="btn quiet" data-close="">${t('Cancelar')}</button><button class="btn danger">${t('Apagar conta')}</button></div></form>`, { cls: 'small' });
    const f = d.querySelector('form'), err = d.querySelector('.error');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      try { app.store.detach(); await app.cloud.deleteAccount(f.elements.password.value, app.store.docs.profile.code?.v); forget(app); d.close(); app.leave(); toast(t('Conta apagada.')); }
      catch (x) { err.textContent = cloudMessage(x); err.hidden = false; if (app.store.space) app.store.attach(app.cloud); }
    });
  },
};
