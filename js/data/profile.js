/* Perfil público. Não inclua telefone, tokens nem credenciais, nem tecnologia
   que não tenha sido usada: tests/dados.test.cjs confere. */

export const OS_VERSION = '4.3';

export const profile = {
  name: 'Davi Steil',
  fullName: 'Davi Pereira Steil',
  role: 'Desenvolvedor Back-end Júnior · Python, FastAPI, SQL & APIs REST',
  goal: 'Busco vaga de Desenvolvedor Back-end Júnior (Python, FastAPI, SQL & APIs REST).',
  location: 'Brasília – DF',
  email: 'davipsteil@gmail.com',
  linkedin: 'https://www.linkedin.com/in/davi-steil',
  github: 'https://github.com/davisteildev',
  sourceUrl: 'https://github.com/davisteildev/davisteildev-portfolio',
  portfolioUrl: 'https://davisteildev.github.io/davisteildev-portfolio/',
  resumePath: 'curriculo/Curriculo_Davi_Steil.html',
  resumePdfPath: 'curriculo/Curriculo_Davi_Steil.pdf',
  resumePathEn: 'curriculo/Curriculo_Davi_Steil_EN.html',
  resumePdfPathEn: 'curriculo/Curriculo_Davi_Steil_EN.pdf',
  education: 'Bacharelado em Ciência da Computação — UCB (mar/2026 – dez/2029)',
  award: '2º lugar / 10 finalistas com o projeto Access · Residência UCB + Porto Digital',
  english: 'Inglês B2 · Cambridge English'
};

/* Por que contratar, em uma linha. Cada prova leva ao lugar onde se confere.
   O total de testes do DaviOS é o mesmo do README: tests/dados.test.cjs compara. */
/** @type {import('../types').Proof[]} */
export const proofs = [
  { value: '2º lugar', label: 'Access · UCB + Porto Digital', open: 'laboratorio' },
  { value: 'FastAPI + MySQL', label: 'RiseUp · back-end em equipe', project: 'riseup' },
  { value: '463 testes', label: 'DaviOS · código público', href: profile.sourceUrl }
];

/** @type {import('../types').SkillGroup[]} */
export const skills = [
  {
    group: 'Linguagens',
    items: [{ name: 'Python' }, { name: 'JavaScript' }, { name: 'SQL' }, { name: 'C', note: 'Lógica de programação na graduação' }, { name: 'TypeScript' }]
  },
  {
    group: 'Back-end & IA',
    items: [{ name: 'FastAPI' }, { name: 'APIs REST' }, { name: 'Google Gemini' }, { name: 'MySQL' }, { name: 'SQLite' }, { name: 'Node.js' }, { name: 'Ollama' }]
  },
  {
    group: 'Front-end',
    items: [{ name: 'React' }, { name: 'HTML5' }, { name: 'CSS3' }, { name: 'Bootstrap 5' }, { name: 'Canvas' }]
  },
  {
    group: 'Qualidade & fluxo',
    items: [
      { name: 'Pytest' },
      { name: 'unittest' },
      { name: 'Playwright' },
      { name: 'Testes de integração' },
      { name: 'Revisão de segurança' },
      { name: 'Git', note: 'Versionamento deste portfólio' },
      { name: 'GitHub', note: 'Repositórios públicos' }
    ]
  }
];

/** @type {import('../types').Experience[]} */
export const experiences = [
  {
    title: 'RiseUp — Padaria Dona Cuca (Residência UCB + Porto Digital)',
    period: 'ago – dez 2026',
    desc: 'Integração da IA (Google Gemini) ao back-end em Python/FastAPI com banco MySQL, implementação do back-end em equipe e apoio na revisão e melhorias de segurança.',
    domains: ['backend', 'qualidade']
  },
  {
    title: 'Access — Residência Tecnológica UCB + Porto Digital (2º lugar / 10 finalistas)',
    period: '2026',
    desc: 'Primeiro projeto da Residência: solução educacional inclusiva para lógica de programação e conteúdos STEM. Colaboração nas jornadas de uso, protótipo navegável e documentação.',
    domains: ['impacto']
  },
  {
    title: 'Monitoria de informática para pessoas idosas — UCB',
    period: 'mar – jul 2026',
    desc: 'Iniciativa coletiva de inclusão digital, apoiando aulas de tecnologia básica e explicando ferramentas digitais de forma clara e acessível.',
    domains: ['impacto']
  }
];

/* Os mesmos cursos dos dois currículos, na mesma ordem: tests/dados.test.cjs compara. */
export const courses = [
  { name: 'Full Stack Web com Node, JavaScript e TypeScript 2026', org: 'Udemy · 106 h', status: 'Concluído' },
  { name: '2026.2 - Ciclo GrowUp UCB', org: 'Rocketseat · 42 h · nov/2026', status: 'Concluído', link: 'https://app.rocketseat.com.br/certificates/c38da8bb-a177-4204-b20d-4aba10cc669b' },
  { name: 'AI Skills Fest 2026', org: 'Microsoft · jun/2026', status: 'Concluído', link: 'https://www.credly.com/badges/21b29f74-d8ea-4b5a-a7e7-f90e62bf6b8b/linked_in_profile' },
  { name: 'Introdução ao Pentest na Prática', org: 'Desec Security', status: 'Concluído' },
  { name: 'Cambridge English B2', org: 'Certificação', status: 'Intermediário-avançado' }
];
