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

// Código que libera todas as peças da loja numa conta (tela Conta, "Tenho um código"). Aqui fica só o resumo SHA-256 dele,
// sem traços e em maiúsculas; o código em si não aparece em lugar nenhum do projeto. Para trocar, gere outro resumo.
export const passHash = '0d57f0b97710e758e65115d0696898df70c8f7d5c309f51c89a0cd7281a5a5cc';
