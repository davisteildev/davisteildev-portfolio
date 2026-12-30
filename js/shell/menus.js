/** @import { App, AppId } from '../types' */
import { isVisible, closest, find, findAll } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { mountThemePicker } from '../core/theme-picker.js';
import { appIcon } from '../data/icons.js';
import { showToast } from './feedback.js';

/** @type {Record<string, [number, number]>} */
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * O botão mais próximo na direção da seta, pela posição na tela: serve para uma ou
 * duas colunas. Sair do alinhamento custa mais do que andar em frente.
 * @type {(from: HTMLElement, buttons: HTMLElement[], direction: [number, number]) => HTMLElement | undefined}
 */
function neighbour(from, buttons, [dx, dy]) {
  const middle = /** @param {HTMLElement} el */ el => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  };
  const start = middle(from);
  return buttons
    .map(button => {
      const { x, y } = middle(button);
      const ahead = (x - start.x) * dx + (y - start.y) * dy;
      const aside = Math.abs((x - start.x) * dy) + Math.abs((y - start.y) * dx);
      return { button, ahead, cost: ahead + aside * 3 };
    })
    .filter(({ ahead }) => ahead > 4)
    .sort((a, b) => a.cost - b.cost)[0]?.button;
}

/**
 * Menu Iniciar e painel do relógio: só um aberto por vez.
 * @param {{ apps: App[], openApp(id: AppId): void, reboot(): void }} options
 */
export function createMenus({ apps, openApp, reboot }) {
  const list = find('#startMenuList');
  const renderList = () => {
    list.innerHTML = apps.map(app => `
    <button type="button" class="start-menu-item" data-open-app="${app.id}">
      ${appIcon(app)}<span><strong>${t(app.shortTitle)}</strong><small>${t(app.description)}</small></span>
    </button>
  `).join('');
  };
  renderList();

  const menus = [
    // Na barra de tarefas e, no celular, na barra do topo.
    { buttons: findAll('[aria-controls="startMenu"]'), panel: find('#startMenu') },
    { buttons: [find('#clockBtn')], panel: find('#trayPopover') }
  ];

  /** @type {(menu: typeof menus[number], open: boolean) => void} */
  function setOpen(menu, open) {
    menu.panel.hidden = !open;
    menu.buttons.forEach(button => button.setAttribute('aria-expanded', String(open)));
  }
  /** Devolve o foco ao botão que está na tela. @param {typeof menus[number]} menu */
  const focusOpener = menu => menu.buttons.find(isVisible)?.focus();
  /** @type {(menu: typeof menus[number], node: Node) => boolean} */
  const holds = ({ buttons, panel }, node) => [...buttons, panel].some(el => el.contains(node));
  const closeAll = () => menus.forEach(menu => setOpen(menu, false));

  /* Setas, Home e End andam pelo menu. Tab na ponta sai dele pelo botão que o
     abriu, e a navegação segue pela barra. */
  /** @type {(event: KeyboardEvent, menu: typeof menus[number]) => void} */
  function onKey(event, menu) {
    const current = closest(event, 'button');
    if (!current) return;
    const buttons = findAll('button', menu.panel).filter(isVisible);
    const direction = ARROWS[event.key];
    if (direction || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const next = direction ? neighbour(current, buttons, direction) : buttons.at(event.key === 'Home' ? 0 : -1);
      next?.focus();
    } else if (event.key === 'Tab' && current === buttons.at(event.shiftKey ? 0 : -1)) {
      if (event.shiftKey) event.preventDefault();
      focusOpener(menu);
      setOpen(menu, false);
    }
  }

  for (const menu of menus) {
    menu.buttons.forEach(button => button.addEventListener('click', () => {
      const willOpen = !isVisible(menu.panel);
      closeAll();
      setOpen(menu, willOpen);
      if (willOpen) find('button', menu.panel).focus();
    }));
    menu.panel.addEventListener('keydown', event => onKey(event, menu));
    // O foco foi para outro lugar (F6, por exemplo): o menu não fica aberto para trás.
    menu.panel.addEventListener('focusout', ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && !holds(menu, relatedTarget)) setOpen(menu, false);
    });
  }
  document.addEventListener('click', event => {
    const { target } = event;
    if (target instanceof Node && !menus.some(menu => holds(menu, target))) closeAll();
  });

  list.addEventListener('click', event => {
    const id = closest(event, '[data-open-app]')?.dataset.openApp;
    if (id) openApp(/** @type {AppId} */ (id));
  });
  find('#rebootBtn').addEventListener('click', () => {
    closeAll();
    reboot();
  });
  const renderThemes = mountThemePicker(find('#trayPopover [data-theme-picker]'), label => showToast(t('Tema alterado: {label}', { label })));
  onLanguageChange(() => {
    renderList();
    renderThemes();
  });

  return {
    closeAll,
    /* Esc: fecha o menu aberto e devolve o foco ao botão. */
    dismiss() {
      const open = menus.find(menu => !menu.panel.hidden);
      if (!open) return false;
      closeAll();
      focusOpener(open);
      return true;
    }
  };
}
