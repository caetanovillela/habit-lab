// Bloqueio de apps durante o foco. Um site não consegue bloquear outros apps, então quem bloqueia é o próprio celular:
// no iPhone, uma automação do Atalhos pergunta ao serviço de avisos se há foco rodando; no Android, o Modo sem distrações.
import { pushUrl } from '../config.js';
import { t } from '../core/i18n.js';
import { icon } from '../art/icons.js';
import { dialog, toast, esc } from './dom.js';
import { blockUrl, blockSeen, syncNotices } from './notices.js';

export const blocking = (app) => !!app.store.docs.profile.blocker?.v;

const steps = (list) => `<ol class="steps">${list.map((x) => `<li>${x}</li>`).join('')}</ol>`;
function iphone(app) {
  if (!pushUrl) return `<p>${t('No iPhone o bloqueio depende do serviço de avisos, que ainda não foi ligado neste site.')}</p>`;
  const url = blockUrl(app);
  if (!blocking(app)) return `<p>${t('O iPhone tem uma automação que roda quando um app abre. Ela pergunta ao Habit Lab se você está em foco. Se estiver, fecha o app na hora. Sem foco rodando, tudo abre normal.')}</p><p>${t('Você monta uma vez só, em uns três minutos.')}</p><button class="btn wide" data-go>${t('Criar meu endereço')}</button>`;
  return `<div class="copy"><code>${url ? esc(url) : t('Criando…')}</code><button class="btn slim" data-copy${url ? '' : ' disabled'}>${icon('copiar')}${t('Copiar')}</button></div>
    ${steps([
    t('Copie o endereço acima.'),
    t('Abra o app Atalhos, aba Automação, e toque em +. Escolha App, marque Instagram e TikTok, e deixe "Está Aberto" e "Executar Imediatamente".'),
    t('Toque em Seguinte e em Nova Automação em Branco. Procure a ação "Obter Conteúdo de URL" e cole o endereço.'),
    t('Adicione a ação "Se": se Conteúdo de URL contém {0}.', `<b>${t('foco')}</b>`),
    t('Dentro do Se, coloque "Ir para a Tela de Início". Se quiser, coloque também "Mostrar Notificação" com o Conteúdo de URL, que diz quanto falta.'),
    t('Toque em Concluído. Inicie um foco aqui e tente abrir o Instagram.'),
  ])}<p class="status" role="status"></p><p class="hint">${t('Os nomes podem mudar um pouco conforme a versão do iPhone. O endereço é só seu: não mande para ninguém, porque ele mostra se você está em foco.')}</p>`;
}
const android = () => `<p>${t('O Android já traz um bloqueio de apps. Você escolhe os apps uma vez e liga com um toque quando for focar.')}</p>${steps([
  t('Abra Configurações, depois Bem-estar digital, e procure Modo sem distrações. Em alguns aparelhos o nome é Modo foco.'),
  t('Marque o Instagram, o TikTok e o que mais distrai você.'),
  t('Abra o painel rápido, no alto da tela, toque em editar e coloque o botão desse modo junto do Wi-Fi.'),
  t('Ao iniciar o foco aqui, toque nesse botão. Os apps ficam travados até você desligar.'),
])}<p class="hint">${t('Dá para programar dias e horários nessa mesma tela. O Habit Lab não consegue ligar esse modo sozinho.')}</p>`;

export function openBlock(app) {
  let tab = /android/i.test(navigator.userAgent) ? 'android' : 'iphone', timer = 0;
  const d = dialog(`<div class="dlg-head"><h2>${t('Bloquear apps no foco')}</h2><button class="x" data-close="" aria-label="${t('Fechar')}">${icon('fechar')}</button></div>
    <div class="seg" role="group" aria-label="${t('Seu celular')}">${[['iphone', 'iPhone'], ['android', 'Android']].map(([id, name]) => `<button data-tab="${id}">${name}</button>`).join('')}</div><div class="guide"></div>`, { onClose: () => clearInterval(timer) });
  const box = d.querySelector('.guide');
  const check = async () => {
    const el = box.querySelector('.status'), seen = el && await blockSeen(app).catch(() => 0);
    if (el) { const on = seen > 0; el.innerHTML = on ? `${icon('check')}${esc(t('Funcionando. O iPhone consultou {0}.', new Date(seen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })))}` : esc(t('Ainda não vi o iPhone consultar. Assim que a automação rodar, aparece aqui.')); el.classList.toggle('on', on); }
  };
  const draw = () => {
    d.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === tab));
    box.innerHTML = tab === 'iphone' ? iphone(app) : android();
    clearInterval(timer);
    if (!box.querySelector('.status')) return;
    if (blockUrl(app)) { check(); timer = setInterval(check, 5000); } else timer = setInterval(() => blockUrl(app) && draw(), 400); // o endereço chega do serviço
  };
  d.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-tab], [data-go], [data-copy]');
    if (!b) return;
    if (b.dataset.tab) { tab = b.dataset.tab; return draw(); }
    if ('go' in b.dataset) { app.store.apply([{ doc: 'profile', key: 'blocker', value: { v: true } }]); syncNotices(app, 0); return draw(); }
    try { await navigator.clipboard.writeText(blockUrl(app)); toast(t('Endereço copiado.')); } catch { getSelection().selectAllChildren(box.querySelector('code')); }
  });
  draw();
}
export const blockActions = { block: (app) => openBlock(app) };
