/* Moldura de uma janela: marcação, botões, arraste e redimensionamento.
   Só relata intenções; quem decide o estado é window-manager.js. */
/** @import { App, Rect } from '../types' */
import { appIcon, icons } from '../data/icons.js';
import { isVisible, closest, find, findAll, play, reducedMotion } from './dom.js';
import { t } from './i18n.js';

const DIRECTIONS = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const KEY_STEP = 24;
/** @type {Record<string, [number, number]>} */
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * Movimento em andamento. move recebe também a posição do ponteiro, que decide o encaixe.
 * @typedef {{
 *   move(dx: number, dy: number, pointer?: { x: number, y: number }): void,
 *   resize(direction: string, dx: number, dy: number): void,
 *   end(): void,
 *   cancel(): void
 * }} Gesture
 */

/**
 * beginGesture devolve null quando a janela não pode ser movida (maximizada ou no celular).
 * @param {App} app
 * @param {{ activate(): void, minimize(): void, toggleMaximize(): void, close(): void, beginGesture(): Gesture | null }} on
 */
export function createFrame(app, on) {
  const el = document.createElement('section');
  el.className = 'os-window';
  el.id = `win-${app.id}`;
  el.dataset.appId = app.id;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', `win-title-${app.id}`);
  el.tabIndex = -1;
  el.innerHTML = `
    <header class="window-titlebar">
      <span class="window-corner" data-tone="${app.tone}" aria-hidden="true"></span>
      <div class="window-title-group">
        <button type="button" class="win-grip" >${appIcon(app)}</button>
        <h2 class="window-title" id="win-title-${app.id}"></h2>
      </div>
      <div class="window-controls">
        <button type="button" class="win-btn win-btn--min" data-action="min">${icons.min}</button>
        <button type="button" class="win-btn win-btn--max" data-action="max">${icons.max}${icons.restore}</button>
        <button type="button" class="win-btn win-btn--close" data-action="close">${icons.close}</button>
      </div>
    </header>
    <div class="window-body${app.flush ? ' window-body--flush' : ''}"></div>
    ${DIRECTIONS.map(direction => `<div class="win-resize win-resize--${direction}" data-direction="${direction}"></div>`).join('')}
  `;

  const titlebar = find('.window-titlebar', el);
  const grip = /** @type {HTMLButtonElement} */ (find('.win-grip', el));
  const minButton = find('[data-action="min"]', el);
  const maxButton = find('[data-action="max"]', el);
  const closeButton = find('[data-action="close"]', el);
  let body = find('.window-body', el);

  /** @type {(button: HTMLElement, label: string, title: string) => void} */
  function name(button, label, title) {
    button.setAttribute('aria-label', label);
    button.title = title;
  }

  /* Textos da moldura no idioma atual. */
  function relabel() {
    const title = t(app.title);
    find('.window-title', el).textContent = title;
    name(grip, t('Mover {title}: setas movem, Shift e setas redimensionam', { title }), t('Setas movem · Shift + setas redimensionam'));
    name(minButton, t('Minimizar {title}', { title }), t('Minimizar'));
    name(closeButton, t('Fechar {title}', { title }), t('Fechar (Esc)'));
  }
  relabel();

  minButton.addEventListener('click', on.minimize);
  closeButton.addEventListener('click', on.close);
  maxButton.addEventListener('click', on.toggleMaximize);
  titlebar.addEventListener('dblclick', event => {
    if (!closest(event, 'button')) on.toggleMaximize();
  });

  // Clicar ou chegar com Tab a uma janela coberta a traz para a frente.
  el.addEventListener('pointerdown', on.activate);
  el.addEventListener('focusin', on.activate);

  titlebar.addEventListener('pointerdown', event => {
    if (!closest(event, '.win-btn')) trackPointer(event, titlebar);
  });
  findAll('.win-resize', el).forEach(handle => {
    handle.addEventListener('pointerdown', event => trackPointer(event, handle, handle.dataset.direction));
  });

  /** @type {(event: PointerEvent, source: HTMLElement, direction?: string) => void} */
  function trackPointer(event, source, direction) {
    const gesture = event.button === 0 ? on.beginGesture() : null;
    if (!gesture) return;
    const { pointerId, clientX, clientY } = event;
    const listening = new AbortController();
    const options = { signal: listening.signal };
    let released = false;

    source.setPointerCapture(pointerId);
    source.addEventListener('pointermove', move => {
      if (move.pointerId !== pointerId) return;
      const dx = move.clientX - clientX;
      const dy = move.clientY - clientY;
      el.classList.add('is-dragging');
      if (direction) gesture.resize(direction, dx, dy);
      else gesture.move(dx, dy, { x: move.clientX, y: move.clientY });
    }, options);
    source.addEventListener('pointerup', end => { released ||= end.pointerId === pointerId; }, options);
    // Cobre soltar, cancelar e perder o ponteiro. Só soltar confirma o encaixe.
    source.addEventListener('lostpointercapture', end => {
      if (end.pointerId !== pointerId) return;
      el.classList.remove('is-dragging');
      listening.abort();
      if (released) gesture.end();
      else gesture.cancel();
    }, options);
  }

  grip.addEventListener('keydown', event => {
    const arrow = ARROWS[event.key];
    const gesture = arrow && on.beginGesture();
    if (!gesture) return;
    event.preventDefault();
    const [dx, dy] = [arrow[0] * KEY_STEP, arrow[1] * KEY_STEP];
    if (event.shiftKey) gesture.resize('se', dx, dy);
    else gesture.move(dx, dy);
  });

  return {
    el,
    get body() { return body; },
    /* Troca o corpo por um vazio, sem os ouvintes do anterior, para montar de novo. */
    renew() {
      relabel();
      const next = /** @type {HTMLElement} */ (body.cloneNode(false));
      body.replaceWith(next);
      body = next;
    },
    /* O conteúdo ainda está sendo baixado. */
    /** @param {boolean} busy */
    setBusy(busy) {
      if (busy) body.setAttribute('aria-busy', 'true');
      else body.removeAttribute('aria-busy');
    },
    /* De onde a janela sai ao voltar da barra, e para onde vai ao minimizar.
       O trajeto é de css/windows.css; aberta, a janela não guarda transformação. */
    /** @param {{ x: number, y: number, scale: number } | null} dock */
    aim(dock) {
      for (const [property, value] of [['--dock-x', dock && `${dock.x}px`], ['--dock-y', dock && `${dock.y}px`], ['--dock-scale', dock && String(dock.scale)]]) {
        if (value) el.style.setProperty(String(property), value);
        else el.style.removeProperty(String(property));
      }
    },
    /* O encaixe já valeu: aqui a janela só percorre o caminho desde onde foi solta. */
    /** @type {(from: Rect, to: Rect) => void} */
    glide(from, to) {
      play(el, [
        { transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transformOrigin: '0 0', transform: 'none' }
      ], { duration: 420, easing: 'cubic-bezier(0.3, 1.32, 0.5, 1)' });
    },
    /** @param {{ rect: Rect | null, focused: boolean, minimized: boolean, maximized: boolean, compact: boolean, modal: boolean, zIndex: number }} state */
    update({ rect, focused, minimized, maximized, compact, modal, zIndex }) {
      if (rect) {
        el.style.left = `${rect.left}px`;
        el.style.top = `${rect.top}px`;
        el.style.width = `${rect.width}px`;
        el.style.height = `${rect.height}px`;
      }
      el.style.zIndex = String(zIndex);
      el.classList.toggle('is-focused', focused);
      el.classList.toggle('is-minimized', minimized);
      el.classList.toggle('is-maximized', maximized);
      el.inert = minimized;
      el.setAttribute('aria-modal', String(modal));
      grip.disabled = compact || maximized;
      const title = t(app.title);
      if (maximized) name(maxButton, t('Restaurar {title}', { title }), t('Restaurar'));
      else name(maxButton, t('Maximizar {title}', { title }), t('Maximizar'));
    },
    /* A janela já saiu do estado: aqui só termina a animação de saída. */
    remove() {
      if (reducedMotion() || !isVisible(el)) {
        el.remove();
        return;
      }
      el.inert = true;
      el.removeAttribute('id');
      el.classList.remove('is-focused');
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 160); // duração de windowClose em css/windows.css
    }
  };
}
