/* Arquitetura dos projetos sem captura autorizada. As posições estão em unidades
   do desenho: 360x225 no completo e 128x80 no reduzido (js/apps/project-cover.js).
   Sem endpoints, credenciais nem trechos de código privado. */

/** @type {Record<'riseup' | 'testbot', import('../types').Diagram>} */
export const diagrams = {
  riseup: {
    label: 'Diagrama conceitual: React e TypeScript enviam requisições para FastAPI em Python, que conversa com MySQL e Google Gemini. O Pytest testa a API. Em destaque, onde atuei: API, banco e IA.',
    legend: 'Onde atuei',
    full: {
      nodes: [
        { id: 'web', x: 12, y: 61, title: 'React / TS', detail: 'Interface' },
        { id: 'api', x: 132, y: 61, title: 'FastAPI', detail: 'Python', kind: 'destaque' },
        { id: 'db', x: 252, y: 24, title: 'MySQL', detail: 'Dados', kind: 'destaque' },
        { id: 'ia', x: 252, y: 98, title: 'Gemini', detail: 'Google', kind: 'destaque' },
        { id: 'qa', x: 132, y: 160, title: 'Pytest', detail: '8 testes' }
      ],
      edges: [['web', 'api'], ['api', 'db'], ['api', 'ia'], ['qa', 'api', 'tracejada']]
    },
    mini: {
      nodes: [
        { id: 'web', x: 3, y: 10, title: 'React' },
        { id: 'api', x: 69, y: 10, title: 'FastAPI', kind: 'destaque' },
        { id: 'db', x: 3, y: 46, title: 'MySQL', kind: 'destaque' },
        { id: 'ia', x: 69, y: 46, title: 'Gemini', kind: 'destaque' }
      ],
      edges: [['web', 'api'], ['api', 'db'], ['api', 'ia']]
    }
  },
  testbot: {
    label: 'Diagrama: ações e semente entram no ambiente em Python ou na ponte NDJSON, os oráculos puros julgam cada passo, e a falha vira um replay mínimo, com registro em SQLite. O Ollama é opcional e só explica a falha já confirmada.',
    legend: 'Prova mínima',
    full: {
      nodes: [
        { id: 'entrada', x: 12, y: 61, title: 'Ações', detail: '+ semente' },
        { id: 'ambiente', x: 132, y: 24, title: 'Ambiente', detail: 'Python' },
        { id: 'ponte', x: 132, y: 98, title: 'Ponte', detail: 'NDJSON' },
        { id: 'oraculos', x: 252, y: 61, title: 'Oráculos', detail: 'puros' },
        { id: 'replay', x: 252, y: 160, title: 'Replay', detail: '+ SQLite', kind: 'destaque' },
        { id: 'ollama', x: 132, y: 160, title: 'Ollama', detail: 'opcional', kind: 'opcional' }
      ],
      edges: [['entrada', 'ambiente'], ['entrada', 'ponte'], ['ambiente', 'oraculos'], ['ponte', 'oraculos'], ['oraculos', 'replay'], ['replay', 'ollama', 'tracejada']]
    },
    mini: {
      nodes: [
        { id: 'entrada', x: 3, y: 10, title: 'Ações' },
        { id: 'ambiente', x: 69, y: 10, title: 'Ponte' },
        { id: 'oraculos', x: 69, y: 46, title: 'Oráculos' },
        { id: 'replay', x: 3, y: 46, title: 'Replay', kind: 'destaque' }
      ],
      edges: [['entrada', 'ambiente'], ['ambiente', 'oraculos'], ['oraculos', 'replay']]
    }
  }
};
