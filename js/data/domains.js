/* Áreas de atuação. Projetos, experiências e itens do Laboratório dizem a que
   áreas pertencem; aqui ficam o resumo e as competências de cada uma. */

/** @type {import('../types').Domain[]} */
export const domains = [
  {
    id: 'backend',
    title: 'Back-end & IA',
    icon: 'servidor',
    tone: 'cobalt',
    summary: 'Meu foco: APIs, banco de dados e integração com IA.',
    skills: ['Python', 'FastAPI', 'APIs REST', 'SQL', 'MySQL', 'Google Gemini', 'SQLite', 'Node.js', 'Ollama']
  },
  {
    id: 'frontend',
    title: 'Front-end & Web',
    icon: 'navegador',
    tone: 'ipe',
    summary: 'Interfaces leves, que funcionam no celular e no teclado.',
    skills: ['JavaScript', 'TypeScript', 'React', 'HTML5', 'CSS3', 'Bootstrap 5', 'Canvas']
  },
  {
    id: 'qualidade',
    title: 'Qualidade & Engenharia',
    icon: 'escudo',
    tone: 'mata',
    summary: 'Testes, revisão de segurança e versionamento.',
    skills: ['Pytest', 'unittest', 'Playwright', 'Testes de integração', 'Revisão de segurança', 'Git', 'GitHub']
  },
  {
    id: 'impacto',
    title: 'Impacto Social & Educação',
    icon: 'pessoas',
    tone: 'terra',
    summary: 'Tecnologia para incluir: ensino de programação e inclusão digital.',
    skills: []
  }
];

/**
 * Itens de uma lista que pertencem a uma área.
 * @template {{ domains: import('../types').DomainId[] }} T
 * @param {T[]} items
 * @param {string} id
 */
export const inDomain = (items, id) => items.filter(({ domains: own }) => own.some(domain => domain === id));
