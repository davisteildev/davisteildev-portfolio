# Cinco personas

## v5.3 × v5.4

Medido em 30/12/2026, em Chromium real, no Windows. Antes é `66b7f4e` (v5.3). As duas versões passaram pelo mesmo roteiro, com as funções de `tests/personas.test.cjs`. As cinco personas continuam APROVADAS, com os 27 testes da suíte.

| Persona | Critério | v5.3 | v5.4 |
| --- | --- | --- | --- |
| Adolescentes | Erros em 180 ações rápidas | 0 | 0 |
| | Papel de parede | Reage a todo clique e ao cursor | Parado; reage pelo comando `azulejos` ou com o interruptor ligado |
| Devs | CLS a 1366×768, 4G lento, português (máximo) | 0,0004 | 0,0002 |
| | CLS a 1024×768, 4G lento, português (mediana) | 0,0004 | 0,0001 |
| | Pedidos e arquivos JavaScript na abertura | 49 e 39 | 49 e 39 |
| | Peso da abertura, com gzip | 192,3 KB | 191,9 KB |
| Designers | Ícones na área de trabalho | 12, em 2 colunas | 6, em 1 coluna |
| | Botões na apresentação, no computador | 5 | 4 |
| | Animações que se repetem sozinhas na abertura | 1 (botão do tour) | 0 |
| | Paradas do tour em que o cartão cobre a janela | 0 de 24 | 0 de 24 |
| | Tecnologias com `>` na folha | 24 de 24 | 24 de 24 |
| Recrutadores | Nome, objetivo, provas, projetos, CV e perfis sem rolar (2 tamanhos, 2 idiomas) | Tudo | Tudo |
| | Objetivo na tela | Dois níveis de vaga | Um só: Back-end Júnior |
| Idosos | Textos abaixo de 14 px no computador e de 12 px no celular (16 telas) | 0 | 0 |
| | Alvos abaixo de 40 px no computador e de 44 px no celular | 0 | 0 |
| | Textos com contraste abaixo de 4,5:1 (5 temas) | 0 | 0 |

## v5.2 × v5.3

Medido em 30/12/2026, em Chromium real, no Windows. Antes é `fbf1eb9` (v5.2). A suíte é `tests/personas.test.cjs`, com 27 testes, e faz parte do `npm test`. As duas versões rodaram a mesma suíte, e um segundo roteiro mediu os números com as mesmas funções.

São critérios medidos por um programa, e não pessoas reais.

### Resultado

| Persona | v5.2 | v5.3 |
| --- | --- | --- |
| 1. Adolescentes | REPROVADO (2 de 3) | APROVADO (3 de 3) |
| 2. Devs front-end sêniores | REPROVADO (5 de 9) | APROVADO (9 de 9) |
| 3. Designers de interface | REPROVADO (0 de 6) | APROVADO (6 de 6) |
| 4. Recrutadores | REPROVADO (0 de 4) | APROVADO (4 de 4) |
| 5. Idosos | REPROVADO (0 de 5) | APROVADO (5 de 5) |

Parte das reprovações da v5.2 é ausência, e não defeito: o botão do modo leitura e `#leitura` ainda não existiam. A tabela abaixo separa uma coisa da outra.

### Antes × Depois

| Persona | Critério | v5.2 | v5.3 |
| --- | --- | --- | --- |
| Adolescentes | Erros de JavaScript ou console em 180 ações rápidas | 0 | 0 |
| | Janelas órfãs, vazias ou fora do alcance | 0 | 0 |
| | Rolagem lateral | 0 px | 0 px |
| | Terminal: `davifetch`, `azulejos`, `festa`, `reiniciar` e os nomes em inglês | Respondem | Respondem |
| | Endereço depois de reiniciar | `#terminal`, e o link não abre de novo | Limpo |
| Devs | CLS a 1366×768, 4G lento, português | **0,0102** | **0,0004** |
| | CLS a 1024×768, 4G lento, português | **0,0078** | **0,0004** |
| | Arquivos JavaScript na abertura | 39 | 39 |
| | Endereços diretos que abrem certo e resistem a recarregar | 4 de 5 (`#leitura` não existia) | 5 de 5 |
| | Abrir, fechar e trocar de idioma durante o carregamento | Um estado só | Um estado só |
| | Animações com movimento reduzido | 0 | 0 |
| | Violações de CSP e pedidos externos | 0 | 0 |
| | Importações fora das camadas de `arquitetura.md` | 0 | 0 |
| Designers | Paradas do tour em que o cartão cobre a janela (3 tamanhos, 2 idiomas) | **24 de 24** | **0 de 24** |
| | Tecnologias com `>` alinhado à primeira linha, sem palavra partida | Não existia | 24 de 24 |
| | Textos e botões que se cruzam na abertura, na folha e no cartão | Não medido na folha antiga | 0 |
| Recrutadores | Nome, foco, objetivo, 3 provas, RiseUp, TestBot, CV e perfis sem rolar (2 tamanhos, 2 idiomas) | Tudo | Tudo |
| | Cliques até CV, e-mail, estudo de caso, GitHub e LinkedIn | 1 | 1 |
| | Cliques até a leitura | 1, só pela barra | 1, pela abertura ou pela barra |
| | `#leitura` | Não abria nada | Abre a folha |
| Idosos | Frases com menos de 14 px no computador (16 telas) | **15** | **0** |
| | Textos com menos de 12 px no celular (16 telas) | 0 | 0 |
| | Tipos de alvo abaixo de 40×40 px no computador | **25** | **0** |
| | Tipos de alvo abaixo de 44×44 px no celular | **4** | **0** |
| | Controles sem nome para o leitor de tela | 0 | 0 |
| | Textos com contraste abaixo de 4,5:1 (5 temas, abertura e folha) | 0 | 0 |
| | Nomes para a mesma tela | Dois: Leitura e Modo Recrutador | Um: Modo leitura |

### O que reprovou primeiro na v5.3

A primeira rodada da suíte achou problemas na própria v5.3. Foram corrigidos no site, e não no critério:

- botões da janela com 34×30 px, `PT` e `EN` com 31 px de largura, menu e busca com 38 px de altura;
- GitHub, LinkedIn, `PT` e `EN` com 34 px de largura no celular, na página do RiseUp;
- frases com 12 e 13 px no RiseUp, no TestBot, no Contato, no Mapa e no Terminal;
- a janela com um nome e o botão com outro;
- a resposta das tecnologias por cima do título, no celular;
- a área de trabalho que rolava 212 px para o lado.

Quatro critérios também mudaram, porque estavam errados:

- **CLS:** o limite do teste caiu de 0,006 para 0,002. Com o limite da meta, a v5.2 passava.
- **Tecnologias:** no celular, "Revisão de segurança" usa duas linhas. O teste aceita a quebra entre palavras, com o `>` na primeira.
- **Cliques ao acaso:** podiam cair no link do GitHub, que está certo em abrir. No teste, ele não sai da página.
- **Papel de parede:** o teste clicava em um ponto fixo, que caía sobre um cartão. Agora procura uma área livre.

## O que esta suíte não prova

- Que uma pessoa de verdade entende o site em dez segundos.
- Como o site soa em um leitor de tela: só nomes, papéis e ordem foram conferidos.
- Celulares reais: as telas são emuladas.
