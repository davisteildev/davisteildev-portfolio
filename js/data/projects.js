/* Projetos do portfólio. Para adicionar um, inclua um item aqui: a pasta de
   Projetos, a busca, o terminal, as competências e o Modo Recrutador leem esta
   lista. O contrato está em js/types.d.ts e é conferido por tests/dados.test.cjs.
   Só descreva o que o código ou o estudo de caso comprovam. */

import { diagrams } from './diagrams.js';

/** @type {import('../types').Project[]} */
export const projects = [
  {
    id: 'riseup',
    title: 'RiseUp — Padaria Dona Cuca',
    shortTitle: 'RiseUp',
    kind: 'equipe',
    status: 'Código privado',
    period: 'ago – dez 2026',
    domains: ['backend', 'frontend', 'qualidade'],
    summary: 'Plataforma de gestão com módulos de vendas, estoque, clientes, financeiro e relatórios com IA. Atuei na integração do Google Gemini com FastAPI e MySQL, no apoio geral ao back-end e na revisão de segurança.',
    tags: ['Python', 'FastAPI', 'APIs REST', 'MySQL', 'SQL', 'Google Gemini', 'React', 'TypeScript', 'Pytest', 'Testes de integração', 'Revisão de segurança'],
    links: { page: 'riseup.html' },
    app: 'riseup',
    diagram: diagrams.riseup,
    highlight: 'Gestão para uma padaria. Integrei Gemini, FastAPI e MySQL.'
  },
  {
    id: 'testbot',
    title: 'TestBot (Cobaia)',
    shortTitle: 'TestBot',
    kind: 'individual',
    status: 'Código privado',
    period: '2026',
    domains: ['backend', 'qualidade'],
    summary: 'Ferramenta em Python, feita com apoio de IA, que testa programas por ações, como um usuário faria. Quando acha uma falha, repete, reduz ao menor caminho que encontrar e entrega essa prova, com uma hipótese de causa opcional. Não corrige código: isso fica com o dev.',
    tags: ['Python', 'SQLite', 'unittest', 'Node.js', 'Playwright', 'Ollama', 'NDJSON'],
    links: {},
    diagram: diagrams.testbot,
    highlight: 'Acha falhas e entrega a prova mínima. O dev corrige.',
    study: {
      brief: {
        what: 'Testa programas por ações, como um usuário faria, e entrega o menor caminho que encontrou até a falha.',
        role: 'Projeto individual, desenvolvido com apoio de IA.',
        stack: 'Python 3.9+ só com a biblioteca padrão e SQLite. Node.js e Playwright na ponte para sites. Ollama é opcional.',
        result: 'Na v1.0: 402 testes, 0 alarmes falsos e 11 falhas reduzidas a um replay mínimo.',
        limit: 'Nenhum bug real em produção até hoje: os 11 defeitos são plantados. Não corrige código.'
      },
      problem: 'Muitas falhas só aparecem depois de uma sequência de ações, e relatos como "travou quando eu mexi" não se repetem. A Cobaia procura a falha, confere se ela se repete e guarda o menor caminho que encontrou até ela.',
      features: [
        'Entrada: uma semente e uma lista de ações, em um programa Python ou em outro processo, por uma ponte NDJSON.',
        'Detecção: oráculos, que são funções puras, julgam cada ação sem saber quais defeitos foram plantados.',
        'Minimização: a falha é repetida e reduzida, e o replay salvo a reproduz em um processo novo.',
        'Explicação opcional: um modelo local no Ollama (qwen2.5-coder:7b) sugere uma hipótese de causa, só depois da falha confirmada.',
        'Aprendizado e registros: o SQLite guarda o placar e os padrões; os relatórios saem em HTML, JSON e JSONL.'
      ],
      decisions: [
        { title: 'Núcleo sem dependências', text: 'O núcleo usa só a biblioteca padrão do Python 3.9+, como unittest, sqlite3 e subprocess. Node.js e Playwright ficam na ponte que abre o DaviOS em um Chromium real.' },
        { title: 'Critério antes da medição', text: 'Sementes e critérios são fixados antes de rodar. O resultado negativo também fica registrado.' },
        { title: 'A IA não julga', text: 'O modelo local só descreve uma falha já confirmada. Se ele errar, a prova continua valendo.' },
        { title: 'Memória para regressão', text: 'O testador com memória só é mais rápido para achar de novo o que já conhece. Serve para conferir se um defeito voltou, não para descobrir um novo.' }
      ],
      metrics: [
        { value: '402', label: 'testes com unittest, 0 falhas e 0 alarmes falsos.' },
        { value: '11', label: 'replays mínimos reproduzidos no mesmo passo, em processo novo: 7 no Passa a Bomba e 4 no Desktop simulado.' },
        { value: '1,74×', label: 'mais rápido que o acaso com o testador cego no Passa a Bomba (300 sementes, p = 0,0001). No Desktop, empate: 1,07×.' },
        { value: '72,5× e 8,1×', label: 'com o testador memória em defeitos já conhecidos, no Passa a Bomba e no Desktop (30 de 30 execuções, p = 0,0001).' },
        { value: '1.620', label: 'ações reais contra o DaviOS, em três tamanhos de tela, com 0 falhas. Na v1.0, 810 de 810 tiveram efeito.' },
        { value: '4 de 4', label: 'explicações do modelo local sem erro grave, em defeitos que não ajustaram o prompt. Em 2 de 4, a hipótese foi útil. Foi uma leitura só, de quem desenvolveu.' }
      ],
      limits: [
        'Nenhum bug real em produção foi encontrado até hoje. Os 11 defeitos reproduzidos foram plantados nos ambientes internos.',
        'Em defeitos inéditos (leave-one-out), o testador memória perde do acaso: 0,83× e 0,28×. Ele não generaliza.',
        'Não corrige código. Entrega a prova mínima e uma hipótese, e o dev decide.',
        'As 810 ações com efeito são quase por construção: a ponte só oferece o que dá para acionar na tela.'
      ]
    }
  },
  {
    id: 'weather',
    title: 'The Weather App',
    shortTitle: 'Weather App',
    kind: 'individual',
    status: 'Demo no ar',
    period: '2026',
    domains: ['frontend'],
    summary: 'Previsão do tempo por cidade ou localização, com autocomplete, próximas horas, sete dias, favoritos e animações em Canvas que mudam com o clima.',
    tags: ['JavaScript', 'HTML5', 'CSS3', 'APIs REST', 'Open-Meteo API', 'Canvas', 'LocalStorage'],
    links: {
      demo: 'https://davisteildev.github.io/The-Weather-App/',
      repo: 'https://github.com/davisteildev/The-Weather-App'
    },
    cover: {
      src: 'assets/projetos/weather.webp',
      width: 960,
      height: 600,
      alt: 'Tela do Weather App com a temperatura atual, a máxima, a mínima e a previsão da semana',
      note: 'Captura da demo com dados de exemplo.'
    },
    study: {
      problem: 'Consultar o clima de uma cidade parece simples, mas há nomes repetidos, respostas que chegam fora de ordem e conexões que falham. O app trata esses casos em vez de supor que tudo dá certo.',
      features: [
        'Busca com até cinco sugestões de cidade, ou pela localização, se a pessoa permitir.',
        'Condições atuais, próximas oito horas e sete dias, com qualidade do ar.',
        'Cidades favoritas salvas no navegador.',
        'Partículas em Canvas para sol, estrelas, chuva, neve e tempestade.'
      ],
      decisions: [
        { title: 'Só a última consulta vale', text: 'Cada pedido recebe um número. Se uma resposta antiga chega depois de uma nova, ela é descartada, e a tela não volta para a cidade anterior.' },
        { title: 'Coordenadas em vez de nomes', text: 'A previsão e os favoritos usam latitude e longitude, porque o mesmo nome pode ser de várias cidades.' },
        { title: 'Menos chamadas à API', text: 'A busca espera 260 ms sem digitação antes de consultar, em vez de chamar a API a cada tecla.' },
        { title: 'Falhas com resposta', text: 'Cidade não encontrada, conexão perdida e localização negada têm mensagens próprias. Sem dados de qualidade do ar, o resto da previsão continua.' }
      ]
    }
  },
  {
    id: 'retrosound',
    title: 'RetroSound',
    shortTitle: 'RetroSound',
    kind: 'individual',
    status: 'Demo no ar',
    period: '2026',
    domains: ['frontend'],
    summary: 'Vitrine conceitual de discos de vinil e vitrolas, com identidade inspirada em lojas clássicas e página de detalhe para cada item.',
    tags: ['JavaScript', 'HTML5', 'CSS3', 'Bootstrap 5', 'Font Awesome'],
    links: {
      demo: 'https://davisteildev.github.io/RetroSound/',
      repo: 'https://github.com/davisteildev/RetroSound'
    },
    cover: {
      src: 'assets/projetos/retrosound.webp',
      width: 960,
      height: 600,
      alt: 'Página inicial da RetroSound, em tons de marrom e dourado, com um disco de vinil e o título "Uma sala para ouvir discos inteiros"'
    },
    study: {
      problem: 'Lojas virtuais costumam ser parecidas. A proposta foi criar uma vitrine com o clima de uma loja de discos, em que a tipografia e as cores contam a história antes dos produtos.',
      features: [
        'Acervo com quatro itens: três discos e uma vitrola.',
        'Página de detalhe com formato, artista, ano e descrição.',
        'Layout responsivo, com menu próprio para telas menores.',
        'Animações reduzidas para quem pede menos movimento no sistema.'
      ],
      decisions: [
        { title: 'Uma página para todos os itens', text: 'O endereço diz qual item mostrar (?album=kind-of-blue), e o JavaScript preenche a mesma página com os dados dele.' },
        { title: 'Endereço errado não quebra', text: 'Se o item não existe no acervo, a página mostra um item padrão em vez de ficar vazia.' },
        { title: 'Bootstrap só como base', text: 'A grade e o menu vêm do Bootstrap 5. As cores, a tipografia e o disco são CSS próprio.' }
      ]
    }
  }
];

/** @param {string} id */
export const findProject = id => projects.find(project => project.id === id);

/** Projetos que usam uma tecnologia. @param {string} tag */
export const projectsWith = tag => projects.filter(project => project.tags.includes(tag));

/** Tecnologias de todos os projetos, das mais usadas às menos usadas. */
export const projectTags = [...new Set(projects.flatMap(project => project.tags))]
  .sort((a, b) => projectsWith(b).length - projectsWith(a).length || a.localeCompare(b, 'pt-BR'));
