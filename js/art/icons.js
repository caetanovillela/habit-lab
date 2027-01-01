// Ícones próprios: silhuetas recortadas como estêncil em chapa. Grade de 32.
const CUT = '#0d0b09'; // cor do vão entre as formas, igual ao fundo escuro
const S = `stroke="${CUT}" stroke-width="1.3" stroke-linejoin="miter"`;
const P = (d, extra = '') => `<path d="${d}" fill="currentColor" ${S} ${extra}/>`;
const L = (d, w = 1.9) => `<path d="${d}" fill="none" stroke="${CUT}" stroke-width="${w}" stroke-linejoin="miter"/>`; // risco vazado
const B = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="miter"/>`; // barra cheia
const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" ${S}/>`;

export const HABIT_ICONS = {
  gota: ['Água', P('M16 3C21 10 26 14 26 20A10 10 0 0 1 6 20C6 14 11 10 16 3Z') + L('M11 20A5 5 0 0 0 15 25')],
  haltere: ['Treino', P('M9 13H23V19H9Z') + P('M1 11H7V21H1Z') + P('M25 11H31V21H25Z') + P('M5 6H12V26H5Z') + P('M20 6H27V26H20Z')],
  tenis: ['Corrida', P('M3 12C6 14 9 13 11 9L15 8C17 13 22 16 28 17C30 18 30 23 29 24H4C2 21 2 15 3 12Z') + L('M3 20H29M15 13L18 11M18 16L21 13')],
  maca: ['Alimentação', P('M16 11C20 7 28 9 27 18C26 25 21 30 16 27C11 30 6 25 5 18C4 9 12 7 16 11Z') + B('M16 11C16 7 17 5 20 3', 2.2) + L('M9 16C9 14 10 13 12 13')],
  lua: ['Sono', P('M20 4A12.5 12.5 0 1 0 28 21A11 11 0 0 1 20 4Z')],
  dente: ['Dentes', P('M8 5C12 3 14 6 16 6S20 3 24 5C29 8 27 15 25 19C24 23 24 29 21 29S19 21 16 21S14 29 11 29S8 23 7 19C5 15 3 8 8 5Z')],
  coracao: ['Saúde', P('M16 28C6 21 3 16 3 11C3 5 11 3 16 10C21 3 29 5 29 11C29 16 26 21 16 28Z') + L('M5 15H11L13 11L17 20L20 15H27', 2)],
  pilula: ['Remédio', P('M6 18L18 6A6 6 0 0 1 27 14L14 26A6 6 0 0 1 6 18Z') + L('M12 12L20 20')],
  livro: ['Leitura', P('M16 8C12 5 7 5 3 6V25C7 24 12 24 16 27C20 24 25 24 29 25V6C25 5 20 5 16 8Z') + L('M16 8V27M7 11H12M7 15H12M20 11H25M20 15H25', 2)],
  lapis: ['Escrita', P('M5 27L7 19L22 4L28 10L13 25Z') + L('M7 19L13 25M19 7L25 13')],
  maleta: ['Trabalho', B('M12 9V5H20V9', 2.6) + P('M3 9H29V26H3Z') + L('M3 16H29M14 14H18V19H14Z')],
  tela: ['Computador', P('M3 5H29V22H3Z') + B('M10 28H22M16 22V28') + L('M8 11L12 14L8 17M15 17H20')],
  casa: ['Casa', P('M3 16L16 4L29 16L26 17V28H6V17Z') + L('M13 28V20H19V28')],
  moeda: ['Dinheiro', C(16, 16, 12.5) + L('M20 12C18 10 12 10 12 13S20 16 20 19S14 22 12 20M16 8V24', 2.2)],
  cerebro: ['Estudo', P('M15 6C11 2 5 6 6 11C2 13 2 19 6 21C6 27 13 29 16 25C19 29 26 27 26 21C30 19 30 13 26 11C27 6 21 2 17 6Z') + L('M16 7V25M10 12C12 12 12 15 10 16M22 12C20 12 20 15 22 16', 2)],
  lista: ['Organização', P('M6 4H26V28H6Z') + L('M10 10L12 12L15 8M18 11H22M10 19L12 21L15 17M18 20H22', 2.2)],
  lotus: ['Meditação', C(16, 7, 4) + P('M16 12C11 12 10 16 9 21L4 24C6 28 26 28 28 24L23 21C22 16 21 12 16 12Z') + L('M11 24C14 21 18 21 21 24')],
  nota: ['Música', P('M11 6L27 3V21A4.500 4 0 1 1 23 17V10L15 12V24A4.500 4 0 1 1 11 20Z')],
  pincel: ['Arte', P('M27 3C30 6 20 17 16 20L12 16C15 12 24 1 27 3Z') + P('M12 16L16 20C17 26 11 29 4 27C8 25 5 19 12 16Z')],
  folha: ['Natureza', P('M5 27C2 13 11 4 28 4C29 21 20 30 8 24') + B('M4 30L9 22', 2.4) + L('M9 22C12 17 16 14 21 11')],
  sol: ['Ar livre', B('M16 1V7M16 25V31M1 16H7M25 16H31M5 5L9.500 9.500M22.500 22.500L27 27M27 5L22.500 9.500M9.500 22.500L5 27', 2.4) + C(16, 16, 6.5)],
  conversa: ['Pessoas', P('M4 5H28V21H16L9 28V21H4Z') + L('M10 11H22M10 15H18')],
  celular: ['Menos telas', P('M9 3H23V29H9Z') + L('M9 24H23') + L('M4 27L28 5', 5) + B('M4 27L28 5', 2.4)],
  vento: ['Respiração', B('M3 11H19A4 4 0 1 0 15 6M3 17H26A4 4 0 1 1 22 23M3 23H13A3.500 3.500 0 1 1 10 28', 2.8)],
  gelo: ['Frio', B('M16 2V30M4 9L28 23M28 9L4 23', 2.6) + B('M12 4L16 8L20 4M12 28L16 24L20 28M4 14L9.500 12L8 6.500M28 18L22.500 20L24 25.500M28 14L22.500 12L24 6.500M4 18L9.500 20L8 25.500', 2)],
  camera: ['Foto', P('M3 9H9L11.500 5H20.500L23 9H29V26H3Z') + `<circle cx="16" cy="17" r="5" fill="none" stroke="${CUT}" stroke-width="2.200"/>`],
  estrela: ['Outro', P('M16 3L20 12L29 13L22 19L24 29L16 24L8 29L10 19L3 13L12 12Z')],
};

const UI = {
  bio: P('M16 3C21 10 26 14 26 20A10 10 0 0 1 6 20C6 14 11 10 16 3Z') + L('M12 13C16 16 16 17 20 19M12 24C16 21 16 20 20 14', 2.2),
  mec: P('M14 3H18L19 7L22 8L26 6L28 10L25 13V17L29 19L27 23L23 22L20 25V29H15L14 25L10 23L6 25L4 21L7 18V14L4 11L6 7L10 8L13 7Z') + `<circle cx="16" cy="16" r="4" fill="${CUT}"/>`,
  alq: P('M12 3H20M13 3V12L5 25C4 28 5 29 8 29H24C27 29 28 28 27 25L19 12V3') + L('M8 21C12 18 19 24 24 20') + `<circle cx="14" cy="25" r="1.600" fill="${CUT}"/>`,
  // a moeda: uma caveira cunhada
  ficha: C(16, 16, 14.5) + `<circle cx="16" cy="16" r="11.800" fill="none" stroke="${CUT}" stroke-width="1.500"/><path d="M10.300 15.200A2.700 3 0 1 0 15 15.200A2.500 2.200 0 0 0 10.300 15.200ZM17 15.200A2.700 3 0 1 0 21.700 15.200A2.500 2.200 0 0 0 17 15.200ZM16 17.800L17.500 20.500H14.500Z" fill="${CUT}"/>` + L('M12.500 22.800H19.500M14.200 22V25M16 22V25.200M17.800 22V25', 1.3),
  raio: P('M19 2L6 18H14L11 30L26 13H17Z'),
  tubo: P('M6 5H26V9H6Z') + P('M8 9H24V24H8Z') + P('M6 24H26V28H6Z') + L('M8 15Q12 13 16 15T24 15M12 12V21', 1.7),
  monstro: P('M16 2C7 2 4 8 4 14C4 18 6 20 8 21V25H11V30H21V25H24V21C26 20 28 18 28 14C28 8 25 2 16 2Z') + `<path d="M7.500 14L13.500 12.500L13 18L8.500 18.500ZM24.500 14L18.500 12.500L19 18L23.500 18.500ZM16 18.500L17.800 22.500H14.200Z" fill="${CUT}"/>` + L('M14 25V30M18 25V30', 1.5),
  diario: P('M6 28V18H11V28Z') + P('M13.500 28V11H18.500V28Z') + P('M21 28V4H26V28Z'),
  chave: P('M12 4A8 8 0 1 0 17 18L20 21H23V24H26V28H30V23L19 13A8 8 0 0 0 12 4Z') + `<circle cx="10.500" cy="10.500" r="2.300" fill="${CUT}"/>`,
  check: B('M5 17L13 25L27 7', 4.4),
  mais: B('M16 5V27M5 16H27', 3.4),
  menos: B('M6 16H26', 3.4),
  seta: B('M4 16H26M17 7L27 16L17 25', 3),
  fogo: P('M17 2C18 8 26 11 26 20A10 10 0 0 1 6 20C6 15 10 14 10 9C13 10 14 12 14 14C17 11 17 6 17 2Z') + L('M16 27C12 26 13 21 16 19C19 21 20 26 16 27', 2),
  cadeado: B('M10 14V10A6 6 0 0 1 22 10V14', 3) + P('M6 14H26V28H6Z') + L('M16 19V23', 3),
  dado: P('M5 5H27V27H5Z') + `<g fill="${CUT}"><circle cx="11" cy="11" r="2.200"/><circle cx="21" cy="11" r="2.200"/><circle cx="16" cy="16" r="2.200"/><circle cx="11" cy="21" r="2.200"/><circle cx="21" cy="21" r="2.200"/></g>`,
  pausa: B('M11 6V26M21 6V26', 5),
  play: P('M8 4L27 16L8 28Z'),
  fechar: B('M7 7L25 25M25 7L7 25', 3),
  nuvem: P('M9 25C2 25 2 16 8 15C8 7 20 5 22 13C29 12 31 25 23 25Z'),
};

// Controles e navegação: linha fina, grade de 24.
const LINE = {
  hoje: '<circle cx="12" cy="12" r="9"/><path d="M8 12.500L11 15.500L16.500 9.500"/>',
  foco: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500V13.500L14.500 15.500M9.500 2.500H14.500"/>',
  monstro: '<path d="M8.500 18V15.900A8 8 0 1 1 15.500 15.900V18A2.500 2.500 0 0 1 13 20.500H11A2.500 2.500 0 0 1 8.500 18Z"/><circle cx="9" cy="10.500" r="1.200"/><circle cx="15" cy="10.500" r="1.200"/><path d="M12 13.500V14.500"/>',
  loja: '<path d="M5.800 8.500H18.200L19.500 20.500H4.500Z"/><path d="M8.800 11.500V7.200A3.200 3.200 0 0 1 15.200 7.200V11.500"/>',
  conjunto: '<circle cx="12" cy="5.200" r="2.700"/><path d="M8.500 10.500H15.500V15.500H8.500ZM5.200 10.500V17M18.800 10.500V17M10 18.500V21.500M14 18.500V21.500"/>',
  registro: '<path d="M5 20V13M12 20V4M19 20V9"/>',
  conta: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500C5.500 16.500 8.500 15 12 15S18.500 16.500 19.500 20.500"/>',
  mais: '<path d="M12 5V19M5 12H19"/>', menos: '<path d="M5 12H19"/>', check: '<path d="M5.500 12.500L10 17L18.500 7.500"/>',
  seta: '<path d="M5 12H19M13 6L19 12L13 18"/>', fechar: '<path d="M6 6L18 18M18 6L6 18"/>',
  cadeado: '<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8A4 4 0 0 1 16 8V11"/>',
  nuvem: '<path d="M7 19A4.500 4.500 0 0 1 6.500 10A6 6 0 0 1 18 9.500A4.800 4.800 0 0 1 17.500 19Z"/>',
  dado: '<path d="M3.500 7H7.500C12 7 12 17 16.500 17H20.500M3.500 17H7.500C9.300 17 10.400 15.400 11.300 13.500M13 10C13.800 8.300 14.900 7 16.500 7H20.500M18 4.500L20.500 7L18 9.500M18 14.500L20.500 17L18 19.500"/>',
  pausa: '<path d="M8.500 5.500V18.500M15.500 5.500V18.500"/>', play: '<path d="M8 5.500L18 12L8 18.500Z"/>',
  giraE: '<path d="M16 16.500C18.700 15.700 20.500 14 20.500 12C20.500 9 16.700 7 12 7S3.500 9 3.500 12C3.500 14.500 6.300 16.500 10 17M7.200 13.800L10.200 17L7.200 20.200"/>',
  giraD: '<path d="M8 16.500C5.300 15.700 3.500 14 3.500 12C3.500 9 7.300 7 12 7S20.500 9 20.500 12C20.500 14.500 17.700 16.500 14 17M16.800 13.800L13.800 17L16.800 20.200"/>',
  busca: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16L20.500 20.500"/>', volta: '<path d="M19 12H5M11 6L5 12L11 18"/>', lixo: '<path d="M5 7H19M9.500 7V4.500H14.500V7M7 7L8 20H16L17 7M10.500 11V16M13.500 11V16"/>',
  sobe: '<path d="M6 14.500L12 8.500L18 14.500"/>', desce: '<path d="M6 9.500L12 15.500L18 9.500"/>',
  retrato: '<path d="M4 8.500H7.500L9 6H15L16.500 8.500H20V18.500H4Z"/><circle cx="12" cy="13.200" r="3.200"/>', dia: '<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10H20M8.500 3.500V7M15.500 3.500V7"/>',
  alca: '<path stroke-width="2.800" d="M9 6.500V6.510M15 6.500V6.510M9 12V12.010M15 12V12.010M9 17.500V17.510M15 17.500V17.510"/>',
  ordem: '<path d="M7.500 5V19M4 15.500L7.500 19L11 15.500M16.500 19V5M13 8.500L16.500 5L20 8.500"/>',
  sino: '<path d="M6 16.500C7.300 15 7.300 13.500 7.300 10.800A4.700 4.700 0 0 1 16.700 10.800C16.700 13.500 16.700 15 18 16.500ZM10.300 19.500A2 2 0 0 0 13.700 19.500M12 6V4"/>',
  escudo: '<path d="M12 3.500L19 6V11.500C19 16 16 19 12 20.500C8 19 5 16 5 11.500V6Z"/><path d="M9 9L15 15M15 9L9 15"/>',
  amigos: '<circle cx="9" cy="8.500" r="3.300"/><path d="M3 19.500C3.600 16 6 14.500 9 14.500S14.400 16 15 19.500M15 5.400A3.300 3.300 0 0 1 15 11.600M17.500 14.900C19.500 15.700 20.700 17.200 21 19.500"/>',
  relogio: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7V12L15.500 14"/>',
  copiar: '<rect x="8.500" y="8.500" width="11" height="11" rx="2.500"/><path d="M15.500 8.500V7A2.500 2.500 0 0 0 13 4.500H7A2.500 2.500 0 0 0 4.500 7V13A2.500 2.500 0 0 0 7 15.500H8.500"/>',
  enviar: '<path d="M12 15V4M8 8L12 4L16 8M5 13V17.500A2.500 2.500 0 0 0 7.500 20H16.500A2.500 2.500 0 0 0 19 17.500V13"/>',
  editar: '<path d="M4.500 19.500L5.500 15.500L16 5A2 2 0 0 1 19 8L8.500 18.500Z"/>',
};

export const icon = (name, cls = '') => {
  if (LINE[name]) return `<svg class="ico line ${cls}" viewBox="0 0 24 24" aria-hidden="true">${LINE[name]}</svg>`;
  const body = UI[name] ?? HABIT_ICONS[name]?.[1] ?? HABIT_ICONS.estrela[1];
  return `<svg class="ico ${cls}" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
};
