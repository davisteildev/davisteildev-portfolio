/* Fonte única do estado das janelas: abertas, ordem, foco, minimizada,
   maximizada e posição. A interface acompanha por subscribe(). */
/** @import { App, AppId, AppView, DesktopState, Layout, Rect, SnapZone } from '../types' */
import { fitRect, initialRect, insideRect, moveRect, resizeRect, snapRect, snapZone } from './geometry.js';
import { play } from './dom.js';
import { canFocus } from './focus.js';
import { createFrame } from './window-frame.js';

/**
 * @typedef {{
 *   app: App,
 *   frame: ReturnType<typeof createFrame>,
 *   opener: Element | null,
 *   view: AppView | null,
 *   param: string,
 *   loading: boolean,
 *   rect: Rect | null,
 *   beforeSnap: Rect | null,
 *   minimized: boolean,
 *   maximized: boolean
 * }} Win
 */

/**
 * - load(app): baixa o conteúdo do aplicativo, ou null se ele já chegou. Nunca falha
 * - mount(app, body): monta o que chegou, ou o aviso de que não chegou
 * - isGuided(): há um cartão ao lado das janelas (o tour): elas ficam inteiras na área que
 *   sobra, sem perder a posição escolhida, e nenhuma é modal
 * - requestClose(id): fechar pela interface passa por aqui, por causa do histórico
 * - fallbackFocus(id): elemento que recebe o foco quando a janela some
 * - dockButton(id): botão da barra para onde a janela vai ao minimizar
 * @param {{
 *   layer: HTMLElement,
 *   compactQuery: MediaQueryList,
 *   load(app: App): Promise<void> | null,
 *   mount(app: App, body: HTMLElement, kept?: string): AppView | null,
 *   isGuided(): boolean,
 *   requestClose(id: AppId): void,
 *   fallbackFocus(id: AppId, reason: 'minimize' | 'close'): HTMLElement | undefined,
 *   dockButton(id: AppId): HTMLElement | undefined
 * }} options
 */
export function createWindowManager({ layer, compactQuery, load, mount, isGuided, requestClose, fallbackFocus, dockButton }) {
  /** @type {Map<AppId, Win>} */
  const windows = new Map();
  /** Posição escolhida pela pessoa, mesmo com a janela fechada. @type {Map<AppId, Rect>} */
  const rects = new Map();
  /** @type {Set<(state: DesktopState) => void>} */
  const listeners = new Set();
  /** Da mais ao fundo para a mais à frente. @type {AppId[]} */
  let order = [];
  /** @type {AppId | null} */
  let focusedId = null;
  /** Janelas que "Mostrar área de trabalho" escondeu. @type {AppId[]} */
  let hiddenByDesktop = [];
  let openCount = 0;

  const preview = document.createElement('div');
  preview.className = 'snap-preview';
  preview.hidden = true;
  layer.append(preview);

  const isCompact = () => compactQuery.matches;
  const area = () => ({ width: layer.clientWidth, height: layer.clientHeight });
  const topVisible = () => order.filter(id => !windows.get(id)?.minimized).at(-1) ?? null;

  /** @returns {DesktopState} */
  function getState() {
    const focused = focusedId && windows.get(focusedId);
    return {
      compact: isCompact(),
      focusedId,
      // O que está atrás de uma janela que ocupa tudo não deve receber foco.
      desktopCovered: Boolean(focused) && (isCompact() || Boolean(focused && focused.maximized)),
      windows: [...windows].map(([id, { minimized }]) => ({ id, minimized }))
    };
  }

  function render() {
    const compact = isCompact();
    const fit = isGuided() ? insideRect : fitRect;
    windows.forEach((win, id) => {
      if (!compact) win.rect ??= rects.get(id) ?? initialRect(win.app, area(), openCount);
      win.frame.update({
        // O tamanho escolhido é guardado; só a exibição se ajusta a telas menores.
        rect: compact || !win.rect ? null : fit(win.rect, area()),
        focused: id === focusedId,
        minimized: win.minimized,
        maximized: win.maximized,
        compact,
        modal: compact && !isGuided(),
        zIndex: 10 + order.indexOf(id)
      });
    });
    listeners.forEach(listener => listener(getState()));
  }

  /* Só mede a barra quando uma janela vai minimizar ou voltar. */
  /** @param {Win} win */
  function aimAtDock(win) {
    const button = isCompact() ? undefined : dockButton(win.app.id);
    if (!button || !win.rect) {
      win.frame.aim(null);
      return;
    }
    const target = button.getBoundingClientRect();
    const origin = layer.getBoundingClientRect();
    const box = win.maximized ? { left: 0, top: 0, ...area() } : fitRect(win.rect, area());
    win.frame.aim({
      x: Math.round(target.left + target.width / 2 - origin.left - box.left - box.width / 2),
      y: Math.round(target.top + target.height / 2 - origin.top - box.top - box.height / 2),
      scale: Math.max(0.04, Number((target.width / box.width).toFixed(3)))
    });
  }

  /** Clarão no lugar do encaixe, que some sozinho. @param {Rect} rect */
  function flash(rect) {
    const ring = document.createElement('div');
    ring.className = 'snap-flash';
    Object.assign(ring.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    layer.append(ring);
    const shown = play(ring, [{ opacity: 0.9, transform: 'scale(0.97)' }, { opacity: 0, transform: 'scale(1.025)' }], { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    if (shown) shown.onfinish = shown.oncancel = () => ring.remove();
    else ring.remove();
  }

  /** @param {Win} win */
  function focusInside({ view, frame }) {
    frame.el.focus({ preventScroll: true });
    view?.focus?.({ compact: isCompact() });
  }

  /**
   * Monta o conteúdo: na hora, se já foi baixado, ou quando ele chegar. Até lá a janela
   * já pode ser movida, fechada e trocar de idioma, e guarda a tela interna pedida.
   * @param {Win} win
   */
  function fill(win) {
    const pending = load(win.app);
    if (!pending) {
      win.view = mount(win.app, win.frame.body);
      return;
    }
    win.loading = true;
    win.frame.setBusy(true);
    pending.then(() => {
      if (windows.get(win.app.id) !== win) return; // fechada enquanto carregava
      win.loading = false;
      win.frame.setBusy(false);
      win.view = mount(win.app, win.frame.body);
      const { param } = win;
      win.param = '';
      if (param) showInside(win.app.id, param);
      // O foco só entra no conteúdo se continua onde a abertura o deixou.
      if (document.activeElement === win.frame.el) focusInside(win);
    });
  }

  /**
   * param escolhe a tela interna; sem ele, uma janela já aberta fica onde está.
   * Devolve a tela interna que ficou à mostra.
   * @param {App} app
   * @param {{ moveFocus?: boolean, param?: string }} [options]
   */
  function open(app, { moveFocus = true, param } = {}) {
    let win = windows.get(app.id);
    if (!win) {
      const frame = createFrame(app, {
        activate: () => { if (focusedId !== app.id) activate(app.id); },
        minimize: () => minimize(app.id),
        toggleMaximize: () => toggleMaximize(app.id),
        close: () => requestClose(app.id),
        beginGesture: () => beginGesture(app.id)
      });
      win = {
        app,
        frame,
        opener: document.activeElement,
        view: null,
        param: '',
        loading: false,
        rect: null,
        beforeSnap: null,
        minimized: false,
        maximized: Boolean(app.startMaximized)
      };
      windows.set(app.id, win);
      layer.append(frame.el);
      fill(win);
    }
    if (param !== undefined) showInside(app.id, param);
    activate(app.id);
    openCount += 1;
    if (moveFocus) focusInside(win);
    return win.param;
  }

  /** Muda a tela interna de uma janela aberta, sem trazê-la para a frente. @type {(id: AppId, param: string) => void} */
  function showInside(id, param) {
    const win = windows.get(id);
    if (!win || !(win.loading || win.view?.show)) return;
    win.view?.show?.(param);
    win.param = param;
  }

  /** @param {AppId} id */
  function activate(id) {
    const win = windows.get(id);
    if (!win) return;
    if (win.minimized) aimAtDock(win);
    win.minimized = false;
    hiddenByDesktop = [];
    order = [...order.filter(other => other !== id), id];
    focusedId = id;
    render();
  }

  /** @param {AppId} id */
  function minimize(id) {
    const win = windows.get(id);
    if (!win) return;
    const hadFocus = win.frame.el.contains(document.activeElement);
    aimAtDock(win);
    win.minimized = true;
    if (focusedId === id) focusedId = topVisible();
    render();
    if (hadFocus) fallbackFocus(id, 'minimize')?.focus();
  }

  /* Minimiza tudo; de novo, traz de volta o que foi minimizado aqui. */
  function toggleDesktop() {
    const visible = order.filter(id => !windows.get(id)?.minimized);
    const targets = visible.length ? visible : hiddenByDesktop;
    targets.forEach(id => {
      const win = windows.get(id);
      if (!win) return;
      aimAtDock(win);
      win.minimized = visible.length > 0;
    });
    hiddenByDesktop = visible;
    focusedId = topVisible();
    render();
  }

  /** Leva o foco do teclado à janela da frente, se houver uma. */
  function focusCurrent() {
    const win = focusedId && windows.get(focusedId);
    if (win) focusInside(win);
  }

  /** Leva o foco à janela visível mais ao fundo; repetir percorre todas. */
  function focusNext() {
    const next = order.map(id => windows.get(id)).find(win => win && !win.minimized && win.app.id !== focusedId)
      ?? (focusedId ? windows.get(focusedId) : undefined);
    if (!next) return false;
    activate(next.app.id);
    focusInside(next);
    return true;
  }

  /** @param {AppId} id */
  function toggleMaximize(id) {
    const win = windows.get(id);
    if (!win || isCompact()) return;
    win.maximized = !win.maximized;
    activate(id);
  }

  /** Remove a janela e devolve o foco a quem a abriu, à próxima janela ou ao ícone. @param {AppId} id */
  function close(id) {
    const win = windows.get(id);
    if (!win) return;
    const hadFocus = win.frame.el.contains(document.activeElement);
    windows.delete(id);
    preview.hidden = true; // a janela pode fechar no meio de um arraste
    order = order.filter(other => other !== id);
    if (focusedId === id) focusedId = topVisible();
    win.frame.remove();
    render();
    if (hadFocus) {
      const next = focusedId ? windows.get(focusedId)?.frame.el : null;
      [win.opener, next, fallbackFocus(id, 'close')].find(canFocus)?.focus({ preventScroll: true });
    }
  }

  /** @param {AppId | null | undefined} keepId */
  function closeExcept(keepId) {
    [...order].reverse().filter(id => id !== keepId).forEach(close);
  }

  /** @returns {Layout} */
  const getLayout = () => ({
    rects: Object.fromEntries(rects),
    open: order.map(id => ({ id, minimized: Boolean(windows.get(id)?.minimized), maximized: Boolean(windows.get(id)?.maximized) }))
  });

  /** @type {(layout: Layout, findApp: (id: AppId) => App) => void} */
  function restoreLayout(layout, findApp) {
    for (const [id, rect] of /** @type {[AppId, Rect][]} */ (Object.entries(layout.rects))) rects.set(id, rect);
    for (const { id, minimized, maximized } of layout.open) {
      open(findApp(id), { moveFocus: false });
      const win = windows.get(id);
      if (win) Object.assign(win, { rect: rects.get(id) ?? win.rect, minimized: Boolean(minimized), maximized: Boolean(maximized) });
    }
    focusedId = topVisible();
    render();
  }

  /** Monta de novo o conteúdo de cada janela, na mesma posição, ordem, tela interna e rolagem. */
  function remount() {
    const scroller = /** @param {Win} win */ ({ frame }) => frame.body.querySelector('.window-body, [data-scroller]') ?? frame.body;
    windows.forEach(win => {
      const hadFocus = win.frame.body.contains(document.activeElement);
      const { scrollTop } = scroller(win);
      win.frame.renew();
      if (win.loading) return; // chega já no idioma novo
      win.view = mount(win.app, win.frame.body, win.view?.keep?.());
      win.view?.show?.(win.param);
      scroller(win).scrollTo({ top: scrollTop, behavior: 'instant' });
      if (hadFocus) focusInside(win);
    });
    render();
  }

  function resetLayout() {
    rects.clear();
    windows.forEach(win => {
      win.rect = null;
      win.beforeSnap = null;
      win.maximized = false;
    });
    render();
  }

  /** @param {AppId} id */
  function beginGesture(id) {
    const win = windows.get(id);
    if (!win?.rect || isCompact() || win.maximized) return null;
    const { left: offsetX, top: offsetY } = layer.getBoundingClientRect();
    const original = fitRect(win.rect, area());
    const free = win.beforeSnap ? { ...original, width: win.beforeSnap.width, height: win.beforeSnap.height } : original;
    /** @type {SnapZone | null} */
    let zone = null;
    let moved = false;

    /** @param {Rect} rect */
    const apply = rect => {
      if (windows.get(id) !== win) return;
      win.rect = rect;
      rects.set(id, rect);
      render();
    };
    /** @param {SnapZone | null} next */
    const suggest = next => {
      zone = windows.get(id) === win ? next : null;
      preview.hidden = !zone;
      if (!zone) return;
      const rect = snapRect(zone, area());
      preview.style.left = `${rect.left}px`;
      preview.style.top = `${rect.top}px`;
      preview.style.width = `${rect.width}px`;
      preview.style.height = `${rect.height}px`;
    };

    return {
      /** @type {(dx: number, dy: number, pointer?: { x: number, y: number }) => void} */
      move(dx, dy, pointer) {
        moved = true;
        if (!pointer) {
          win.beforeSnap = null;
          apply(moveRect(original, dx, dy, area()));
          return;
        }
        // Sair do encaixe devolve o tamanho anterior, sob o ponteiro.
        const grabX = pointer.x - dx - offsetX;
        const left = grabX - free.width * ((grabX - original.left) / original.width);
        apply(moveRect({ ...free, left }, dx, dy, area()));
        suggest(snapZone(pointer.x - offsetX, pointer.y - offsetY, area()));
      },
      /** @type {(direction: string, dx: number, dy: number) => void} */
      resize(direction, dx, dy) {
        win.beforeSnap = null;
        apply(resizeRect(original, direction, dx, dy, area()));
      },
      end() {
        const target = zone;
        suggest(null);
        if (!moved) return;
        win.beforeSnap = null;
        if (!target || windows.get(id) !== win) return;
        const dropped = win.rect ?? free;
        const snapped = target === 'max' ? { left: 0, top: 0, ...area() } : snapRect(target, area());
        if (target === 'max') {
          apply(free);
          toggleMaximize(id);
        } else {
          apply(snapped);
          win.beforeSnap = free;
        }
        win.frame.glide(dropped, snapped);
        flash(snapped);
      },
      cancel: () => suggest(null)
    };
  }

  window.addEventListener('resize', render);
  compactQuery.addEventListener('change', render);

  return {
    open, showInside, close, closeExcept, minimize, toggleDesktop, focusNext, focusCurrent, isCompact, getState, getLayout, restoreLayout, resetLayout, remount,
    refresh: render,
    /** @param {(state: DesktopState) => void} listener */
    subscribe(listener) {
      listeners.add(listener);
      listener(getState());
    }
  };
}
