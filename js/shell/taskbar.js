/** @import { App, AppId } from '../types' */
import { find } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { appIcon } from '../data/icons.js';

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
  /** @type {Map<AppId, HTMLButtonElement>} */
  const buttons = new Map();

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
    // Botão do meio fecha a janela, como nos sistemas de verdade.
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
      button.title = title;
      find('.task-label', button).textContent = title;
      button.classList.toggle('is-open', Boolean(win));
      button.classList.toggle('is-active', active);
      button.classList.toggle('is-minimized', Boolean(win?.minimized));
      button.setAttribute('aria-label', title + status);
    }
  });

  find('#showDesktop').addEventListener('click', windowManager.toggleDesktop);

  return { getButton: /** @param {AppId} id */ id => buttons.get(id) };
}
