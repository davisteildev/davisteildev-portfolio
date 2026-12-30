/* Comandos do terminal. A ajuda é gerada desta lista.
   run recebe { print, clear, system, argument }. */
/** @import { AppId, System } from '../../types' */
import { getLanguage, t, tName } from '../../core/i18n.js';
import { getTheme } from '../../core/preferences.js';
import { OS_VERSION, profile } from '../../data/profile.js';
import { findProject, projects } from '../../data/projects.js';
import { shortcuts } from '../../data/shortcuts.js';
import { themes } from '../../data/themes.js';

const themeIds = themes.map(theme => theme.id);

/* O monograma DS. em caracteres. */
const LOGO = [
  ' ____  ____',
  '|  _ \\/ ___|',
  '| | | \\___ \\',
  '| |_| |___) |_',
  '|____/|____/(_)'
].join('\n');

/**
 * @typedef {(text: string, className?: string) => void} Print
 * @typedef {{
 *   names: string[],
 *   english?: string,
 *   usage?: string,
 *   description: string,
 *   argumentOptions?: string[],
 *   freeArgument?: boolean,
 *   run(context: { print: Print, clear(): void, system: System, argument: string }): void
 * }} Command
 */

/* Nome mostrado no idioma atual. Os outros nomes também funcionam. */
const nameOf = /** @param {Command} command */ ({ names, english }) => (getLanguage() === 'en' && english) || names[0];

/** Mostra como usar um comando. @type {(print: Print, command: string, options: string) => void} */
const printUsage = (print, command, options) => {
  const found = commands.find(({ names }) => names.includes(command));
  print(t('Use: {usage}', { usage: `${found ? nameOf(found) : command} ${options}` }), 'term-amber');
};

/* Comando que só abre um aplicativo. */
/** @type {(names: string[], english: string, description: string, appId: AppId, message: string, tone?: string) => Command} */
const opens = (names, english, description, appId, message, tone = 'term-ok') => ({
  names,
  english,
  description,
  run({ print, system }) {
    system.openApp(appId);
    print(t(message, { email: profile.email }), tone);
  }
});

/** @type {Command[]} */
export const commands = [
  {
    names: ['help', 'ajuda'],
    description: 'mostra esta lista',
    run({ print }) {
      print(t('Comandos disponíveis:'), 'term-amber');
      for (const command of commands) {
        const usage = `${nameOf(command)} ${command.usage ? t(command.usage) : ''}`.trim();
        print(`  ${usage.padEnd(16)} — ${t(command.description)}`);
      }
      print(t('Tab completa o comando. As setas ↑ e ↓ repetem os anteriores.'), 'term-muted');
    }
  },
  {
    names: ['whoami'],
    description: 'resumo rápido',
    run({ print }) {
      print(`${profile.name} — ${t(profile.role)}`, 'term-ok');
      print(t(profile.goal));
      print(`${t('Local')}: ${profile.location} | ${t(profile.english)}`);
    }
  },
  {
    names: ['davifetch', 'neofetch', 'sysinfo'],
    description: 'ficha técnica do DaviOS',
    run({ print, system }) {
      const theme = themes.find(({ id }) => id === getTheme());
      const facts = [
        [t('Sistema'), `DaviOS ${OS_VERSION}`],
        [t('Tema'), t(theme?.label ?? '')],
        [t('Idioma'), getLanguage() === 'en' ? 'English' : 'Português'],
        ['Apps', system.countApps()],
        [t('Projetos'), projects.length],
        ['Stack', 'Python · FastAPI · MySQL · JS']
      ];
      const width = Math.max(...facts.map(([label]) => String(label).length)) + 1;
      print(LOGO, 'term-prompt term-logo');
      print(['davi@os', '-------', ...facts.map(([label, value]) => `${`${label}:`.padEnd(width)} ${value}`)].join('\n'), 'term-facts');
    }
  },
  {
    names: ['ls'],
    description: 'lista os arquivos',
    run: ({ print }) => print(t('LEIA-ME  Mapa  Projetos/{{ids}}  Sobre  Competencias  Curriculo.pdf  Contato  Laboratorio  Lixeira', { ids: projects.map(project => project.id).join(',') }), 'term-ok')
  },
  opens(['mapa', 'map'], 'map', 'perfil, projetos e áreas em um mapa', 'mapa', 'Abrindo o Mapa...'),
  {
    names: ['tour'],
    description: 'quatro paradas em cerca de 30 segundos',
    run({ print, system }) {
      print(t('Começando o tour...'), 'term-ok');
      system.startTour();
    }
  },
  opens(['projetos', 'projects', 'cd projetos'], 'projects', 'abre a pasta ~/Projetos/', 'projetos', 'Abrindo ~/Projetos/...'),
  {
    names: ['abrir', 'open'],
    english: 'open',
    usage: '[projeto]',
    description: 'abre um estudo de caso',
    argumentOptions: projects.map(project => project.id),
    run({ print, system, argument }) {
      const project = findProject(argument);
      if (project) {
        system.openProject(project.id);
        print(t('Abrindo {title}...', { title: project.shortTitle }), 'term-ok');
      } else {
        printUsage(print, 'abrir', projects.map(item => item.id).join(' | '));
      }
    }
  },
  {
    names: ['buscar', 'search', 'grep'],
    english: 'search',
    usage: '[texto]',
    description: 'procura em projetos, tecnologias e cursos',
    freeArgument: true,
    async run({ print, system, argument }) {
      if (!argument) {
        printUsage(print, 'buscar', 'python');
        return;
      }
      const found = (await system.search(argument))?.slice(0, 6);
      if (!found) {
        print(t('A busca não carregou. Tente de novo.'), 'term-muted');
        return;
      }
      if (!found.length) print(t('Nada encontrado para "{text}".', { text: argument }), 'term-muted');
      for (const { group, label } of found) print(`${t(group)}: ${label}`, 'term-ok');
    }
  },
  opens(['riseup'], 'riseup', 'abre o estudo de caso RiseUp', 'riseup', 'Abrindo o estudo de caso RiseUp...'),
  {
    names: ['testbot', 'cobaia'],
    description: 'abre o estudo de caso TestBot',
    run({ print, system }) {
      system.openProject('testbot');
      print(t('Abrindo {title}...', { title: 'TestBot' }), 'term-ok');
    }
  },
  opens(['sobre', 'about'], 'about', 'formação, experiências e cursos', 'sobre', 'Abrindo Sobre...'),
  opens(['competencias', 'competências', 'skills'], 'skills', 'tecnologias e onde usei cada uma', 'competencias', 'Abrindo Competências...'),
  opens(['cv', 'curriculo', 'currículo', 'resume'], 'resume', 'abre o currículo (A4/PDF)', 'curriculo', 'Abrindo Curriculo_Davi_Steil.pdf...'),
  opens(['contato', 'contact'], 'contact', 'abre os canais de contato', 'contato', 'Abrindo Contato ({email})...'),
  {
    names: ['email', 'mail'],
    description: 'copia o e-mail de contato',
    run({ print, system }) {
      system.copyEmail();
      print(t('E-mail: {email}', { email: profile.email }), 'term-ok');
    }
  },
  {
    names: ['tema', 'theme'],
    english: 'theme',
    usage: '[nome]',
    description: 'troca as cores do sistema',
    argumentOptions: themeIds,
    run({ print, system, argument }) {
      if (themeIds.includes(argument)) {
        system.setTheme(argument);
        print(t('Tema alterado: {label}', { label: t(themes.find(({ id }) => id === argument)?.label ?? '') }), 'term-ok');
      } else {
        printUsage(print, 'tema', themeIds.join(' | '));
      }
    }
  },
  {
    names: ['idioma', 'lang'],
    english: 'lang',
    usage: '[pt|en]',
    description: 'português ou inglês',
    argumentOptions: ['pt', 'en'],
    run({ print, system, argument }) {
      if (argument === getLanguage()) print(t('Este já é o idioma em uso.'), 'term-muted');
      else if (['pt', 'en'].includes(argument)) system.setLanguage(argument); // o terminal reabre no novo idioma
      else printUsage(print, 'idioma', 'pt | en');
    }
  },
  opens(['laboratorio', 'laboratório', 'lab'], 'lab', 'abre protótipos e iniciativas', 'laboratorio', 'Abrindo Laboratório...'),
  opens(['lixeira', 'trash'], 'trash', 'experimentos e aprendizados', 'lixeira', 'Abrindo Lixeira...', 'term-amber'),
  {
    names: ['sudo contratar', 'sudo hire', 'sudo hire davi'],
    english: 'sudo hire',
    description: 'teste por sua conta e risco',
    run({ print, system }) {
      print(t('[sudo] permissão concedida com entusiasmo.'), 'term-ok');
      print(t('Copiando {email} e abrindo canais de contato...', { email: profile.email }), 'term-amber');
      system.copyEmail();
      system.openApp('contato');
      system.celebrate();
    }
  },
  {
    names: ['atalhos', 'shortcuts', 'keys'],
    english: 'shortcuts',
    description: 'teclas do DaviOS no computador',
    run({ print }) {
      const width = Math.max(...shortcuts.map(({ keys }) => tName(keys).length));
      for (const { keys, action } of shortcuts) print(`${tName(keys).padEnd(width)}  ${t(action)}`, 'term-ok');
    }
  },
  {
    names: ['azulejos', 'tiles'],
    english: 'tiles',
    description: 'embaralha o papel de parede',
    run({ print, system }) {
      system.shuffleWallpaper();
      print(t('Azulejos girados. Minimize as janelas para ver o painel inteiro.'), 'term-ok');
    }
  },
  {
    names: ['festa', 'party'],
    english: 'party',
    description: 'comemora sem motivo',
    run({ print, system }) {
      system.celebrate();
      print(t('Festa liberada! A vaga ainda não chegou, mas o ensaio está pronto.'), 'term-ok');
    }
  },
  {
    names: ['reiniciar', 'reboot'],
    english: 'reboot',
    description: 'reinicia o DaviOS',
    run({ print, system }) {
      print(t('Reiniciando...'), 'term-amber');
      system.reboot();
    }
  },
  { names: ['clear', 'cls', 'limpar'], description: 'limpa a tela', run: ({ clear }) => clear() }
];

/** @type {(text: string) => { command: Command, argument: string } | null} */
export function findCommand(text) {
  const input = text.trim().toLowerCase();
  for (const command of commands) {
    for (const name of command.names) {
      if (input === name) return { command, argument: '' };
      if ((command.argumentOptions || command.freeArgument) && input.startsWith(`${name} `)) return { command, argument: input.slice(name.length).trim() };
    }
  }
  return null;
}

/** @param {string[]} words */
function commonPrefix(words) {
  let prefix = words[0];
  while (!words.every(word => word.startsWith(prefix))) prefix = prefix.slice(0, -1);
  return prefix;
}

/**
 * Autocomplete: null se não há o que completar. options traz as alternativas
 * quando ainda há mais de uma.
 * @type {(text: string) => { text: string, options: string[] } | null}
 */
export function completeCommand(text) {
  const input = text.trimStart().toLowerCase();
  if (!input) return null;

  let options = commands.flatMap(({ names, english, argumentOptions = [], freeArgument }) => {
    // Um nome por comando basta, no idioma da ajuda: "pro" sugere projetos ou projects.
    const known = getLanguage() === 'en' && english ? [english, ...names] : names;
    const command = known.find(name => name.startsWith(input));
    if (command) return argumentOptions.length || freeArgument ? `${command} ` : command;
    const typed = names.find(name => input.startsWith(`${name} `));
    return argumentOptions.map(option => `${typed} ${option}`).filter(option => option.startsWith(input));
  });
  // Texto igual a um comando inteiro: nada a completar.
  if (options.includes(input)) options = options.filter(option => option !== input && option.trim() !== input);
  if (!options.length) return null;

  const completed = commonPrefix(options);
  if (options.length === 1 && completed === input) return null;
  return { text: completed, options: options.length > 1 ? options.map(option => option.trim()) : [] };
}
