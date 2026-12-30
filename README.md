# Davi Steil — Portfólio Interativo (DaviOS)

Portfólio pessoal em formato de **computador interativo** (`DaviOS`), construído com **HTML semântico, CSS e JavaScript puro** (sem frameworks pesados nem build obrigatório).

Sou **Desenvolvedor Back-end Júnior** (Python, FastAPI & IA) e estudante de Ciência da Computação na UCB. Estou aberto a vagas de **Back-end Júnior**.

## Acessar

- **Portfólio:** https://davisteildev.github.io/davisteildev-portfolio/
- **Estudo de caso RiseUp:** https://davisteildev.github.io/davisteildev-portfolio/riseup.html
- **Currículo (uma página A4, sem telefone):** [português](https://davisteildev.github.io/davisteildev-portfolio/curriculo/Curriculo_Davi_Steil.pdf) · [inglês](https://davisteildev.github.io/davisteildev-portfolio/curriculo/Curriculo_Davi_Steil_EN.pdf)
- **LinkedIn:** https://www.linkedin.com/in/davi-steil
- **GitHub:** https://github.com/davisteildev
- **E-mail:** davipsteil@gmail.com

## Recursos do DaviOS

- **Abertura:** nome, foco, três provas e os diagramas do RiseUp e do TestBot, com atalhos para projetos, modo leitura e e-mail. A prova do DaviOS leva ao código. Nenhuma janela abre sozinha por cima.
- **Área de trabalho:** seis ícones em uma coluna: Projetos, Mapa, Competências, Sobre mim, Terminal e Contato. Os outros aplicativos abrem pelo Menu DS, também no celular, e pela busca.
- **Papel de parede:** azulejos próprios, com quartos de círculo que formam o monograma DS ao fundo. Fica parado. Quem quiser liga o papel de parede interativo em Temas e sistema, e o clique passa a girar os azulejos em onda; o comando `azulejos` faz isso a qualquer momento.
- **Barra fixa:** GitHub, LinkedIn, download do currículo no idioma em uso, `PT | EN` e a troca entre `Interativo | Leitura`. Cada ícone mostra nome e situação com o mouse ou o foco do teclado.
- **Mapa do Sistema:** uma linha liga perfil, projetos, áreas, trajetória, competências, laboratório e contato. Escolher uma área acende o que pertence a ela, e uma luz percorre os ramais até os projetos.
- **Tour guiado:** quatro paradas (RiseUp, TestBot, competências e contato), no ritmo de quem lê. O cartão nunca cobre a janela da parada.
- **Laboratório:** protótipos e iniciativas, com o que foi feito e onde isso serve hoje.
- **Português e inglês:** a troca é imediata e vale para todo o site, a busca e o terminal. O site abre em português.
- **Cinco temas:** Obsidiana, Claro, Fósforo CRT, Meia-noite e Papel Escuro, todos com contraste mínimo de 4,5:1 no texto. O tema novo se abre em círculo a partir do clique.
- **Janelas:** abrem, fecham, minimizam até o botão na barra, maximizam, redimensionam e encaixam nas bordas da tela. Posição, tamanho, tema e idioma ficam salvos no navegador. Recarregar devolve tudo como estava; numa visita nova, as janelas voltam minimizadas, e a apresentação fica à vista. A janela em uso leva um quarto de círculo na cor do aplicativo.
- **Projetos:** pasta com filtro por tecnologia e um estudo de caso para cada projeto, com endereço próprio, como `#projetos/weather`.
- **Competências:** cada tecnologia leva aos projetos que a usam.
- **Busca (`Ctrl/Cmd+K`):** encontra projetos, tecnologias, cursos e ações, com ou sem acento.
- **Terminal:** `help` lista os comandos. Tem histórico (↑ ↓) e autocomplete (Tab), e `atalhos` mostra as teclas do sistema. Para se divertir: `davifetch`, `azulejos`, `festa` e `reiniciar` (em inglês, `davifetch`, `tiles`, `party` e `reboot`).
- **Movimento com limite:** botões, menus e janelas respondem em até 220 ms, e nada na tela se repete sozinho. Com "reduzir movimento" ligado no sistema, nada anima e tudo responde na hora. A sequência de inicialização só roda a pedido, e Esc pula.
- **Modo leitura:** tudo em uma folha só, com as tecnologias ligadas aos projetos que as provam. Abre pelo botão da apresentação, pela opção `Leitura` da barra ou por `#leitura`.
- **Celular:** um aplicativo por vez, em tela cheia, e o botão Voltar funciona como se espera.
- **Teclado:** F6 alterna janelas, Esc fecha, e as setas movem a janela com o foco no ícone da barra de título. Nos menus, setas, Home e End andam pelos itens.

## Projetos em destaque

- **RiseUp — Padaria Dona Cuca** *(equipe, código privado — Residência Tecnológica UCB + Porto Digital, ago–dez 2026)* — Python, FastAPI, MySQL, Google Gemini, React/TypeScript e Pytest. Minha atuação envolveu integração da IA (Google Gemini) com o back-end, implementação do back-end em equipe e apoio na revisão/segurança do back-end (8 testes aprovados, typecheck e build limpos no ambiente local). Apresentado em estudo de caso; as capturas entram quando forem autorizadas.
- **TestBot (Cobaia)** *(individual, com apoio de IA, código privado, 2026)* — Python 3.9+ só com a biblioteca padrão, SQLite e uma ponte em Node.js com Playwright; Ollama local é opcional. Testa programas por ações, repete a falha, reduz ao menor caminho que encontrar e entrega essa prova. Não corrige código: isso fica com o dev. Tem 402 testes e 0 alarmes falsos. Os 11 defeitos reproduzidos são plantados, e nenhum bug real em produção foi encontrado até hoje.
- **The Weather App** *(pessoal, código aberto)* — JavaScript, Open-Meteo API, Geocoding API, Canvas, LocalStorage e debounce. [Demo](https://davisteildev.github.io/The-Weather-App/) · [Código](https://github.com/davisteildev/The-Weather-App)
- **RetroSound** *(pessoal, código aberto)* — HTML5, CSS3, Bootstrap 5, JavaScript e Font Awesome. [Demo](https://davisteildev.github.io/RetroSound/) · [Código](https://github.com/davisteildev/RetroSound)

## Estrutura

```text
├── index.html                    # Desktop interativo DaviOS
├── riseup.html                   # Estudo de caso compartilhável (mesma casca visual)
├── favicon.svg                   # Monograma vetorial DS.
├── css/                          # tokens (temas), desktop, windows, apps, map (mapa e tour), case-study e mobile
├── js/
│   ├── main.js                   # Monta o desktop; riseup-page.js monta riseup.html
│   ├── types.d.ts                # Contratos: projeto, aplicativo, layout e busca
│   ├── core/                     # Janelas, geometria, endereços, busca, preferências e idioma (i18n.js)
│   ├── shell/                    # Abertura (home.js), papel de parede, barra de tarefas, menus, busca, avisos e tour (tour.js)
│   ├── apps/                     # Os aplicativos (a lista está em apps/index.js)
│   │   ├── mapa/                 # Mapa do Sistema: conteúdo e desenho das linhas
│   │   └── laboratorio.js        # Laboratório
│   └── data/                     # Textos, projetos, temas e ícones
│       ├── en.js                 # Dicionário em inglês (a chave é o texto em português)
│       ├── diagrams.js           # Diagramas de arquitetura do RiseUp e do TestBot
│       ├── domains.js            # Áreas do mapa
│       ├── lab.js                # Itens do Laboratório
│       └── tour.js               # Paradas do tour
├── curriculo/
│   ├── Curriculo_Davi_Steil.html, .pdf     # Em português: o PDF sai do HTML, com npm run curriculo
│   └── Curriculo_Davi_Steil_EN.html, .pdf  # Em inglês
└── assets/
    ├── fonts/                    # Archivo e IBM Plex Mono, com as licenças
    ├── projetos/                 # Capas dos projetos (960x600)
    ├── og-preview.png            # Preview 1200x630 para LinkedIn/Open Graph
    └── riseup/                   # Espaço para 5 capturas autorizadas (ainda não incluídas)
```

## Executar localmente

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia módulos JavaScript fora de um servidor.

## Testes

```bash
npm ci
npx playwright install chromium
npm test
```

`npm run check` roda também o lint e a checagem de tipos. O site em si não tem dependências nem etapa de build: os pacotes servem só para verificar o código.

São 463 testes. Eles abrem o site em um Chromium real e conferem a abertura, os diagramas, janelas, mapa, tour, animações (ligadas, terminadas e desligadas), os dois idiomas, foco do teclado, histórico do celular, layout salvo, contraste dos temas, tamanho dos controles, falhas de carregamento e a versão sem JavaScript. O registro de cada ciclo está em [`docs/validacao.md`](docs/validacao.md).

`tests/personas.test.cjs` olha o site como cinco pessoas: adolescentes, devs sêniores, designers, recrutadores e idosos. O resultado, comparado com a versão anterior, está em [`docs/personas-relatorio.md`](docs/personas-relatorio.md).

Firefox e WebKit têm uma bateria separada, fora do `npm run check`:

```bash
npx playwright install firefox webkit   # só na primeira vez
node tests/cross-browser.cjs            # os dois; ou: node tests/cross-browser.cjs firefox
```

O conteúdo de cada aplicativo, o inglês e a busca só são baixados quando alguém os pede.

## Adicionar um projeto

1. Inclua um item em `js/data/projects.js`, seguindo o contrato `Project` de `js/types.d.ts`.
2. Se houver captura, salve um `.webp` de 960x600 em `assets/projetos/`. Sem captura, use `diagram` (desenho próprio, em `js/data/diagrams.js`) ou `scheme` (até quatro etapas, desenhadas sozinhas).
3. Acrescente título e links ao resumo estático no fim de `index.html`.
4. Traduza os textos novos em `js/data/en.js`.
5. Rode `npm run check`: os testes apontam campo vazio, link ausente, texto sem tradução e resumo desatualizado.

Mapa, pasta, busca, terminal, competências e Modo leitura leem essa lista. As decisões de arquitetura estão em [`docs/arquitetura.md`](docs/arquitetura.md).

## Currículo

Edite `curriculo/Curriculo_Davi_Steil.html` e a versão em inglês, `Curriculo_Davi_Steil_EN.html`, e rode `npm run curriculo` para atualizar os dois PDFs. Um teste falha se algum ficar desatualizado ou passar de uma página.

## Desenvolvimento e transparência

Uso ferramentas de IA para escrever e revisar código neste repositório, inclusive testes e documentação. A direção é minha: escolho o que entra, reviso as mudanças e respondo pelo resultado. Nada é publicado sem passar por lint, tipos e a suíte automatizada, e os números deste site vêm de execuções registradas em [`docs/validacao.md`](docs/validacao.md). O TestBot também foi feito com apoio de IA, como a página dele informa.

## Pendências

- **Capturas do RiseUp:** entram quando forem autorizadas. Até lá, a capa é um diagrama da arquitetura.

## Publicação

Cada push em `main` roda lint, tipos e testes no GitHub Actions. O site só é publicado se tudo passar, e só com os arquivos do site: `docs/`, `tests/` e `scripts/` ficam de fora. Pull requests rodam os testes sem publicar.

O plano para usar `davisteildev.github.io` na raiz, sem quebrar os links atuais, está em [`docs/publicacao-raiz.md`](docs/publicacao-raiz.md). Testes manuais com um agente no navegador, opcionais e fora do projeto, em [`docs/testes-exploratorios.md`](docs/testes-exploratorios.md).
