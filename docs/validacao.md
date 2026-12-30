# Registro de validação

## Ciclo 18: currículos, projetos pausados e textos de perfil (30/12/2026)

Ramo `feat/davios-final-pack`, criado a partir de `feat/davios-v5.4-editorial-junior` (`f758845`), porque a v5.4 ainda não estava na `main`.

### O que mudou

- **Currículos:** título novo, um link em cada projeto e certificados com endereço. A versão com telefone fica fora do repositório.
- **README:** seção "Desenvolvimento e transparência", sobre o uso de IA. Os currículos não falam disso; o site e o README, sim.
- **Laboratório:** entraram FiscalGuard BR e Kit de preparo de exame, os dois pausados. O que está escrito saiu do código e do README de cada um. A demonstração do FiscalGuard foi executada: 50 arquivos, 22 sem achados, 24 com achados e 4 rejeitados.
- **Perfis:** textos para o GitHub e o LinkedIn em [`kit-perfil/`](kit-perfil/).
- **Site e currículos com o mesmo conteúdo:** os cursos têm os mesmos nomes, na mesma ordem e com os mesmos certificados, e o título cita as mesmas tecnologias. Saíram do site os cursos e a biblioteca de ícones que os currículos não citam. A imagem social acompanhou. Um teste em `tests/dados.test.cjs` compara tudo isso.

### Problemas encontrados

- **O PDF saía com o texto fora de ordem para quem o lê por programa.** O endereço do portfólio perdia o hífen na quebra de linha, algumas datas vinham depois dos tópicos, e "EDUCATION" virava "E D U C AT I O N". Na impressão, o endereço não quebra mais, a data segue o título e as letras dos títulos ficaram mais juntas.
- **Os itens novos desarrumaram o Mapa.** Um botão a mais empurrou os títulos para a borda, e a altura passou a mudar com o idioma. O Mapa agora mostra só o que não está pausado.
- **Um teste do celular falhava conforme a velocidade.** Ele clicava com o botão ainda entrando; o Playwright repetia o clique e rolava a página. O teste agora espera a tela parar. Quem visita não era afetado.

### Testes

- 463 no total, o mesmo número: os testes existentes foram ampliados.
- Os dois PDFs têm uma página, com 38 px livres.
- `node tests/cross-browser.cjs`: 44 cenários em cada navegador, 0 falhas no Firefox e no WebKit.

## Ciclo 17: menos coisas na tela e um objetivo só (30/12/2026)

Ramo `feat/davios-v5.4-editorial-junior`, criado a partir de `feat/davios-v5.3-reading-tour-personas` (`66b7f4e`).

### O que mudou

- **Área de trabalho:** de 12 ícones em duas colunas para 6 em uma. Saíram LEIA-ME, RiseUp, Currículo, Laboratório, Lixeira e Temas e sistema, que abrem pelo Menu DS e pela busca. No celular, a marca da barra do topo virou o botão do Menu DS.
- **Apresentação:** as provas perderam a caixa, os cartões ficaram com uma borda só, e o botão "Código do DaviOS" saiu, porque a terceira prova já leva ao código. Na barra, o ícone só ganha cor com a janela aberta.
- **Objetivo:** Desenvolvedor Back-end Júnior, no site, nos dois currículos, nos metadados e na imagem social. Um teste em `tests/dados.test.cjs` impede a volta do texto anterior.
- **Papel de parede:** parado por padrão, com um interruptor em Temas e sistema. O comando `azulejos` continua.
- **Movimento:** respostas de até 220 ms, sem mola. Saíram o pulso do botão do tour e a luz contínua do Mapa.

### Problemas encontrados

- **O nome descia 8 px quando a fonte chegava.** Já acontecia antes, mas o nome maior levou o CLS a 0,0005 em 1366×768, acima da meta de 0,0004. A fonte de reserva agora tem as medidas da Archivo.
- **Em 320 px, a marca sumia do botão do Menu DS.** O botão encolhia para os atalhos caberem. O teste do menu agora mede a marca.
- **Três cenários do Firefox e do WebKit falhavam** porque ainda procuravam o texto antigo, e um deles exigia a fonte mono no celular deitado, onde nada mais a usa. Os testes foram corrigidos.

| Tela, em 4G lento | v5.3 | v5.4 |
| --- | --- | --- |
| 1366×768, português (máximo de 5) | 0,0004 | 0,0002 |
| 1366×768, inglês (máximo de 3) | 0,0005 | 0,0000 |
| 1024×768, português (máximo de 5) | 0,0004 | 0,0001 |

### Testes

- São 14 a mais, 463 no total.
- `node tests/cross-browser.cjs`: 44 cenários em cada navegador, 0 falhas no Firefox e no WebKit.
- A Cobaia v1.1 (`e385588`) fez 1.620 ações reais contra esta versão: 0 falhas e 1.620 com efeito. Foram 810 a partir da abertura e 810 abrindo em `#leitura`, 270 por tamanho de tela em cada rodada. A ponte era uma cópia temporária, com os ícones e o Menu DS atuais. Nenhuma rodada sorteou o interruptor do papel de parede nem `tema_obsidian`; os dois têm teste próprio.
- As cinco personas estão em [`personas-relatorio.md`](personas-relatorio.md).

## Ciclo 16: modo leitura, tour sem cobertura e cinco personas (30/12/2026)

Ramo `feat/davios-v5.3-reading-tour-personas`, criado a partir de `perf/davios-v5.2-speed-crossbrowser`.

### Pré-auditoria da v5.2

**`js/theme-boot.js`.** Uma mudança: quem já escolheu inglês recebe um `modulepreload` de `js/data/en.js`. O inglês passou a ser baixado sob demanda, e sem isso só seria pedido depois dos outros módulos. A linha vem depois de o tema ser aplicado, e a CSP aceita, porque o arquivo é do próprio site.

**`js/riseup-page.js`.** Uma mudança: `startLanguage()` ganhou `await`, porque o dicionário agora chega depois. A página só é montada com o idioma certo.

As duas páginas, em português e inglês, foram abertas em quatro situações na `main`, na v5.2 e nesta versão:

| Situação | `main` | v5.2 e v5.3 |
| --- | --- | --- |
| Normal, com o tema Claro salvo | Tema certo antes da primeira pintura | Igual |
| Sem JavaScript | Aparece o resumo (`#staticProfile`) | Igual |
| O módulo principal não chega | Aparece o resumo | Igual |
| Só `en.js` não chega | A página inteira cai para o resumo, até em português | O site funciona, em português |

Nenhuma violação de CSP em nenhuma delas.

**Testes que só passam no Chromium.** O ciclo 15 dizia que eram seis. Está errado. Com os 379 testes da v5.2 em cada navegador, falham 9 no Firefox e 14 no WebKit, 16 no total sem repetir:

| Teste | Onde falha | Motivo |
| --- | --- | --- |
| tablet: arrastar com o dedo move a janela | Os dois | `newCDPSession` só existe no Chromium |
| contraste no tema obsidian, claro, crt, midnight e paper-dark: controles sob o mouse (5) | Os dois | O mesmo |
| e-mail: o botão clicado confirma sem mudar de tamanho e volta ao normal | Os dois | O Playwright não tem a permissão da área de transferência: `clipboard-read` no Firefox, `clipboard-write` no WebKit |
| currículo (pt-BR) e currículo (en): a impressão cabe em uma página, com folga (2) | Firefox | Sobram 12,97 px, e o teste pede 15. Cabe em uma página; quem gera o PDF é o Chromium |
| idioma: começa em português e troca na hora, sem recarregar nem perder as janelas | WebKit | O WebKit não dá foco a um botão clicado com o mouse, e o teste confere o foco |
| trocar o idioma no fim do mapa não move a página | WebKit | 489 em vez de 490: arredondamento de 1 px |
| contraste nos 5 temas: aplicativos, menus e busca (5) | WebKit | **Defeito do site:** o cartão do tour cobria um botão do Mapa. Corrigido neste ciclo |

**CLS no computador em 4G lento.** `PerformanceObserver` com `sources` apontou `div.taskbar-right`, que andava 263 px. `.quick-links` nascia vazio e só ganhava largura quando o JavaScript desenhava os atalhos. Na v5.2, `#taskbarApps` passou a se mover 3 px no mesmo quadro, por causa da troca da fonte, e isso dobrou a área contada. Agora a largura fica reservada no CSS.

| Tela, em 4G lento | `main` | v5.2 | v5.3 |
| --- | --- | --- | --- |
| 1366×768, português | 0,0058 | 0,0102 | 0,0004 |
| 1366×768, inglês | — | 0,0005 | 0,0005 |
| 1024×768, português | — | 0,0078 | 0,0004 |

### O que mudou

- **Modo leitura:** botão na abertura, `#leitura` como segundo endereço de `#lista`, âncoras, saída à vista e tecnologias que mostram onde foram usadas. O nome é um só no botão, na janela e na busca; antes, a janela se chamava Modo Recrutador.
- **Tour:** RiseUp, TestBot, Competências e Contato, com o Mapa oferecido no fim. O cartão tem lugar próprio e não cobre mais nada.
- **Tamanhos:** ações principais com 40×40 px no computador e 44×44 px no celular; frases com 14 px ou mais no computador.

### Problemas encontrados pelos testes novos

- **A área de trabalho saía do lugar.** O papel de parede é mais largo que a tela, e `overflow: hidden` ainda deixa o navegador rolar por conta própria. Em 1024 px, a janela aparecia 212 px fora do lugar em 56 de 105 aberturas do tour na v5.2, com a máquina ocupada. Com `overflow: clip`, 0 de 104. Aparecia como falha intermitente, e não era do teste.
- **Reiniciar no computador deixava o `#` no endereço,** e o mesmo link não abria de novo.
- **No celular, a resposta das tecnologias cobria o título da seção** antes de haver uma escolha.

### Testes

- São 70 a mais, 449 no total: 27 em `tests/personas.test.cjs`, 23 em `tests/leitura.test.cjs` e o restante no tour, na barra, no carregamento e na área de trabalho.
- A suíte das personas também rodou contra a v5.2. A comparação está em [`personas-relatorio.md`](personas-relatorio.md).
- `node tests/cross-browser.cjs`: 44 cenários em cada navegador, 0 falhas no Firefox e no WebKit. O novo é `#leitura`.
- A Cobaia v1.1 (`e385588`) fez 1.620 ações reais contra esta versão: 0 falhas e 1.620 com efeito. Foram 810 com a ponte original e 810 abrindo em `#leitura`, 270 por tamanho de tela em cada rodada.
- A ponte original procura o botão do Modo Recrutador, que não existe mais, e por isso nunca o clica no computador. A rodada de `#leitura` usou uma cópia temporária dela, com os botões atuais da leitura e do tour. No computador, essa rodada não sorteou `tour_leitura`, `tema_obsidian` nem `relogio_tema_crt`; os três têm teste próprio.

### Limitações

- O WebKit do Playwright no Windows não é o Safari. Falta conferir em aparelhos reais.
- As personas são critérios medidos, e não pessoas. Nenhum adolescente, recrutador ou idoso usou esta versão.
- O leitor de tela não foi testado: foram conferidos nomes, papéis e ordem no código da página.
- As medições são de laboratório, em uma máquina.

## Ciclo 15: carregamento sob demanda, Firefox e WebKit (30/12/2026)

### Medição

Antes é o ramo `main` (`b4406c1`). As duas versões foram abertas de forma alternada, na mesma máquina, com HTTP/2 e gzip. Mediana de 7 aberturas; 4G lento é 1,6 Mbps, 150 ms de latência e CPU 4× mais lenta. Os tempos estão em ms.

| Tela e rede | Pedidos | KB | LCP | DOMContentLoaded | Load | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| 1366×768, normal | 72 → 49 | 239 → 192 | 80 → 84 | 127 → 117 | 142 → 133 | 0,0055 → 0,0055 |
| 1366×768, 4G lento | 72 → 49 | 239 → 192 | 1176 → 1168 | 2138 → 1679 | 2304 → 1943 | 0,0058 → 0,0102 |
| 390×844, normal | 72 → 49 | 239 → 192 | 64 → 64 | 101 → 86 | 115 → 98 | 0 → 0 |
| 390×844, 4G lento | 72 → 49 | 239 → 192 | 1192 → 1180 | 2127 → 1694 | 2261 → 1896 | 0,0005 → 0,0004 |

- O LCP não mudou: a primeira tela já vinha pronta no HTML. O ganho está em quando a interface responde.
- Os "4,2 s" citados antes eram o tempo até a interface ficar pronta, em HTTP/1.1 sem compressão, e não o LCP.
- `modulepreload` dos módulos e `preload` da IBM Plex Mono foram medidos e descartados: o primeiro piorou o LCP de 1,2 s para 2,0 s, e o segundo não mudou nada.

### Problemas corrigidos

- **Tudo era baixado na abertura:** os 13 aplicativos, o inglês e a busca agora chegam no primeiro uso, ou quando o ponteiro ou o foco passa pelo botão. Se o arquivo não chegar, só aquela parte avisa, e dá para tentar de novo.
- **Mapa no WebKit:** desenhar as linhas dentro do aviso de tamanho gerava o erro `ResizeObserver loop completed with undelivered notifications`. O desenho passou para o quadro seguinte.
- **Rolagem do Mapa, em todos os navegadores:** trocar o idioma no fim da página voltava 12 px, porque a rolagem era devolvida antes de a altura final existir.

### Testes

- São 18 a mais: 17 em `tests/carregamento.test.cjs` e um da rolagem do Mapa. Um deles limita a abertura a 40 arquivos JavaScript; eram 62.
- `node tests/cross-browser.cjs` roda 43 cenários em cada navegador.
- A suíte principal também rodou uma vez no Firefox e no WebKit para procurar outros defeitos. Seis testes dependem do protocolo do Chromium. As outras falhas eram do teste: leitura antes da hora, arredondamento e páginas do mesmo Firefox disputando o ponteiro. **Correção do ciclo 16:** a contagem estava incompleta, e cinco dessas falhas eram do site.
- A Cobaia v1.1 (`e385588`) fez 810 ações reais contra esta versão, 270 por tamanho de tela: 0 falhas e 810 com efeito. No computador, `modo_recrutador` e `relogio_tema_crt` não foram sorteadas.

### Limitações

- O WebKit do Playwright no Windows não é o Safari. Ele aplica o peso e a largura da Archivo ao espaçamento, mas não ao desenho das letras, e os títulos saem mais finos. Falta conferir em um Safari real.
- Firefox e WebKit não rodam na publicação, que instala só o Chromium.
- As medições são de laboratório, em uma máquina, e não de visitantes.

## Ciclo 14: correções da auditoria independente (29/12/2026)

### Problemas corrigidos

- **Ações repetidas na abertura:** no computador, o currículo fica só na barra. No celular, currículo e projetos saíram do cartão, porque já estão no topo e nos atalhos de baixo; o Modo leitura virou a ação principal.
- **Fundo brigando com a janela:** com uma janela à mostra, a apresentação cai para 24% de opacidade. Continua clicável, acende com o foco do teclado e volta inteira quando a janela é minimizada ou fechada.
- **Estudo do TestBot:** a janela de Projetos passou de 860×580 para 900×640. A 1366×768, o resumo, o diagrama e o Contexto cabem na abertura.
- **Modo Recrutador:** três provas no topo, até seis tecnologias por projeto, e RiseUp e TestBot com selo e superfície própria.
- **Marca DS:** ficou menor, no canto de cima, acima das provas. O ponto não aparece mais cortado atrás delas.
- **`riseup.html`:** navegação à esquerda; links, idioma, currículo e relógio à direita.
- **Celular:** uma prova por linha e um cartão por linha, com o diagrama completo e a legenda a partir de 360 px de largura.
- **Mapa:** RiseUp e TestBot têm o mesmo tamanho, e nenhum título de parada aparece cortado na abertura.
- **Currículos:** resumo impessoal nos dois idiomas, como os tópicos.
- **Imagem de compartilhamento:** ganhou uma faixa com RiseUp, TestBot, o total de testes dos dois projetos e "Estágio / Júnior". Um teste compara a descrição dela com a contagem atual; a imagem precisa ser refeita à mão quando a contagem mudar.

### Testes

- São 30 a mais, a maioria em `tests/hierarquia.test.cjs`. As correções tiveram um teste visto falhando antes.
- O contraste passou a medir a abertura sem janela, nos cinco temas. Atrás de uma janela, o texto atenuado fica de propósito abaixo de 4,5:1 e não entra na medição.
- As capturas ainda mostraram a legenda do diagrama encostando na caixa ao lado, no celular em inglês. Foi corrigida, com teste.
- A Cobaia v1.1 (`e385588`) fez 810 ações reais contra esta versão, 270 por tamanho de tela: 0 falhas e 810 com efeito. No computador, `modo_recrutador` e `relogio_tema_crt` não foram sorteadas.

### Limitações

- Só Chromium, com celulares emulados.
- A 320 px de largura, o diagrama continua reduzido e sem legenda: o completo ficaria com letra menor que 12 px.

## Ciclo 13: auditoria de recrutador e de líder técnico (29/12/2026)

### Como foi feita

- Antes de editar, capturas em 1366×768, 1024×768, 1440×900 e 390×844, em português e inglês, nos temas Obsidiana, Claro e Meia-noite. Entraram a abertura, os estudos do RiseUp e do TestBot, o Modo Recrutador, o Mapa, Competências, Sobre, os dois currículos e a imagem de compartilhamento.
- Os números do TestBot foram procurados em todos os ramos do repositório dele, só para leitura. Todos têm registro: `docs/RESULTADOS.md` (v0.4, etapa 3, e v0.6, etapa 2) e `relatorio/memoria_v06.json`, já no ramo `main`.
- Cada falha com teste automático foi vista falhando antes da correção.

### Problemas corrigidos

- **"Às cegas" era falso.** As 4 explicações do modelo local foram lidas uma vez, por quem desenvolveu, sem segundo avaliador. O texto agora diz isso.
- **Apoio de IA não declarado.** O repositório do TestBot declara; o site, os currículos e o README não. Agora declaram.
- **Topo dos estudos de caso:** RiseUp e TestBot respondem na primeira tela o que é, minha fatia, stack, resultado e limite, no computador e no celular em pé. Antes, os limites do TestBot ficavam no fim da página.
- **RiseUp:** o diagrama do estudo passou a ser o mesmo da abertura. Saíram o cartão que só dizia "MySQL" e frases genéricas.
- **Visita repetida:** a janela da visita anterior cobria o nome, as provas e os projetos. Numa aba nova, as janelas voltam minimizadas na barra, com posição e tamanho. Recarregar continua devolvendo tudo como estava.
- **Imagem de compartilhamento:** ainda era a da versão 3, sem o que Davi busca nem um projeto. A nova segue a versão 5 e foi conferida a 400 e a 200 px de largura.
- **Cargo:** os currículos usavam outra frase. Agora é a mesma do site, nos dois idiomas.
- **Acabamento:** a grade de números do TestBot deixava quatro células vazias, as colunas de Cursos e idiomas não se alinhavam e a barra de `riseup.html` ocupava duas linhas no celular.

### Testes

- São 12 a mais: resumo do caso na primeira tela (seis cenários), grade sem célula vazia, colunas alinhadas, barra em uma linha, visita nova, apoio de IA declarado e cargo igual em todo lugar.
- A Cobaia v1.1 (`e385588`) fez 810 ações reais contra esta versão, 270 por tamanho de tela: 0 falhas e 810 com efeito.

### Limitações

- Só Chromium. Firefox e WebKit não foram testados.
- No celular deitado, o resumo do caso não cabe inteiro na primeira tela.
- Os números do TestBot são da v1.0. As versões seguintes ainda não entraram no site.

## Ciclo 12: abertura, diagramas e TestBot da versão 4.3 (29/12/2026)

### O que entrou

- **Abertura:** nome, função, três provas, RiseUp e TestBot, com atalhos para projetos, currículo, código do site e e-mail. O LEIA-ME não abre mais sozinho, nem depois de Reiniciar ou de um link direto.
- **Diagramas:** arquitetura do RiseUp e do TestBot em SVG, com as cores do tema e uma versão reduzida para espaços pequenos. Um projeto sem desenho próprio pode listar as etapas em `scheme`.
- **TestBot:** estudo de caso com números e limites, também no Mapa, em Competências, no Modo Recrutador, no Terminal, na busca e no resumo sem JavaScript.
- **Currículo:** versão em inglês. Todo link segue o idioma em uso. O curso Full Stack Web passou a concluído.
- **Visual:** fundos mais calmos, filetes de 1 px, sombras em camadas e IBM Plex Mono nos metadados. A marca DS virou marca d'água.

### Como foi feita

- Capturas da abertura nos cinco temas em 1366×768, 1024×768 e 390×844, parte em português e parte em inglês. Também foram vistos o estudo do TestBot, o Modo Recrutador, o Mapa, o Terminal, o LEIA-ME, `riseup.html` e os dois currículos impressos.
- O tamanho da letra dos diagramas foi medido na tela em sete tamanhos, de 320×640 a 1920×945: nunca menos de 10 px, e 12 px ou mais a 390 px de largura.
- A Cobaia v1.1 (`e385588`) fez 810 ações reais contra esta versão, 270 por tamanho de tela (computador, celular e celular deitado), com três sementes: 0 falhas e 810 com efeito. Os dois alertas falsos de transbordamento do ciclo anterior sumiram.

### Problemas corrigidos

- A 1024×768, o LEIA-ME cobria a função e o "Busco estágio ou vaga júnior"; a 1366×768, o D do monograma.
- O brilho dos cartões e a linha do índice do mapa passavam do próprio espaço e contavam como conteúdo cortado.
- No tema Claro, a linha "Brasília, DF" ficava com 3,95:1 quando a marca DS passava por trás. Em outros três temas também ficava abaixo de 4,5:1.
- Na primeira rodada, a Cobaia apontou um transbordamento em Projetos, no celular. Também era falso: o Chromium mede o texto de um SVG ampliado em duas escalas. `text-rendering: geometricPrecision` iguala as medidas, e um teste passou a conferir.
- O realce dos azulejos continuava aceso com o mouse sobre os cartões da abertura.
- Os dois currículos passavam de uma página com o TestBot. O texto foi cortado: sobram 25 px em cada um.

### Testes

- `tests/inicio.test.cjs` é novo: nada cobre a abertura em quatro telas de computador e no celular, cada destaque abre em um clique e os diagramas ficam legíveis e dentro das caixas.
- O contraste agora mede a letra dos diagramas e o texto sobre a marca DS.
- Os testes de dados conferem os números e limites do TestBot, a ausência de telefone, o total de testes citado na abertura e as tecnologias que não podem ser citadas.

### Limitações

- Só Chromium. Firefox e WebKit não estão instalados neste computador e não foram testados.
- Quem deixa janelas abertas as encontra na visita seguinte, por cima da abertura. Na primeira visita, nada a cobre.
- Os números do TestBot foram medidos naquele projeto. Os testes daqui só conferem se o site os repete sem mudar.

## Ciclo 11: acabamento da versão 4.2 (29/12/2026)

### O que entrou

- **Assinatura:** a janela em uso leva o quarto de círculo dos azulejos na cor do aplicativo, também em `riseup.html`.
- **Barra de tarefas:** etiqueta com nome e situação, no mouse e no teclado; ponto, traço curto e traço longo para minimizado, aberto e em uso; botões que respondem ao toque.
- **Menus:** setas, Home e End no Menu DS e no painel do relógio.
- **Terminal:** `atalhos` lê a mesma lista de Temas e sistema; `limpar` limpa a tela; `tema` responde com o nome que a interface usa.
- **Alto contraste:** modo, tema e aplicativo em uso ganham contorno quando o sistema força as cores.
- **Metadados:** `riseup.html` ganhou cartão grande e tamanho da imagem; as duas páginas têm texto alternativo da imagem.

### Como foi feita

- Uma sonda à parte dos testes percorreu os aplicativos, os menus e a busca nos cinco temas, com todos os controles no estado de mouse em cima, e mediu os alvos de toque em 390×844 e 844×390.
- Capturas revistas antes e depois: área de trabalho com janelas e menu em 1366×768, tela inicial em 844×390, e a barra de título e a etiqueta de perto nos cinco temas.

### Problemas corrigidos

- Tab saía do Menu DS e do painel do relógio e os deixava abertos por cima da tela.
- No celular deitado, as barras cortavam os botões da apresentação: "Ver projetos" terminava em 333 px e a barra de atalhos começava em 312 px.
- Com a barra de tarefas cheia, o botão do meio não fechava a janela.
- O Menu DS e os atalhos do terminal tinham nome acessível sem papel, que leitores de tela podem ignorar.

### Testes

- `tests/acabamento.test.cjs` é novo. O contraste com o mouse em cima, que os ciclos anteriores não mediam, agora é conferido nos cinco temas: nenhum texto abaixo de 4,5:1.
- Os metadados das duas páginas são comparados entre si e com o arquivo da imagem.
- `npm test` abre três arquivos por vez, como já acontecia no GitHub Actions. Em um computador de 12 núcleos, o padrão do Node abria onze, e seis testes estouraram os 30 s de carregamento da página por falta de processador. Isolados, passavam em até 4 s. Nenhum tempo limite mudou.

### Limitações

- Só Chromium, com toque, celulares e alto contraste emulados. Leitores de tela não foram testados.
- No celular deitado, "Copiar e-mail" e "Modo leitura" ainda pedem uma rolagem curta.

## Ciclo 10: movimento, inicialização e terminal da versão 4.2 (29/12/2026)

### O que entrou

- **Papel de parede:** onda no clique, realce sob o cursor e embaralhamento pelo terminal.
- **Janelas e ícones:** minimizar e restaurar percorrem o caminho até o botão na barra; o encaixe acende o lugar; ícones respondem com mola.
- **Mapa e cartões:** luz nos ramais da área escolhida; capas que se inclinam até 5 graus com o mouse.
- **Inicialização e terminal:** sequência de 1,6 s com o monograma DS., só a pedido; `davifetch`, `azulejos`, `festa` e `reiniciar`.
- **Acabamento:** tema em círculo, cópia confirmada no botão, avisos com mola, convite e transições do tour.

### Como foi feita

- 90 capturas no Chromium, nos cinco temas: 1366×768, 1024×768 (em inglês), 390×844 e 844×390, com tela inicial, mapa com o ramal aceso, cartões inclinados, `davifetch` e inicialização. Nenhum erro no console, arquivo ausente ou rolagem lateral.
- Na onda do papel de parede, o quadro mediano ficou em 16,7 ms e o pior em 16,8 ms (1366×768, Chromium sem interface, neste computador).

### Problemas corrigidos no caminho

- No celular, a mola fazia a janela em tela cheia passar alguns décimos de pixel das bordas. Lá a entrada não tem mola.
- O brilho dos cartões contava como rolagem lateral no celular. Agora só existe com mouse, e com intensidade menor, para o texto da capa do RiseUp continuar legível.
- Na inicialização, o D aparecia com um dente na quina onde o traço começa.

### Testes

- `tests/movimento.test.cjs` é novo: cada efeito é conferido ligado, terminado sem deixar resto e desligado com movimento reduzido.
- O contraste da tela de inicialização é medido nos cinco temas.
- Os testes de tema esperam a troca, que com animação acontece no quadro seguinte ao do clique.

### Limitações

- Só Chromium, com toque e celulares emulados. Safari e Firefox não foram testados.
- Sem `startViewTransition`, a troca de tema é imediata. Sem `@starting-style`, a janela não faz o caminho de volta da barra: aparece com a animação de abertura.
- O realce sob o cursor e a inclinação dos cartões não existem no toque.

## Ciclo 9: polimento visual dos 5 temas e README (29/12/2026)

### Como foi feita

- 118 capturas no Chromium, vistas em folhas com os temas lado a lado: 1366×768 em português nos cinco temas, 1024×768 em inglês em Fósforo CRT, Meia-noite e Papel Escuro, e 390×844 nos dois idiomas em Obsidiana, Fósforo CRT e Papel Escuro.
- Telas: área de trabalho, mapa, tour (paradas 1 e 2), projetos, os três estudos de caso, competências, Laboratório, Modo Recrutador, menu iniciar sobre janelas, painel do relógio, busca e foco do teclado.
- O contraste entre superfícies e bordas de cada tema também foi calculado. A mesma matriz foi refeita depois das correções.

### Ajustes por tema

- **Meia-noite:** janelas sem foco sumiam no papel de parede. As superfícies ficaram mais claras, os azulejos mais escuros e a borda ativa passou de 2,64:1 para 3,59:1 sobre a janela.
- **Papel Escuro:** mesmo problema, mais leve. O fundo escureceu, as janelas clarearam e a borda ativa passou de 2,91:1 para 3,39:1.
- **Fósforo CRT:** bordas e superfícies um pouco mais claras, para separar janelas sobrepostas.
- **Os três:** no mapa, o ramal aceso e o contorno do RiseUp tinham quase a cor da linha principal. Com Back-end & IA, a área inicial, agora são azuis, como o botão dela.
- **Todos:** no mapa, a linha corria a 3 px das bordas e agora tem 11 px. As capas do Weather App e do RetroSound cortavam palavras ao meio. O ramal aceso ficou mais grosso. No estudo de caso do RiseUp, o título ganhou distância das etiquetas.

### Mantido

- As cores de Obsidiana e Claro, que já estavam equilibradas.
- Barra, busca, tour, Laboratório, competências, Modo Recrutador e as telas de celular: nenhum defeito encontrado neles além das cores acima.

### Testes

- Três testes novos: contraste mínimo das bordas nos cinco temas; cor do ramal aceso diferente da cor da linha nos temas escuros; distância da linha até as bordas, com a stack visível na capa do RiseUp. Os três falham com o CSS anterior.
- O README descrevia a versão 3. Agora descreve a atual.

### Limitações

- Só Chromium, com toque e celulares emulados.
- A cor do ramal segue a da área. Em cada tema, uma das áreas fica com tom próximo ao da linha principal (por exemplo, Qualidade & Engenharia em Fósforo CRT), e aí só a espessura e o contorno do projeto as distinguem.
- Seguem pendentes as capturas autorizadas do RiseUp e o currículo em inglês.

## Ciclo 8: auditoria da versão 4 (28/12/2026)

### Como foi feita

- Uma sonda à parte dos testes abriu o site em quatro telas (1366×768, 1024×768, 390×844 e 844×390), nos dois idiomas e nos cinco temas: 1.720 estados, com todos os aplicativos, mapa, tour, menus e busca.
- Procurou erro de console, arquivo ausente, pedido externo, rolagem lateral, texto cortado, controle sem nome ou coberto, texto do outro idioma, contraste e animação com movimento reduzido.
- Boa parte das capturas foi revista em miniatura, em Obsidiana (português) e Claro (inglês). Dos outros três temas, só telas avulsas foram vistas; neles, a garantia vem do contraste medido.

### Problemas corrigidos

- Em inglês, a barra cortava aplicativos em 1024 px e o nome do aplicativo em uso em 1366 px. O teste só media em português.
- Com movimento reduzido, menus, busca e janelas ainda passavam um quadro transparentes. Agora surgem prontos.
- Em inglês, o RiseUp aparecia com dois nomes ("Padaria Dona Cuca" e "Dona Cuca Bakery"), e um curso ficava como "IA Skills Fest".
- No celular deitado, o nome de uma área do mapa quebrava em três linhas.
- No celular, os atalhos do terminal rolavam para o lado. Agora quebram a linha.

### Testes

- O contraste no celular cobria só a tela inicial e a página do RiseUp. Agora cobre todos os aplicativos, as quatro paradas do tour e a busca. O número das paradas do mapa também entrou na medição.
- O idioma é conferido pelo dicionário inteiro e nos dois sentidos: inglês no modo PT também é erro.
- A barra é medida nos dois idiomas e com vários aplicativos abertos.
- Qualquer erro no console reprova o teste. Antes, só violação de CSP reprovava.
- A espera dos testes agora inclui a rolagem suave. Sem isso, o contraste podia ser medido no meio da troca de cor de uma parada do mapa, e o teste falhava de vez em quando.

### Limitações

- As mesmas do ciclo anterior.
- A sonda não faz parte do repositório. O que ela achou virou teste.

## Ciclo 7: mapa, tour, inglês e Laboratório (28/12/2026)

### Feito

- A barra fixa tem GitHub, LinkedIn, download do currículo, `Interativo | Leitura` e `PT | EN`.
- O site inteiro está em português e inglês. A troca é imediata, fica salva e muda também a busca, o terminal e o `lang` da página.
- O Mapa do Sistema liga núcleo, projetos, áreas, trajetória, competências, laboratório e contato em uma linha. Escolher uma área acende o que pertence a ela.
- O tour percorre quatro paradas (mapa, RiseUp, competências e contato). Só avança quando a pessoa pede, e Esc ou "Sair do tour" encerra.
- O Laboratório reúne protótipos, iniciativas e ideias. Hoje tem três itens, todos já citados no perfil ou no histórico do repositório.
- Ícones e apresentação entram em sequência. Com movimento reduzido, as transições ficam desligadas.

### Problemas corrigidos

- Os testes de dados não rodavam no Windows.
- A grade de ícones cobria botões da apresentação em algumas larguras, e o clique não chegava a eles.
- Com movimento reduzido, cada mudança de estilo ainda criava transições curtíssimas em toda a página.
- No celular deitado, o cartão do tour cobria metade da tela.
- Em 768 px, o botão Mostrar área de trabalho saía da tela com o novo ícone na barra.
- Recarregar um estudo de caso mostrava a pasta de projetos.
- Abrir o site em uma janela estreita e depois ampliar apagava o layout salvo.
- O botão de voltar à pasta podia abrir outro estudo de caso.
- No celular, quem chegava por link direto precisava fechar Projetos duas vezes.
- Em Safari anterior ao 17.4, janelas não fechavam e menus não abriam. A correção foi testada em Chromium sem a função que falta, não em um Safari antigo.
- A prévia do encaixe ficava na tela se a janela fechasse durante o arraste.
- O índice do mapa podia marcar a parada errada se a rolagem engasgasse.

### Testes

- Testes novos: barra e modos, idioma (interface, `lang`, preferência salva, busca, textos sem tradução), mapa, tour, contrato do Laboratório, entrada dos ícones e telas baixas.
- O contraste também foi medido no mapa, com cada área acesa, e no cartão do tour, nos cinco temas.

### Limitações

- As mesmas do ciclo anterior: só Chromium, com toque e celulares emulados.
- O currículo existe só em português, também para quem escolhe inglês.
- Sem escolha salva, o site abre em português, qualquer que seja o idioma do navegador.
- Os cerca de 30 segundos do tour são uma estimativa de leitura. Não foram medidos com pessoas.

## Ciclo 6: revisão profunda (24/12/2026)

### Problemas corrigidos

- A busca não achava "python", "fastapi", "mysql", "vinil" nem "curriculo" sem acento. Agora procura em projetos, tecnologias, cursos e ações.
- Se um módulo falhasse, a página ficava vazia. Agora aparece o resumo com projetos e contato.
- Um aplicativo com erro não abria e não avisava. Agora o aviso aparece na janela dele.
- Com as janelas fechadas, o nome sumia da tela. Agora faz parte da área de trabalho.
- RetroSound e The Weather App só tinham um cartão. Agora têm estudo de caso e endereço próprio.
- Competências não tinha aplicativo.
- As fontes vinham do Google. Agora ficam no site, e a CSP bloqueia arquivos de outros endereços.
- Um tema salvo inválido voltou a ser trocado pelo padrão (erro criado e corrigido neste ciclo).

### Novidades

- Papel de parede, ícones, temas e tipografia próprios, a partir dos azulejos com o monograma DS.
- Encaixe de janelas nas bordas, F6 para alternar, Mostrar área de trabalho e fechar com o botão do meio.
- Tipos conferidos em modo estrito, ESLint e testes de dados. O workflow roda os três.

### Testes

- `npm run check` em uma cópia limpa, com `npm ci`: lint e tipos sem avisos, 133 testes aprovados.
- Testes novos: contrato dos projetos, resumo estático igual aos dados, tecnologias que não podem ser citadas, busca, encaixe, F6, endereços dos estudos de caso, falhas de módulo e de aplicativo, pedidos a outros sites e enquadramento em nove tamanhos de tela.
- O contraste foi medido nos cinco temas, agora também sobre o papel de parede.
- Revisão visual em computador (de 1024 a 1920 px de largura) e em celular, em pé e deitado.

### Limitações

- Só Chromium, com toque e celulares emulados. Faltam Safari, Firefox, aparelhos reais e leitores de tela.
- A capa do Weather App usa dados de exemplo, porque a API do clima não era acessível durante a captura. A legenda diz isso.
- O contraste não foi medido ao passar o mouse, na marca do papel de parede, no currículo nem na ampliação de imagens.

## Ciclo 5: currículo e publicação segura (24/12/2026)

### Feito

- O currículo tem um PDF real, de uma página A4 e com texto selecionável. Antes, o ícone dizia PDF, mas abria uma página web que ocupava duas folhas ao imprimir. O texto só mudou nas correções listadas abaixo.
- `npm run curriculo` gera o PDF a partir da versão web, que ganhou textos e botões maiores no celular.
- O aplicativo Currículo não promete mais compatibilidade com Gupy e LinkedIn, porque isso não foi testado.
- O workflow roda os testes em cada pull request e em cada push em `main`, e só publica se passarem.
- O site publicado leva só os arquivos do site; `docs/`, `tests/` e `scripts/` ficam de fora.
- Correções informadas por Davi: o 2º lugar é do projeto Access, não do RiseUp, e o site não cita mais colegas de equipe pelo nome.

### Testes

- A suíte completa passou em um clone limpo, com `npm ci`, como no GitHub Actions.
- Novos testes conferem se o PDF está atualizado e tem uma página, a leitura no celular e a lista de arquivos publicados.
- O workflow passou no `actionlint`.
- Responderam 200: as demos de RetroSound e The Weather App, o repositório do portfólio e as três versões citadas na Lixeira.
- Os repositórios de RetroSound e The Weather App constam como públicos na busca do GitHub.

### Limitações

- A segunda execução no GitHub achou um botão que passava da tela no Modo Recrutador, em celulares de 360 px com fonte mais larga. Os botões agora quebram a linha, e um teste repete o caso.
- A primeira execução no GitHub parou no limite de 10 minutos, baixando fontes extras do sistema que os testes não usam. O workflow agora instala só o navegador.
- O LinkedIn bloqueia a verificação automática. Davi confirmou o endereço `davi-steil`.
- `riseup.html`, o currículo e a imagem de compartilhamento só existirão no endereço público depois da publicação.

## Ciclo 4: terminal e Lixeira (24/12/2026)

### Feito

- Tab completa comandos e temas no terminal. Com mais de uma opção, mostra a lista.
- Tab só age quando há algo a completar; nos demais casos segue para o próximo controle, e o teclado não fica preso.
- A Lixeira passou a ter cinco itens do histórico deste repositório, cada um com tentativa, resultado e aprendizado. Quatro têm link para o código da época.
- Saíram dois itens que o repositório não comprova: `hello_world.c` e `ideia_todo_list_generica.txt`.

### Testes

- Todos os cenários de `npm test` passaram, incluindo os novos de autocomplete, histórico, comandos da ajuda e Lixeira.
- Um teste confere se os commits citados na Lixeira existem no histórico do Git.

### Limitações

- As mesmas dos ciclos anteriores: só Chromium, com toque e celulares emulados.
- Teclados de celular não têm Tab; ali, os atalhos do terminal cumprem esse papel.
- Os links da Lixeira para o GitHub não foram abertos no teste.

## Ciclo 3: temas e preferências (24/12/2026)

### Feito

- Tema Claro, somado aos quatro escuros. Sem escolha salva, o site segue o tema do sistema.
- O tema é aplicado antes da primeira pintura e vale também em `riseup.html`.
- Posição, tamanho, ordem, minimizadas e maximizadas voltam na visita seguinte, só no desktop.
- Se nenhuma janela ficou aberta, o LEIA-ME reabre, para a apresentação estar sempre na primeira tela.
- "Temas e sistema" ganhou ícone, inclusive no celular, e o botão "Restaurar layout padrão".

### Testes

- `npm test` cobre três arquivos: comportamento, layout e temas.
- O contraste é calculado em todo texto dos dez aplicativos, dos menus, da busca, da tela inicial do celular e de `riseup.html`, nos cinco temas, com mínimo de 4,5:1.
- A primeira medição reprovou as dicas dos campos do terminal e da busca, as legendas da busca e os rótulos do tema Papel Escuro. Todos foram corrigidos.
- Dados salvos inválidos e armazenamento bloqueado não quebram a página.

### Limitações

- As mesmas dos ciclos anteriores: só Chromium, com toque e celulares emulados.
- O contraste não foi medido em estados ao passar o mouse, nem em textos decorativos (marca d'água e miniaturas dos projetos).
- O currículo e a visualização ampliada de imagens não entram na medição.

## Ciclo 2: núcleo modular de janelas (24/12/2026)

### Feito

- Os cinco arquivos JavaScript viraram módulos em quatro pastas: `data`, `core`, `apps` e `shell`.
- As janelas têm uma única fonte de estado; a barra de tarefas e os ícones a acompanham.
- As janelas são redimensionadas por bordas e cantos, com mouse ou toque, e pelo teclado.
- Projetos, Sobre e Contato ficam fixos na barra de tarefas.
- Ao reduzir a tela, a janela se ajusta; ao ampliar, recupera o tamanho escolhido.
- O conteúdo se adapta à largura da janela, não só à da tela.
- A ajuda do terminal é gerada da lista de comandos.

### Testes

- Os 58 cenários de `npm test` passaram. Depois disso, dois ajustes de CSS (quebra de linha na barra de caminho e margem no celular) foram cobertos por nova execução dos testes de largura e toque.
- O HTML dos dez aplicativos e de `riseup.html` foi comparado antes e depois da separação em módulos: idêntico.
- Problemas encontrados e corrigidos: Projetos e RiseUp cortavam conteúdo em janelas estreitas.

### Limitações

- As mesmas do ciclo 1: só Chromium, com toque e celulares emulados.
- O site agora precisa de um servidor local para ser aberto no computador.
- Posição e tamanho das janelas ainda não são salvos (ciclo 3).

## Ciclo 1: correções e testes (24/12/2026)

### Corrigido

- Links diretos (`#riseup`, `#contato` e os demais) abrem à frente das outras janelas.
- No celular, Voltar sai do aplicativo aberto, e o botão fechar faz o mesmo.
- O estudo de caso não mostra mais quadros vazios nem nomes de arquivos. Cada captura aparece quando recebe `ready: true` em `js/data.js`.
- Sem JavaScript, `index.html` e `riseup.html` mostram perfil, projetos, atuação e contato.
- Abrir uma janela leva o foco até ela; fechar ou minimizar devolve o foco a um lugar visível.
- A busca Ctrl+K e a ampliação de imagens mantêm o foco dentro do diálogo.
- Esc fecha uma janela só quando o foco está nela, e nunca durante a digitação.
- Celulares deitados usam a interface de celular.
- No celular, controles têm pelo menos 44 px de altura.

### Testes

`npm test` tem 40 cenários em Chromium. Na execução completa, 37 passaram e 3 falharam:

| Falha | Causa | Correção |
| --- | --- | --- |
| Campo do terminal menor que 44 px | Regra não incluía o campo | CSS |
| Rolagem lateral na Lixeira em 360 px | Nome longo e etiqueta não quebravam linha | CSS |
| Medida errada ao maximizar | O teste media durante a animação de entrada | Teste |

Os três passaram ao serem repetidos. A revisão visual ainda revelou o papel de parede cobrindo a versão sem JavaScript. O teste ganhou essa verificação, falhou sem a correção e passou com ela. A suíte completa não foi repetida depois desses ajustes; foram repetidos os testes das partes alteradas.

### Limitações

- Só Chromium, com celulares emulados. Faltam Safari, Firefox, aparelhos reais e leitores de tela.
- O contraste não foi medido neste ciclo.
- Os testes bloqueiam a rede externa. As demos do RetroSound e do Weather App foram conferidas à parte e responderam normalmente; LinkedIn e GitHub não foram conferidos.
- O workflow de publicação ainda não executa os testes (ciclo 5).
