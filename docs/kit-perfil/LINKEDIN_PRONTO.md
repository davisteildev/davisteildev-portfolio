# LinkedIn: textos prontos

## Headline

```text
Desenvolvedor Back-end Júnior | Python • FastAPI • SQL • APIs REST | Estudante de Ciência da Computação na UCB
```

## Sobre

```text
Sou estudante de Ciência da Computação na Universidade Católica de Brasília e procuro uma vaga de Desenvolvedor Back-end Júnior.

Trabalho com Python, FastAPI, SQL e APIs REST. No RiseUp, sistema de gestão para uma padaria feito em equipe, integrei o Google Gemini ao back-end com MySQL e apoiei a revisão de segurança.

Também criei o TestBot, uma ferramenta em Python que testa programas por ações. Quando acha uma falha, ela repete, reduz ao menor caminho que encontrar e entrega essa prova. São 402 testes e 0 alarmes falsos. Os 11 defeitos que ela reproduziu foram plantados, e ela ainda não achou um bug real em produção.

Uso ferramentas de IA no desenvolvimento, com revisão e testes automatizados.

Na Residência Tecnológica UCB + Porto Digital, meu time ficou em 2º lugar entre 10 finalistas com o Access, uma solução inclusiva para ensinar lógica e STEM. Também apoiei aulas de informática para pessoas idosas.

Inglês intermediário-avançado (Cambridge B2).

Portfólio: https://davisteildev.github.io/davisteildev-portfolio/
E-mail: davipsteil@gmail.com
```

## Em destaque

Nesta ordem, em *Adicionar seção → Em destaque → Link*:

| Título | Link | Descrição |
| --- | --- | --- |
| Portfólio (DaviOS) | `https://davisteildev.github.io/davisteildev-portfolio/` | Meus projetos em um site que funciona como um sistema operacional. Há um modo leitura para quem tem pressa. |
| RiseUp: estudo de caso | `https://davisteildev.github.io/davisteildev-portfolio/riseup.html` | Back-end em FastAPI e MySQL, com relatórios do Google Gemini. |
| Currículo em PDF | `https://davisteildev.github.io/davisteildev-portfolio/curriculo/Curriculo_Davi_Steil.pdf` | Uma página, com links para cada projeto. |

## Projetos

### RiseUp — Padaria Dona Cuca

ago – dez 2026 · equipe · código privado

```text
Problema: os controles da padaria ficavam em processos dispersos.
Minha parte: integrei o Google Gemini ao back-end em FastAPI, com MySQL. Implementei o back-end com a equipe e apoiei a revisão de segurança. A interface é em React e TypeScript.
Resultado e limite: 8 testes Pytest aprovados, com tipos e build sem erros, em ambiente local. O código é privado e não há demo online.
```

Link: `https://davisteildev.github.io/davisteildev-portfolio/riseup.html`

### TestBot (Cobaia)

2026 · individual · código privado

```text
Problema: muitas falhas só aparecem depois de uma sequência de ações, e relatos como "travou quando eu mexi" não se repetem.
Arquitetura: núcleo em Python só com a biblioteca padrão. Regras puras julgam cada ação, a falha é repetida e reduzida, e o SQLite guarda o histórico. Uma ponte com Playwright abre sites. Feito com apoio de IA.
Resultado e limite: 402 testes, 0 alarmes falsos e 11 replays mínimos de defeitos plantados. Nenhum bug real em produção até hoje, e ele não corrige código.
```

Link: `https://davisteildev.github.io/davisteildev-portfolio/#projetos/testbot`

### DaviOS — Portfólio Interativo

2026 · individual · código aberto

```text
Problema: mostrar projetos de back-end, muitos com código privado, de um jeito que se possa explorar.
Arquitetura: JavaScript puro em módulos, sem frameworks, com janelas, busca, terminal, cinco temas, português e inglês. Também foi feito com apoio de IA.
Resultado e limite: mais de 450 testes automatizados, exigidos antes de cada publicação. É um site estático: não tem back-end próprio.
```

Links: `https://davisteildev.github.io/davisteildev-portfolio/` e `https://github.com/davisteildev/davisteildev-portfolio`
