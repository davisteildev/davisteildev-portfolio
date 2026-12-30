# Arquitetura do DaviOS

## Camadas

| Pasta | Responsabilidade | Pode depender de |
| --- | --- | --- |
| `js/data` | Textos, traduções, projetos, áreas, laboratório, temas e ícones | nada |
| `js/core` | Janelas, geometria, endereços, busca, idioma e preferências | `data` |
| `js/shell` | Abertura, papel de parede, barra de tarefas, menus, busca, tour e avisos | `core`, `data` e dois desenhos de `apps`: a capa (`project-cover.js`) e as provas (`proofs.js`) |
| `js/apps` | Conteúdo de cada janela | `core`, `data` |
| `js/main.js` | Liga tudo | todas |

Um aplicativo não conhece o gerenciador de janelas. Ele recebe `System`, um conjunto pequeno de ações (abrir, fechar, copiar e-mail), e por isso pode ser testado ou trocado sozinho.

## Decisões

**Tipos sem build.** O TypeScript confere o JavaScript pelos comentários JSDoc e por `js/types.d.ts`, em modo estrito. O navegador recebe os mesmos arquivos que estão no repositório.

**Uma fonte de estado.** `window-manager.js` guarda ordem, foco e posição das janelas. Barra de tarefas e ícones só acompanham.

**Uma fonte de conteúdo.** Projetos vivem em `data/projects.js`. A exceção é o resumo estático em `index.html`, que precisa existir sem JavaScript; um teste confere se ele acompanha os dados.

**O texto em português é a chave da tradução.** `t('Projetos')` procura em `data/en.js` e, sem tradução, mostra o português. Os dados continuam legíveis, e um teste falha se faltar ou sobrar uma tradução. Trocar o idioma redesenha o conteúdo das janelas, sem mexer em posição nem ordem.

**A abertura não é uma janela.** Nome, função e ações estão no HTML; `shell/home.js` completa com as provas de `data/profile.js` e os projetos que têm `highlight`. Nada abre por cima sem um clique, um link direto ou janelas deixadas abertas na visita anterior.

**Seis ícones, treze aplicativos.** `desktopIcon` e `pinned`, em `apps/index.js`, dizem quem fica na área de trabalho e na barra. Todos estão no Menu DS e na busca, que leem a mesma lista. No celular, a marca da barra do topo abre o mesmo menu, e os ícones mostram só o que os atalhos de baixo não têm.

**O papel de parede só se mexe a pedido.** `isWallpaperLive()`, em `core/preferences.js`, nasce desligado, e o interruptor de Temas e sistema fica salvo no navegador. O comando `azulejos` não depende dele.

**Só chega o que a pessoa pede.** `apps/index.js` lista nome, ícone e tamanho de cada aplicativo; o conteúdo vem com `import()` na primeira abertura. Inglês (`data/en.js`) e busca seguem a mesma regra. `shell/warm-up.js` adianta o pedido quando o ponteiro ou o foco chega ao botão. A janela abre na hora, com `aria-busy`, e o conteúdo é descartado se ela for fechada antes. Não há `modulepreload` para os módulos: no 4G lento ele fazia o JavaScript disputar com a primeira pintura e piorava o LCP.

**Diagramas são dados.** `data/diagrams.js` diz caixas e ligações; `apps/project-cover.js` calcula as setas e desenha o SVG. Cada capa leva dois desenhos, um completo e um reduzido, e o CSS mostra o que cabe com letra de 10 px ou mais (12 px no celular). As cores vêm do tema, por classe, porque a CSP não aceita estilo no elemento.

**O currículo segue o idioma.** `core/resume.js` é o único lugar que escolhe o arquivo. Links fixos do HTML levam `data-resume-pdf` e apontam para o português sem JavaScript.

**O mapa não guarda conteúdo.** `apps/mapa` lê projetos, experiências, competências e laboratório. Cada item diz a que áreas pertence (`domains`), e a linha é calculada a partir de onde as paradas ficaram na tela.

**O tour usa os aplicativos reais.** `data/tour.js` lista as paradas e `shell/tour.js` mostra o cartão. Quem abre e fecha janelas é `main.js`. O cartão tem lugar próprio: durante o tour, a área das janelas encolhe (`.is-touring`, em `css/map.css`), e a janela aberta cabe nela sem perder a posição que tinha. O cartão nunca fica por cima, e o que não faz parte da parada só perde cor: continua clicável.

**A leitura é um aplicativo com dois endereços.** `#lista` já estava em links enviados; `#leitura` é o nome que se lê na tela. `alias`, em `apps/index.js`, faz os dois abrirem a mesma folha. A barra, o botão da apresentação e o tour abrem o mesmo aplicativo, então a opção em uso está sempre certa.

**A tecnologia aponta a prova.** `apps/evidence.js` mostra os projetos e registros em que uma tecnologia foi usada, na folha e em Competências, a partir de `data/profile.js`.

**A largura do que chega depois já fica guardada.** Os atalhos da barra são desenhados por JavaScript. `--links-w`, em `css/desktop.css`, reserva o espaço deles por tamanho de tela e idioma; sem isso, a barra andava 263 px. `tests/carregamento.test.cjs` compara a posição antes e depois.

**A fonte de reserva tem as medidas da Archivo.** Até ela chegar, o texto usa uma fonte do aparelho ajustada em `css/tokens.css` (`size-adjust` e `ascent-override`). Sem isso, o nome descia 8 px na troca. `tests/carregamento.test.cjs` confere a altura antes e depois.

**O movimento nunca é o estado.** Posição, tema e janela aberta mudam na hora; a animação só mostra o caminho. As do CSS são desligadas em `css/tokens.css` com movimento reduzido, e as do JavaScript passam por `play()`, em `core/dom.js`, que não faz nada nesse caso. Assim, interromper ou não ter uma animação nunca deixa a interface pela metade. A exceção é a troca de tema: `startViewTransition` precisa fotografar o tema antigo, e o novo entra no quadro seguinte.

**O terminal pede, `main.js` liga.** Papel de parede, confete e inicialização são de `shell`; os comandos chegam a eles por `System`.

**Falhas isoladas.**

| O que falha | O que a pessoa vê |
| --- | --- |
| Um aplicativo | Um aviso na janela dele; o resto funciona |
| O arquivo de um aplicativo que não chegou | O mesmo aviso na janela; abrir de novo tenta outra vez |
| O dicionário de inglês ou a busca que não chegou | O site segue em português, com um aviso para tentar de novo |
| Um módulo no carregamento, ou JavaScript desligado | Resumo com projetos e contato |
| `localStorage` bloqueado ou com dado inválido | O layout e o tema padrão |
| Uma captura do RiseUp | A descrição do módulo |

**Nada de terceiros.** As fontes ficam no próprio site. A política de segurança (CSP) em cada página só aceita arquivos do próprio endereço.

## Como acrescentar um protótipo ou uma ideia

Um item novo em `js/data/lab.js`, no formato `LabItem` de `js/types.d.ts`, e as traduções em `js/data/en.js`. Laboratório, mapa e busca leem a mesma lista. `tests/dados.test.cjs` confere o contrato.

## Como acrescentar um aplicativo

1. Um arquivo em `js/apps` que exporta só `{ render }` (`AppModule` em `js/types.d.ts`).
2. Uma entrada em `js/apps/index.js`, com `load: () => import('./arquivo.js')`.
3. As traduções em `js/data/en.js`.

## Precisa de back-end?

Hoje, não. O conteúdo muda pouco e é público, o contato é por e-mail e LinkedIn, e as preferências são só de quem visita. Um servidor traria custo, manutenção e superfície de ataque sem resolver um problema real.

Faria sentido quando existir uma destas necessidades:

1. **Formulário de contato**, se o e-mail não bastar.
2. **Um monitor das demos públicas**. É o melhor candidato, porque precisa rodar fora do navegador e mostraria back-end de verdade.

Um desenho possível, ainda não implementado:

```text
GET  /api/status     situação das demos, com horário da última checagem
POST /api/contato    nome, e-mail e mensagem; limite por IP e campo-isca
```

- API em FastAPI, em outro repositório, com validação por Pydantic e testes com Pytest.
- CORS liberado só para o endereço do portfólio; segredos em variáveis de ambiente.
- O site continua estático. Se a API não responder, o bloco some e o e-mail continua à mostra.
- A CSP do site precisaria de `connect-src` com o endereço da API.
