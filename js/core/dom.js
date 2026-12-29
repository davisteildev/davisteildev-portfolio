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
