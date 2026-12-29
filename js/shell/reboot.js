/* Sequência de inicialização. Só roda a pedido: botão "Reiniciar DaviOS" ou o
   comando do terminal, nunca ao carregar a página. Esc, clique ou o botão pulam. */
import { find, findAll, play, reducedMotion } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { DS_PATHS } from '../data/icons.js';
import { OS_VERSION } from '../data/profile.js';
import { projects } from '../data/projects.js';

/* O D da marca, começando no meio da haste: um traço que começa na quina deixa um dente nela. */
const D_PATH = DS_PATHS.d.replace('M30 30H', 'M30 150V30H');

const STEPS = ['Conferindo os azulejos', 'Montando as janelas', 'Carregando {n} projetos reais', 'Iniciando o DaviOS {version}'];
const STEP = 300; // ms entre uma etapa e a seguinte
const OPEN = 1320; // a área de trabalho já voltou: o painel se abre em círculo
const END = 1600;

/** Encerra a sequência em andamento, se houver uma. @type {(() => void) | null} */
let skip = null;

/** @param {() => void} restore deixa a área de trabalho como na primeira visita */
export function playReboot(restore) {
  if (skip) return;
  if (reducedMotion()) {
    restore();
    return;
  }
  const overlay = find('#rebootOverlay');
  const shell = find('.os-shell');
  overlay.innerHTML = `
    <div class="boot">
      <svg class="boot-mark" viewBox="0 0 640 300" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="60">
          <path pathLength="100" d="${D_PATH}"/><path pathLength="100" d="${DS_PATHS.s}"/>
        </g>
        <circle cx="590" cy="268" r="32"/>
      </svg>
      <div class="boot-bar" aria-hidden="true"><i></i></div>
      <ol class="boot-steps"></ol>
      <button type="button" class="btn btn-sm boot-skip">${t('Pular (Esc)')}</button>
    </div>
  `;
  overlay.hidden = false;
  shell.inert = true; // nada atrás recebe foco enquanto isso
  find('.boot-skip', overlay).focus({ preventScroll: true });

  const list = find('.boot-steps', overlay);
  const timers = STEPS.map((text, index) => setTimeout(() => {
    findAll('li', list).forEach(item => item.classList.add('is-done'));
    const line = document.createElement('li');
    line.innerHTML = '<b>[OK]</b> <span></span>';
    find('span', line).textContent = t(text, { n: projects.length, version: OS_VERSION });
    list.append(line);
  }, 60 + index * STEP));

  let restored = false;
  function bringBack() {
    if (restored) return;
    restored = true;
    shell.inert = false;
    restore();
  }
  function finish() {
    timers.forEach(clearTimeout);
    removeEventListener('keydown', onKey, true);
    overlay.removeEventListener('click', finish);
    skip = null;
    bringBack();
    overlay.hidden = true;
    overlay.replaceChildren();
  }
  /* Antes de todos: Esc aqui só pula a sequência, sem fechar janela nem menu. */
  /** @param {KeyboardEvent} event */
  function onKey(event) {
    event.stopPropagation();
    if (event.key === 'Escape') finish();
    else if (event.key === 'Tab') event.preventDefault(); // o foco fica no botão de pular
  }
  skip = finish;
  addEventListener('keydown', onKey, true);
  overlay.addEventListener('click', finish);

  timers.push(setTimeout(() => {
    findAll('li', list).forEach(item => item.classList.add('is-done'));
    bringBack();
    play(overlay, [{ clipPath: 'circle(75% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)' }], { duration: END - OPEN, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)', fill: 'forwards' });
  }, OPEN), setTimeout(finish, END));
}
