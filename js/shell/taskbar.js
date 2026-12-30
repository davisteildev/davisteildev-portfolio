/** @import { App, AppId } from '../types' */
import { find, play } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { appIcon } from '../data/icons.js';
import { createDockTip } from './dock-tip.js';

/**
 * Aplicativos fixados, sempre visíveis, seguidos das demais janelas abertas.
 * @param {{
 *   apps: App[],
 *   windowManager: ReturnType<typeof import('../core/window-manager.js').createWindowManager>,
 *   openApp(id: AppId): void,
 *   closeApp(id: AppId): void
 * }} options
 */
export function createTaskbar({ apps, windowManager, openApp, closeApp }) {
  const root = find('#taskbarApps');
  const tip = createDockTip(root);
  /** @type {Map<AppId, HTMLButtonElement>} */
  const buttons = new Map();
  /** Janelas da última atualização: a diferença diz quem abriu e quem minimizou. @type {Map<AppId, boolean>} */
  let shown = new Map();

  /** O ícone pula ao abrir a janela e a recebe de volta ao minimizar. @type {(button: HTMLElement, delay: number) => void} */
  function hop(button, delay) {
    play(find('.app-icon', button), [
      { transform: 'none' },
      { transform: 'scale(1.18, 0.8)', offset: 0.2 },
      { transform: 'translateY(-9px) scale(0.92, 1.12)', offset: 0.5 },
      { transform: 'scale(1.1, 0.9)', offset: 0.78 },
      { transform: 'none' }
    ], { duration: 520, delay, easing: 'ease-out' });
  }

  /** @param {App} app */
  function createButton(app) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'task-item';
    button.dataset.taskId = app.id;
    button.innerHTML = `${appIcon(app)}<span class="task-label"></span>`;
    button.addEventListener('click', () => {
      if (windowManager.getState().focusedId === app.id) windowManager.minimize(app.id);
      else openApp(app.id);
    });
    // Botão do meio fecha a janela, como nos sistemas de verdade. Com a barra cheia,
    // o navegador começaria a rolagem automática no lugar do clique.
    button.addEventListener('mousedown', event => { if (event.button === 1) event.preventDefault(); });
    button.addEventListener('auxclick', event => {
      if (event.button === 1 && windowManager.getState().windows.some(win => win.id === app.id)) closeApp(app.id);
    });
    buttons.set(app.id, button);
    root.append(button);
    return button;
  }

  apps.filter(app => app.pinned).forEach(createButton);

  // Atualiza os botões no lugar: recriá-los tiraria o foco do teclado da barra.
  windowManager.subscribe(({ focusedId, windows }) => {
    const open = new Map(windows.map(win => [win.id, win]));
    for (const app of apps) {
      const win = open.get(app.id);
      if (!win && !app.pinned) {
        buttons.get(app.id)?.remove();
        buttons.delete(app.id);
        continue;
      }
      const button = buttons.get(app.id) ?? createButton(app);
      const active = app.id === focusedId;
      const title = t(app.shortTitle);
      const status = !win ? '' : `, ${t(win.minimized ? 'minimizado' : active ? 'em uso' : 'aberto')}`;
      find('.task-label', button).textContent = title;
      button.classList.toggle('is-open', Boolean(win));
      button.classList.toggle('is-active', active);
      button.classList.toggle('is-minimized', Boolean(win?.minimized));
      button.setAttribute('aria-label', title + status);
      // Na chegada à página, as janelas da última visita não fazem a barra pular.
      if (!win || !document.documentElement.dataset.ready) continue;
      const before = shown.get(app.id);
      if (win.minimized && before === false) hop(button, 240);
      else if (!win.minimized && before !== false) hop(button, 0);
    }
    shown = new Map(windows.map(({ id, minimized }) => [id, minimized]));
    if (focusedId) reveal(focusedId);
    tip.refresh();
  });

  /** Com muitas janelas, a barra rola: o aplicativo em uso fica sempre à mostra. @param {AppId} id */
  function reveal(id) {
    const button = buttons.get(id);
    if (!button) return;
    const [bar, item] = [root, button].map(el => el.getBoundingClientRect());
    if (item.left < bar.left) root.scrollLeft -= bar.left - item.left;
    else if (item.right > bar.right) root.scrollLeft += item.right - bar.right;
  }

  find('#showDesktop').addEventListener('click', windowManager.toggleDesktop);

  return { getButton: /** @param {AppId} id */ id => buttons.get(id) };
}
