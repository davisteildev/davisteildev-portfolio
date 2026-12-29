/* Etiqueta da barra de tarefas: nome e situação do aplicativo sob o mouse ou com
   o foco do teclado. Repete o nome acessível do botão, então é só visual. */
import { closest } from '../core/dom.js';

const MARGIN = 8; // px até a borda da tela

/** @param {HTMLElement} bar os botões, que já trazem o texto em aria-label */
export function createDockTip(bar) {
  const tip = document.createElement('div');
  tip.className = 'dock-tip';
  tip.setAttribute('aria-hidden', 'true');
  bar.closest('.os-shell')?.append(tip);
  /** @type {HTMLElement | null} */
  let target = null;
  /** Já clicado ou dispensado com Esc: não insiste até o mouse sair dele. @type {HTMLElement | null} */
  let dismissed = null;

  function hide() {
    target = null;
    tip.classList.remove('is-shown');
  }

  /** Acompanha o botão: ele muda de situação, de idioma, de lugar ou some. */
  function refresh() {
    if (!target) return;
    if (!target.isConnected) {
      hide();
      return;
    }
    tip.textContent = target.getAttribute('aria-label');
    // Medir aqui também fixa a posição: a etiqueta só desliza se já estava à mostra.
    const half = tip.offsetWidth / 2;
    const { left, width } = target.getBoundingClientRect();
    const center = Math.min(Math.max(left + width / 2, half + MARGIN), innerWidth - half - MARGIN);
    tip.style.translate = `${Math.round(center - half)}px`;
    tip.getBoundingClientRect();
    tip.classList.add('is-shown');
  }

  /** @param {HTMLElement} button */
  function show(button) {
    target = button;
    refresh();
  }

  function dismiss() {
    dismissed = target;
    hide();
  }

  bar.addEventListener('pointerover', event => {
    const button = closest(event, '.task-item');
    if (event.pointerType !== 'mouse' || !button || button === dismissed) return;
    dismissed = null;
    show(button);
  });
  bar.addEventListener('focusin', event => {
    const button = closest(event, '.task-item');
    if (button?.matches(':focus-visible')) show(button);
  });
  bar.addEventListener('pointerleave', () => {
    dismissed = null;
    hide();
  });
  bar.addEventListener('focusout', hide);
  bar.addEventListener('pointerdown', dismiss);
  bar.addEventListener('scroll', refresh, { passive: true });
  addEventListener('resize', hide);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') dismiss(); });

  return { refresh };
}
