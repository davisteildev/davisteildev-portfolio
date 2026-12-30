/* Tour guiado: quatro paradas, cerca de 30 segundos de leitura. Começa pelos projetos,
   uma janela calma por vez; o mapa, que mostra tudo junto, é oferecido no fim. */
/** @type {import('../types').TourStep[]} */
export const tourSteps = [
  {
    app: 'riseup',
    title: 'O projeto principal',
    text: 'RiseUp, feito em equipe para uma padaria. Integrei o Google Gemini com FastAPI e MySQL e apoiei a segurança do back-end.'
  },
  {
    app: 'projetos',
    param: 'testbot',
    title: 'O projeto individual',
    text: 'TestBot (Cobaia), em Python: testa programas por ações, como um usuário faria, e entrega a prova mínima de cada falha.'
  },
  {
    app: 'competencias',
    title: 'Competências com prova',
    text: 'Cada tecnologia leva ao projeto em que foi usada.'
  },
  {
    app: 'contato',
    title: 'Vamos conversar?',
    text: 'Copie o e-mail, abra o LinkedIn ou baixe o currículo aqui mesmo.',
    last: true
  }
];
