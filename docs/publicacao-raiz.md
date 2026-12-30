# Publicar na raiz: `davisteildev.github.io`

Plano, ainda não executado. Nada aqui foi criado no GitHub. Situação conferida em 30/12/2026:

| Endereço | Resposta |
| --- | --- |
| `https://davisteildev.github.io/` | 404 |
| `https://davisteildev.github.io/davisteildev-portfolio/`, `riseup.html` e o PDF em português | 200 |
| `https://davisteildev.github.io/The-Weather-App/` e `/RetroSound/` | 200 |
| Repositórios `davisteildev.github.io` e `davisteildev/davisteildev` | 404 na API pública: não existem ou são privados |

## Recomendação

Fazer só a **etapa 1**: a raiz vira uma porta de entrada para o endereço atual. Dá um link curto para divulgar, e nenhuma das 17 ocorrências precisa mudar. A **etapa 2**, mudar o site de lugar, só compensa se o endereço curto precisar aparecer na barra do navegador.

## Inventário do endereço atual

São 17 ocorrências de `davisteildev.github.io/davisteildev-portfolio/`: 15 em texto e uma dentro de cada PDF. O pedido original citava 16.

| Arquivo | Linhas | Ocorrências | O que é |
| --- | --- | --- | --- |
| `index.html` | 10, 19, 20, 27 | 4 | `canonical`, `og:url`, `og:image`, `twitter:image` |
| `riseup.html` | 10, 18, 19 | 3 | `canonical`, `og:url`, `og:image` |
| `js/data/profile.js` | 16 | 1 | `portfolioUrl` |
| `curriculo/Curriculo_Davi_Steil.html` e `_EN.html` | 297 em cada um | 2 | Link do portfólio |
| `curriculo/Curriculo_Davi_Steil.pdf` e `_EN.pdf` | binário | 2 | O mesmo link; muda com `npm run curriculo` |
| `README.md` | 9, 10, 11 (duas) | 4 | Seção Acessar |
| `tests/dados.test.cjs` | 167 | 1 | Endereço que o teste de metadados espera |

Para refazer a conta (o próprio plano fica de fora):

```bash
git grep -oI "davisteildev\.github\.io/davisteildev-portfolio/" -- ':!docs/publicacao-raiz.md' | wc -l
grep -aoE "davisteildev\.github\.io/davisteildev-portfolio/" curriculo/*.pdf | wc -l
```

O resto do site usa caminhos relativos e funciona em qualquer pasta.

## O que não pode acontecer

- **Renomear `davisteildev-portfolio`.** O GitHub redireciona quase tudo de um repositório renomeado, [menos o endereço do site](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository). Todo link já enviado daria 404.
- **Criar na raiz uma pasta chamada `davisteildev-portfolio`, `The-Weather-App` ou `RetroSound`.** A documentação do GitHub não diz qual dos dois sites responde nesse caso.
- **Redirecionar automaticamente na página 404 da raiz.** Não está documentado se ela também vale para os sites de projeto. Um link simples basta.
- **Redirecionar os PDFs.** O GitHub Pages não tem redirecionamento de servidor, e um PDF não redireciona sozinho. Os arquivos antigos precisam continuar no lugar.

## Etapa 1: porta de entrada

1. Criar o repositório público `davisteildev.github.io`, com `index.html` e `mudou.js`.
2. Em Settings → Pages, publicar a partir do ramo `main`, pasta raiz.
3. Conferir os seis endereços da tabela do começo. Só o primeiro deve mudar, de 404 para 200.

`index.html`:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'">
  <title>Davi Steil — Portfólio</title>
  <link rel="canonical" href="https://davisteildev.github.io/davisteildev-portfolio/">
  <meta property="og:title" content="Davi Steil — Back-end com Python, FastAPI, SQL &amp; APIs REST">
  <meta property="og:url" content="https://davisteildev.github.io/davisteildev-portfolio/">
  <meta property="og:image" content="https://davisteildev.github.io/davisteildev-portfolio/assets/og-preview.png">
  <script src="mudou.js" data-de="/" data-para="/davisteildev-portfolio/"></script>
  <noscript><meta http-equiv="refresh" content="0; url=/davisteildev-portfolio/"></noscript>
</head>
<body><p><a href="/davisteildev-portfolio/">Abrir o portfólio de Davi Steil</a></p></body>
</html>
```

`mudou.js`:

```js
/* Leva ao endereço novo com o mesmo caminho, busca e #. O meta refresh perderia o #. */
const { de, para } = document.currentScript.dataset;
location.replace(para + location.pathname.slice(de.length) + location.search + location.hash);
```

Para desfazer, basta apagar o repositório novo: nada do atual mudou.

## Etapa 2, opcional: o site na raiz

A ordem é o que evita queda: o endereço novo entra no ar inteiro antes de o antigo mudar.

1. **Preparar.** Trocar o endereço nas 15 ocorrências em texto e rodar `npm run curriculo && npm run check`. Se o código também mudar de repositório, trocar `sourceUrl`, em `js/data/profile.js`, e os endereços fixos em `index.html`, `js/apps/lixeira.js` e `tests/inicio.test.cjs`.
2. **Publicar o novo.** Enviar o código para `davisteildev.github.io`, com o mesmo `pages.yml`. O antigo continua no ar, sem mudança.
3. **Conferir o novo:** `/`, `/riseup.html`, `/#leitura`, `/#projetos/testbot` e os dois PDFs.
4. **Só então trocar o conteúdo do antigo** pelos arquivos da tabela abaixo.
5. **Conferir o antigo** com o comando do fim desta seção, e abrir `/The-Weather-App/` e `/RetroSound/`.

| Arquivo em `davisteildev-portfolio` | Conteúdo |
| --- | --- |
| `index.html`, `riseup.html`, `curriculo/*.html` | A página da etapa 1, com `data-de="/davisteildev-portfolio/"`, `data-para="/"` e, no `meta refresh` e no link, o destino de cada uma |
| `mudou.js` | O mesmo da etapa 1. Nas páginas de `curriculo/`, o endereço é `../mudou.js` |
| `curriculo/*.pdf` | Cópias reais dos PDFs. Quem recebeu o link antigo abre o currículo direto |
| `assets/og-preview.png` | Cópia real: prévias já publicadas apontam para ela |

Tema, idioma e janelas salvos continuam valendo, porque o navegador guarda por domínio, e ele é o mesmo.

Para desfazer, reverter o commit do passo 4: o site antigo volta como era.

```bash
for caminho in "" riseup.html curriculo/Curriculo_Davi_Steil.html curriculo/Curriculo_Davi_Steil_EN.html \
  curriculo/Curriculo_Davi_Steil.pdf curriculo/Curriculo_Davi_Steil_EN.pdf assets/og-preview.png; do
  curl -s -o /dev/null -w "%{http_code} $caminho\n" "https://davisteildev.github.io/davisteildev-portfolio/$caminho"
done   # tudo 200
```

### O que já foi testado

As duas etapas foram simuladas em um servidor local, com as páginas deste documento, em Chromium, Firefox e WebKit:

- 96 de 96 aberturas chegaram ao lugar certo, com e sem JavaScript, incluindo `/The-Weather-App/` e `/RetroSound/`.
- `#projetos/testbot` e `#leitura` sobrevivem à mudança quando há JavaScript. Sem ele, a pessoa chega à página inicial.
- Os dois PDFs e a imagem de prévia respondem 200 no endereço antigo.

O comportamento do próprio GitHub Pages só pode ser confirmado depois da publicação.

## Perfil do GitHub: `davisteildev/davisteildev`

Um repositório público com o nome do usuário mostra o `README.md` no topo do perfil. O GitHub remove `<script>` e `<meta refresh>` de READMEs, então ele não redireciona ninguém: o melhor possível é um botão de um clique. Rascunho pronto:

```markdown
# Davi Steil

**Desenvolvedor Back-end Júnior · Python, FastAPI, SQL & APIs REST.** Estudante de Ciência da Computação na UCB, em Brasília. Aberto a vagas de Back-end Júnior.

<a href="https://davisteildev.github.io/davisteildev-portfolio/">
  <img src="https://davisteildev.github.io/davisteildev-portfolio/assets/og-preview.png" width="600" alt="Abrir o portfólio interativo de Davi Steil">
</a>

### [▶ Abrir o portfólio](https://davisteildev.github.io/davisteildev-portfolio/) · [Só ler, sem janelas](https://davisteildev.github.io/davisteildev-portfolio/#leitura)

Currículo em PDF: [português](https://davisteildev.github.io/davisteildev-portfolio/curriculo/Curriculo_Davi_Steil.pdf) · [English](https://davisteildev.github.io/davisteildev-portfolio/curriculo/Curriculo_Davi_Steil_EN.pdf)

## Projetos

- **[RiseUp](https://davisteildev.github.io/davisteildev-portfolio/riseup.html)** (equipe, código privado): plataforma de gestão para uma padaria. Integrei o Google Gemini com FastAPI e MySQL e apoiei a revisão de segurança do back-end.
- **[TestBot (Cobaia)](https://davisteildev.github.io/davisteildev-portfolio/#projetos/testbot)** (individual, com apoio de IA, código privado): testa programas por ações, como um usuário faria, e entrega a prova mínima de cada falha. Tem 402 testes e 0 alarmes falsos.
- **[DaviOS](https://github.com/davisteildev/davisteildev-portfolio)**: o código deste portfólio, em HTML, CSS e JavaScript, sem framework.
- **[The Weather App](https://davisteildev.github.io/The-Weather-App/)** e **[RetroSound](https://davisteildev.github.io/RetroSound/)**: demos no ar, com código aberto.

## Tecnologias

- **Linguagens:** Python, JavaScript, SQL, C, TypeScript
- **Back-end & IA:** FastAPI, APIs REST, Google Gemini, MySQL, SQLite, Node.js, Ollama
- **Front-end:** React, HTML5, CSS3, Bootstrap 5, Canvas
- **Qualidade & fluxo:** Pytest, unittest, Playwright, testes de integração, revisão de segurança, Git, GitHub

[LinkedIn](https://www.linkedin.com/in/davi-steil) · [davipsteil@gmail.com](mailto:davipsteil@gmail.com)
```

O atalho `#leitura` só existe depois que a v5.3 for publicada.

## O que depende do Davi

- Criar os dois repositórios e ligar o Pages no primeiro.
- Depois da etapa 2, atualizar o link no LinkedIn e no campo Website do repositório.
