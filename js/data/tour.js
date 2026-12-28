/* Tour guiado: quatro paradas, cerca de 30 segundos de leitura. */
/** @type {{ app: import('../types').AppId, title: string, text: string, resume?: boolean }[]} */
export const tourSteps = [
  {
    app: 'mapa',
    title: 'Tudo em um mapa',
    text: 'Sou estudante de Ciência da Computação, com foco em back-end. A linha liga meu perfil, os projetos, as áreas e o contato.'
  },
  {
    app: 'riseup',
    title: 'O projeto principal',
    text: 'RiseUp, feito em equipe para uma padaria. Integrei o Google Gemini com FastAPI e MySQL e apoiei a segurança do back-end.'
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
    resume: true
  }
];
