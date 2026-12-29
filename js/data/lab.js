/* Laboratório: protótipos, iniciativas e ideias que não são projetos principais.
   Para adicionar um, inclua um item aqui; o contrato (LabItem) está em
   js/types.d.ts e é conferido por tests/dados.test.cjs.
   Só entra o que o Davi confirmou ou o repositório comprova. Item "pausado" ou
   "substituido" precisa dizer por que parou (stoppedBecause). */

/** @type {import('../types').LabItem[]} */
export const lab = [
  {
    id: 'access',
    title: 'Access',
    kind: 'prototipo',
    status: 'concluido',
    period: '2026',
    domains: ['impacto'],
    goal: 'Ensinar lógica de programação e conteúdos STEM de forma inclusiva.',
    built: 'Um protótipo navegável, feito em equipe no primeiro projeto da Residência UCB + Porto Digital. Colaborei nas jornadas de uso, no protótipo e na documentação.',
    skills: ['Jornadas de uso', 'Prototipação', 'Documentação', 'Trabalho em equipe'],
    result: '2º lugar entre 10 finalistas.',
    application: 'Partir da jornada de quem usa, antes do código, vale para qualquer sistema com públicos diferentes.'
  },
  {
    id: 'monitoria',
    title: 'Monitoria de informática para pessoas idosas',
    kind: 'iniciativa',
    status: 'concluido',
    period: 'mar – jul 2026',
    domains: ['impacto'],
    goal: 'Aproximar pessoas idosas da tecnologia do dia a dia.',
    built: 'Aulas de tecnologia básica, em uma iniciativa coletiva da UCB. Apoiei as aulas e expliquei ferramentas digitais.',
    skills: ['Comunicação clara', 'Ensino', 'Acessibilidade'],
    application: 'Explicar sem jargão é o que torna uma interface, um erro ou uma documentação fáceis de entender.'
  },
  {
    id: 'primeiro-site',
    title: 'Primeira versão deste site',
    kind: 'prototipo',
    status: 'substituido',
    period: 'mar 2026',
    domains: ['frontend'],
    goal: 'Colocar no ar uma página própria, com apresentação, projetos e contato.',
    built: 'Uma página única em HTML e CSS, em inglês, publicada neste repositório.',
    skills: ['HTML5', 'CSS3', 'GitHub'],
    stoppedBecause: 'Tinha largura fixa, os projetos não abriam e o currículo apontava para um arquivo ausente. Deu lugar ao DaviOS.',
    application: 'Caber no celular e levar a algo que se possa abrir virou regra, e hoje os testes deste site conferem isso.',
    commit: 'c80c6b0'
  }
];
