/* Acesso à página que falha cedo, com o nome do elemento que falta. */

/**
 * @template {HTMLElement} [T=HTMLElement]
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {T}
 */
export function find(selector, root = document) {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`Elemento não encontrado: ${selector}`);
  return /** @type {T} */ (el);
}

/**
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {HTMLElement[]}
 */
export const findAll = (selector, root = document) => [...root.querySelectorAll(selector)]
  .map(el => /** @type {HTMLElement} */ (el));

/**
 * Elemento de origem de um evento, ou o ancestral que combina com o seletor.
 * @param {Event} event
 * @param {string} selector
 * @returns {HTMLElement | null}
 */
export const closest = (event, selector) => (event.target instanceof Element ? event.target.closest(selector) : null);

/** checkVisibility não existe em Safari anterior ao 17.4. @param {Element} el */
export const isVisible = el => (typeof el.checkVisibility === 'function' ? el.checkVisibility() : el.getClientRects().length > 0);

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mouse ou touchpad: efeitos de aproximação não fazem sentido no toque. */
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Animação passageira, que some ao terminar e não deixa estilo no elemento.
 * Com movimento reduzido, nada acontece: css/tokens.css só desliga as do CSS.
 * @type {(el: Element, keyframes: Keyframe[], options: number | KeyframeAnimationOptions) => Animation | null}
 */
export const play = (el, keyframes, options) => (reducedMotion() ? null : el.animate(keyframes, options));

/** A mesma curva de --ease-out, em css/tokens.css: chega sem passar do ponto. */
export const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

const TILT = 2; // graus, no máximo

/**
 * Cartões que se inclinam na direção do mouse, com um brilho que o acompanha.
 * Aqui só vão números para o CSS (.tilt em css/apps.css), e só durante o gesto:
 * em repouso, o cartão não guarda classe nem transformação.
 * @param {HTMLElement} container
 */
export function connectTilt(container) {
  /** @type {{ el: HTMLElement, box: DOMRect } | null} */
  let card = null;
  let frame = 0;

  function rest() {
    cancelAnimationFrame(frame);
    if (!card) return;
    const { el } = card;
    el.classList.remove('is-tilting');
    for (const name of ['--tilt-x', '--tilt-y', '--glow-x', '--glow-y']) el.style.removeProperty(name);
    card = null;
  }

  container.addEventListener('pointermove', event => {
    const el = closest(event, '.tilt');
    if (!el || event.pointerType !== 'mouse' || !finePointer() || reducedMotion()) {
      rest();
      return;
    }
    if (card?.el !== el) {
      rest();
      card = { el, box: el.getBoundingClientRect() }; // medido uma vez, ao entrar
    }
    const { box } = card;
    const x = Math.min(Math.max(event.clientX - box.left, 0), box.width);
    const y = Math.min(Math.max(event.clientY - box.top, 0), box.height);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      el.style.setProperty('--tilt-x', `${((0.5 - y / box.height) * 2 * TILT).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${((x / box.width - 0.5) * 2 * TILT).toFixed(2)}deg`);
      el.style.setProperty('--glow-x', `${Math.round(x)}px`);
      el.style.setProperty('--glow-y', `${Math.round(y)}px`);
      el.classList.add('is-tilting');
    });
  }, { passive: true });
  container.addEventListener('pointerleave', rest);
  // Rolar tira o cartão do lugar medido.
  container.addEventListener('scroll', rest, { capture: true, passive: true });
}
