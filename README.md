# Habit Lab

Rastreador de hábitos dentro de uma sala de cirurgia abandonada. Cada hábito cumprido religa as luzes e rende moedas; com moedas se compram membros, e os membros montam um monstro só seu. A estética é a dos jogos sombrios de PS2. Funciona no celular e no computador, instala como app e abre sem internet. Em português e inglês.

- **Mestre Sutura**, o guru que recebe quem chega: pergunta os objetivos, o que costuma travar e o tempo livre, e sugere hábitos
- **Hábitos** em dias certos ou tantas vezes na semana, em qualquer dia, com meta por dia, sequência e correção dos últimos 7 dias. O catálogo traz 92 prontos, e dá para criar os seus
- **Registros** dentro do hábito: fotos, anotações e medida (peso, por exemplo), com gráfico e comparação da primeira foto com a última
- **Tarefas do dia**: o que não foi feito passa para hoje
- **Câmara de foco** de 5 a 180 minutos, com quatro fases que mudam a sala e rendem mais: Pomodoro (até 25), Colmeia (26 a 59), Relojoaria (60 a 89) e Destilaria (90 ou mais)
- **Categorias de foco**: Livre, Estudo, Leitura, Meditação, Atividade física e Trabalho. Cada uma lembra o seu tempo e muda a cena: o monstro medita em lótus com uma aura, lê um livro ou ergue pesos
- **Foco com amigos**: até quatro pessoas na mesma sala, com os monstros lado a lado. Todos começam e terminam juntos
- **Avisos** quando o timer acaba e na hora de cada hábito com horário
- **Bloqueio de apps no foco**: passo a passo para o iPhone (automação do Atalhos) e para o Android (modo do próprio sistema)
- **Loja** com 35 conjuntos e 140 peças: oferta do dia, peça surpresa e a página de cada conjunto, com giro de 360°. Todo mundo começa com o mesmo corpo, o Esboço; o Sutura é o mais caro
- **Meu monstro**: cabeça, tronco, braços e pernas se misturam livremente. As tintas liberam com o nível
- **Progresso**: calendário de energia, tempo de foco por categoria (7 dias, 30 dias ou 12 meses), recordes por hábito
- **Contas** com e-mail e senha, sincronizadas entre aparelhos (Firebase)

**Abrir o app:** <https://caetanovillela.github.io/habit-lab/>

É um site estático: não há instalação nem etapa de build.

## Publicar no GitHub Pages

1. Crie um repositório público e envie estes arquivos para a branch `main`.
2. No repositório: **Settings > Pages > Deploy from a branch**, escolha `main` e `/ (root)`, salve.
3. Em um ou dois minutos o site abre em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Ligar as contas (Firebase, plano gratuito)

Este repositório já está ligado a um projeto do Firebase. Para usar o seu, siga os passos abaixo. Com `null` em `js/config.js`, o app funciona só no modo visitante, salvo no navegador.

1. Entre em <https://console.firebase.google.com> e crie um projeto. O Google Analytics é dispensável.
2. **Authentication**: comece, abra **Sign-in method** e ative **E-mail/senha**.
3. **Firestore Database**: crie o banco em modo de produção. A região `southamerica-east1` fica em São Paulo.
4. Na aba **Regras** do Firestore, cole o conteúdo de [`firestore.rules`](firestore.rules) e publique. São elas que impedem uma pessoa de ler os dados e as fotos de outra.
5. **Configurações do projeto > Seus apps > Web**: registre o app e copie o objeto `firebaseConfig`.
6. Troque o objeto que está em [`js/config.js`](js/config.js) pelo seu e envie para o GitHub.

Sempre que o `firestore.rules` mudar, repita o passo 4. A parte de amigos só funciona com as regras atuais.

O `firebaseConfig` é público por natureza: vai para todo navegador que abre o site. O GitHub pode avisar que encontrou uma chave do Google; neste caso é esperado.

## Avisos com o app fechado (Cloudflare, plano gratuito)

Um site não roda com o celular bloqueado, então quem toca o aviso na hora certa é um serviço pequeno, na pasta [`push`](push). Ele guarda só os horários, o texto de cada aviso e o endereço do navegador que vai recebê-lo, e apaga tudo quando a pessoa sai da conta. Com `pushUrl = null`, os avisos saem só enquanto o app está aberto, e o bloqueio no iPhone fica desligado.

1. Com a pasta `push` já no GitHub, abra <https://deploy.workers.cloudflare.com/?url=https://github.com/caetanovillela/habit-lab/tree/main/push>, entre na sua conta da Cloudflare e confirme. Não há chave para preencher: o serviço cria as dele na primeira vez.
2. Copie o endereço que aparece no fim (`https://habit-lab-avisos.ALGUMA-COISA.workers.dev`).
3. Ponha esse endereço em `pushUrl`, em [`js/config.js`](js/config.js), rode `python tools/versao.py` e publique.

No iPhone, os avisos só chegam com o app na Tela de Início.

## Colocar o ícone no celular

- **Android (Chrome)**: abra o site, menu ⋮, **Instalar app** ou **Adicionar à tela inicial**.
- **iPhone (Safari)**: abra o site, **Compartilhar**, **Adicionar à Tela de Início**.

## Mexer no projeto

```
python tools/serve.py        # abre em http://localhost:5173
```

Os testes rodam no navegador, em `http://localhost:5173/tests/`. A galeria com todas as peças fica em `/tests/gallery.html`.

| Pasta | O que tem |
|---|---|
| `js/core` | regras do jogo, catálogo de hábitos, dados, fotos, sincronização, Firebase |
| `js/i18n` | tradução para o inglês |
| `js/art` | catálogo dos monstros, encaixe das peças, ícones |
| `art` | imagens prontas das peças, do guru, da sala e das câmaras |
| `tools/forge` | a forja: onde as peças são esculpidas e renderizadas |
| `js/ui` | as telas |
| `sw.js` | funcionamento offline e chegada dos avisos |
| `push` | o serviço que toca os avisos com o app fechado |

**Preços e recompensas** ficam em `js/core/rules.js`. A moeda é uma só: cada entrada guarda o que rendeu em `r`, e o saldo é a soma menos o que foi gasto. **Um arquivo `.js` novo** precisa entrar nas listas de `sw.js` e `index.html`; os testes avisam se faltar.

**Antes de publicar qualquer mudança no código**, rode `python tools/versao.py`. Ele carimba a versão no `sw.js`, e os aparelhos só trocam de versão quando recebem o conjunto inteiro. Sem o carimbo novo, eles continuam na versão anterior. Um teste avisa se faltar.

**Textos**: no código a frase fica em português, dentro de `t('...')`, e a tradução em `js/i18n/en.js`. **Um hábito novo no catálogo** é uma linha em `js/core/catalog.js`.

**Metas**: ficam no documento `metas`, e cada hábito guarda em `goal` a meta a que serve. As sugestões saem de `js/core/goals.js`: para o app entender uma palavra nova, ponha em `WORDS` (assunto) ou em `ALIAS` (um hábito certo). De 26 de dezembro a 10 de janeiro o Mestre Sutura abre sozinho, uma vez, a conversa das metas do ano (`offerYear`, em `js/ui/goals.js`).

**Conta com todas as peças**: `owners`, em `js/config.js`, guarda só um resumo lento e com sal do e-mail (PBKDF2). A conta certa recebe tudo ao entrar; as outras ficam no padrão.

**Código de acesso**: em Conta, "Tenho um código" libera todas as peças naquela conta. Em `js/config.js` fica só o resumo SHA-256 do código, em maiúsculas e sem traços; troque `passHash` para usar outro.

**Tintas**: `js/art/tint.js` pinta a peça uma vez, num canvas, usando a máscara `-m` dela, e guarda a imagem pronta. A cor só muda na tela quando tudo chegou.

### A forja

As peças são esculturas em código (campos de distância em GLSL), renderizadas uma vez e guardadas em `art/` como imagem. O app só mostra as imagens, então fica leve no celular. Cada peça tem também uma folha `-spin` com 24 vistas, uma a cada 15°, usada pelo giro. O braço tem, do ombro ao punho, o comprimento `ARM` (em `common.glsl.js`; se mudar, ajuste `ELBOW`, `WRIST`, `LEN` no `forge.js` e o cotovelo no CSS). O pescoço e os ombros são do tronco. Cabelo ou véu que passa por trás do pescoço sai numa imagem à parte, `-b`, que o app põe embaixo do tronco; quem tem isso está em `BEHIND`, no `js/art/rig.js`, e `index.html?neck=<monstro>` mede o que fica escondido. A nuca se dissolve na pele do pescoço, na altura `NECK`, sem costura; os braços são costurados abaixo do ombro, no ponto `SEW` (os dois em `js/art/rig.js`). Quando o corpo vira, a folha `-far` do tronco diz onde a costura do braço de trás ainda aparece. Para refazer (Windows com Microsoft Edge):

```
python tools/serve.py 5180                 # deixe aberto em outro terminal
python tools/forge/bake.py lata            # um monstro; sem nome, refaz todos
python tools/forge/cards.py                # retratos da loja, depois do bake (precisa do Pillow)
python tools/forge/bake.py --world         # sala e granulado
python tools/forge/bake.py --extra         # guru, câmaras de foco e seus objetos, e o ícone
python tools/forge/wordmark.py             # logo escrito (vetor)
python tools/forge/icon.py                 # ícones do app (precisa do Pillow)
```

Um **monstro novo** precisa de `head`, `torso`, `arm` e `leg` num módulo de `tools/forge` (`bio`, `mec`, `alq`, `guru`, `oficio`, `classicos` ou `damas`), de uma linha em `js/art/monster.js`, da altura do pescoço em `NECK`, do nome na lista de `sw.js` e do retrato (`cards.py`). Se uma imagem de `art/` mudar, aumente o número em `ART` no `sw.js`, senão os aparelhos continuam com a antiga.

Os monstros, a sala e as texturas são originais. O clima é uma homenagem ao Monster Lab (2008), sem usar nenhum material dele.

As poses do foco (`lotus`, `read`) ficam em `POSES`, no `forge.js`, com as caixas em `POSE`, no `js/art/rig.js`. Para refazer uma: `python tools/forge/bake.py lata-leg-lotus lata-arm-read lata-head-read`. As categorias ficam em `js/core/kinds.js`.
