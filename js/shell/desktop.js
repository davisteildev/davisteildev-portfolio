/** @import { App, AppId } from '../types' */
import { find, findAll } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { appIcon } from '../data/icons.js';

/**
 * Ícones da área de trabalho (no celular, a grade da tela inicial).
 * @param {{
 *   apps: App[],
 *   windowManager: ReturnType<typeof import('../core/window-manager.js').createWindowManager>,
 *   openApp(id: AppId): void
 * }} options
 */
export function createDesktop({ apps, windowManager, openApp }) {
  const root = find('#desktopIcons');
  /** @type {Map<AppId, HTMLButtonElement>} */
  const buttons = new Map();

  for (const app of apps.filter(item => item.desktopIcon)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'desktop-icon';
    button.dataset.appId = app.id;
    button.innerHTML = `${appIcon(app)}<span class="desktop-icon-label"></span>`;
    button.addEventListener('click', () => openApp(app.id));
    buttons.set(app.id, button);
    root.append(button);
  }

  function label() {
    for (const { id, desktopIcon = '' } of apps) {
      const button = buttons.get(id);
      if (!button) continue;
      button.setAttribute('aria-label', t('Abrir {title}', { title: t(desktopIcon) }));
      find('.desktop-icon-label', button).textContent = t(desktopIcon);
    }
  }
  label();
  onLanguageChange(label);

  // O que está coberto por uma janela em tela cheia sai da navegação por teclado.
  const behind = findAll('.mobile-statusbar, .identity, .desktop-icons, .mobile-dock, .skip-link');
  const desktop = find('#desktop');
  const actions = find('.identity .actions');
  windowManager.subscribe(({ compact, desktopCovered, windows }) => {
    behind.forEach(el => { el.inert = desktopCovered; });
    // A ação principal à mostra vem primeiro: é ela que recebe o foco ao reiniciar.
    const main = find(compact ? '.btn.mobile-only' : '.btn.desktop-only', actions);
    if (actions.firstElementChild !== main) actions.prepend(main);
    // Com uma janela à mostra, a apresentação recua (css/desktop.css).
    desktop.classList.toggle('has-windows', !compact && windows.some(({ minimized }) => !minimized));
  });

  return { getIcon: /** @param {AppId} id */ id => buttons.get(id) };
}
