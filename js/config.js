// Configuração do Firebase (contas e sincronização).
//
// Com `null` no lugar do objeto, o app funciona só no aparelho, no modo visitante.
// O passo a passo para criar o projeto no Firebase está no README.
//
// Esses valores são públicos por natureza (vão para todo navegador que abre o site).
// Quem protege os dados são as regras de firestore.rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyApn1Fy_53Pu-ZeB1io4YJjPqNENuPoBaw',
  authDomain: 'habit-lab-ff1e8.firebaseapp.com',
  projectId: 'habit-lab-ff1e8',
  storageBucket: 'habit-lab-ff1e8.firebasestorage.app',
  messagingSenderId: '77046968991',
  appId: '1:77046968991:web:f74deb09a94d74e83228aa',
};

// Serviço que entrega os avisos com o app fechado (pasta push/). Com `null`, os avisos só saem com o app aberto, e o bloqueio de apps no iPhone fica desligado.
// Depois de publicar o serviço, coloque aqui o endereço dele, sem barra no fim: 'https://habit-lab-avisos.SEU-NOME.workers.dev'.
export const pushUrl = null;

// Código que libera todas as peças da loja numa conta (tela Conta, "Tenho um código"). Aqui fica só o resumo SHA-256 dele,
// sem traços e em maiúsculas; o código em si não aparece em lugar nenhum do projeto. Para trocar, gere outro resumo.
export const passHash = '0d57f0b97710e758e65115d0696898df70c8f7d5c309f51c89a0cd7281a5a5cc';

// Conta que recebe todas as peças ao entrar, sem código. Fica só um resumo lento e com sal (PBKDF2-SHA-256) do e-mail em minúsculas:
// o endereço não aparece em lugar nenhum do projeto. As outras contas continuam no padrão.
export const owners = { salt: '2dbeab95d9dcddc44b2617d2de726038', rounds: 600000, hash: '4a2eb8929df0d19e6d9219ef513a22022292608282f72fc0e125f5d7f34fb12f' };
