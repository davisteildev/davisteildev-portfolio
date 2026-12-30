/* Monta o DaviOS: liga aplicativos, janelas, endereços e interface. */
/** @import { App, AppId, AppModule, AppView, SearchEntry, System } from './types' */
import { renderAppError } from './apps/app-error.js';
import { apps } from './apps/index.js';
import { closest, find, findAll, isVisible } from './core/dom.js';
import { loadEnglish, onLanguageChange, startLanguage, t } from './core/i18n.js';
import {
  applyTheme, getTheme, isNewVisit, isWallpaperLive, loadLayout, saveLayout, setTheme, setWallpaperLive
} from './core/preferences.js';
import { createRouter } from './core/router.js';
import { connectResumeLinks } from './core/resume.js';
import { createWindowManager } from './core/window-manager.js';
import { findProject } from './data/projects.js';
import { startClock } from './shell/clock.js';
import { createDesktop } from './shell/desktop.js';
import { celebrate, copyEmail, showToast, switchLanguage } from './shell/feedback.js';
import { createHome } from './shell/home.js';
import { createLightbox } from './shell/lightbox.js';
import { createMenus } from './shell/menus.js';
import { createModeSwitch } from './shell/mode-switch.js';
import { createPalette } from './shell/palette.js';
import { mountQuickLinks } from './shell/quick-links.js';
import { playReboot } from './shell/reboot.js';
import { createTaskbar } from './shell/taskbar.js';
import { createTour } from './shell/tour.js';
import { connectWallpaper, paintWallpaper, shuffleWallpaper } from './shell/wallpaper.js';
import { connectWarmUp } from './shell/warm-up.js';

const appById = /** @param {AppId} id */ id => {
  const app = apps.find(item => item.id === id);
  if (!app) throw new Error(`Aplicativo desconhecido: ${id}`);
  return app;
};

applyTheme(getTheme()); // troca um valor salvo inválido e ajusta a cor do navegador
paintWallpaper(find('.wallpaper'));
connectWallpaper(find('#desktop'));
mountQuickLinks();
await startLanguage();
connectResumeLinks();
startClock();

const lightbox = createLightbox();

/* O que cada aplicativo pode pedir ao sistema. */
/** @type {System} */
const system = {
  openApp, closeApp, openProject, goUp, copyEmail, celebrate, startTour, resetLayout, search,
  setLanguage: switchLanguage,
  setTheme: id => setTheme(id),
  shuffleWallpaper: () => shuffleWallpaper(),
  isWallpaperLive, setWallpaperLive,
  reboot,
  countApps: () => apps.length,
  openLightbox: lightbox.open
};

/** Conteúdos que já chegaram. @type {Map<AppId, AppModule>} */
const contents = new Map();

/** @param {App} app */
function load(app) {
  if (contents.has(app.id)) return null;
  return app.load().then(
    ({ default: content }) => { contents.set(app.id, content); },
    error => console.error(`Falha ao abrir ${app.id}`, error)
  );
}

/* Um aplicativo que não chegou ou tem defeito mostra um aviso na própria janela, sem afetar os outros. */
/** @type {(app: App, body: HTMLElement, kept?: string) => AppView | null} */
function mount(app, body, kept) {
  try {
    const content = contents.get(app.id);
    if (content) return content.render(body, system, kept) || null;
  } catch (error) {
    console.error(`Falha ao abrir ${app.id}`, error);
  }
  renderAppError(body, system);
  return null;
}

/* O índice reúne todo o site nos dois idiomas. Só é baixado e montado no primeiro uso. */
/** @type {Promise<(text: string) => SearchEntry[]> | null} */
let index = null;

async function createIndex() {
  const [{ createSearch }, { buildSearchIndex }] = await Promise.all([
    import('./core/search.js'), import('./shell/search-index.js'),
    loadEnglish().catch(() => {}) // sem ele, a busca vale só em português
  ]);
  return createSearch(buildSearchIndex({ apps, openApp, openProject, startTour }));
}

/** @param {string} text */
async function search(text) {
  try {
    return (await (index ??= createIndex()))(text);
  } catch (error) {
    console.error('Falha ao abrir a busca', error);
    index = null;
    return null;
  }
}

// Telas estreitas e celulares deitados: um aplicativo por vez, em tela cheia.
// A mesma condição está em css/mobile.css.
const compactQuery = matchMedia('(max-width: 767px), (max-height: 480px)');

const windowManager = createWindowManager({
  layer: find('#windowLayer'),
  compactQuery,
  load,
  mount,
  isGuided: () => tour.isOpen(), // o cartão do tour fica fora da janela
  requestClose: closeApp,
  dockButton: id => taskbar.getButton(id),
  // Quem não tem ícone na área de trabalho nem lugar fixo na barra devolve o foco ao Menu DS.
  fallbackFocus: (id, reason) => [reason === 'close' ? desktop.getIcon(id) : undefined, taskbar.getButton(id), ...findAll('[aria-controls="startMenu"]')]
    .find(el => el && isVisible(el))
});

const router = createRouter(apps, route => {
  // No celular, Voltar sai do aplicativo aberto, e do tour.
  if (windowManager.isCompact()) tour.close({ moveFocus: false });
  if (windowManager.isCompact()) windowManager.closeExcept(route?.app.id);
  if (route) windowManager.open(route.app, { param: route.param });
});

createHome({ openApp, openProject });
const desktop = createDesktop({ apps, windowManager, openApp });
const taskbar = createTaskbar({ apps, windowManager, openApp, closeApp });
createModeSwitch({ windowManager, openApp, closeApp });
const menus = createMenus({ apps, openApp, reboot });
connectWarmUp(apps);
const palette = createPalette({ search, onOpen: menus.closeAll });

const tour = createTour({ visit: visitOnTour, leaveTo: leaveTour, onResize: windowManager.refresh, returnFocus: windowManager.focusCurrent });
/** Janela que só está aberta por causa do tour. @type {AppId | null} */
let tourWindow = null;

function startTour() {
  menus.closeAll();
  tourWindow = null;
  tour.start();
}

/** Uma parada: abre a janela dela e fecha a da parada anterior. @type {(step: { app: AppId, param?: string }, first: boolean) => void} */
function visitOnTour({ app: id, param = '' }, first) {
  const wasOpen = windowManager.getState().windows.some(win => win.id === id);
  const previous = tourWindow;
  const app = appById(id);
  windowManager.open(app, { moveFocus: false, param });
  tourWindow = wasOpen ? null : id;
  if (windowManager.isCompact()) windowManager.closeExcept(id);
  else if (previous && previous !== id) windowManager.close(previous);
  // O tour inteiro é uma entrada no histórico: no celular, Voltar sai dele de uma vez.
  router.record({ app, param }, { replace: !first });
}

/** Troca o tour por um aplicativo, no lugar da parada em que ele estava. @param {AppId} id */
function leaveTour(id) {
  tour.close({ moveFocus: false });
  visitOnTour({ app: id }, false);
  windowManager.focusCurrent();
}

/**
 * Sem param, uma janela já aberta volta na tela em que estava.
 * @type {(id: AppId, param?: string) => void}
 */
function openApp(id, param) {
  const app = appById(id);
  menus.closeAll();
  router.record({ app, param: windowManager.open(app, { param }) });
}

/** Abre o estudo de caso: no aplicativo próprio do projeto ou na pasta. @param {string} id */
function openProject(id) {
  const project = findProject(id);
  if (project?.app) openApp(project.app);
  else openApp('projetos', id);
}

/** Volta à tela principal de um aplicativo. @param {AppId} id */
function goUp(id) {
  if (router.canGoUpIn(id)) router.back();
  else openApp(id, '');
}

/** No celular, fechar equivale a Voltar; o roteador remove a janela em seguida. @param {AppId} id */
function closeApp(id) {
  if (windowManager.isCompact()) tour.close({ moveFocus: false });
  if (windowManager.isCompact() && router.canGoBackFrom(id)) {
    router.leave(id);
  } else {
    windowManager.close(id);
    router.forget(appById(id));
  }
}

function reboot() {
  menus.closeAll();
  playReboot(restart);
}

/* A área de trabalho limpa, com a apresentação à vista, como na primeira visita. */
function restart() {
  tour.close({ moveFocus: false });
  // No celular, o aplicativo aberto é uma entrada do histórico: sai por ele.
  const { focusedId } = windowManager.getState();
  if (windowManager.isCompact() && focusedId) {
    closeApp(focusedId);
  } else {
    windowManager.closeExcept(null);
    const linked = router.current();
    if (linked) router.forget(linked.app); // senão, o mesmo link não abriria de novo
  }
  windowManager.resetLayout();
  findAll('.identity .btn').find(isVisible)?.focus({ preventScroll: true }); // a ação principal à mostra
}

function resetLayout() {
  windowManager.resetLayout();
  showToast(t('Layout padrão restaurado'));
}

/** O layout salvo já foi lido. Antes disso, salvar apagaria o da última visita. */
let sessionRead = false;

/* Reabre as janelas da última visita. O layout salvo é do desktop: o celular
   não o usa nem o altera. */
/* Numa visita nova, as janelas voltam minimizadas na barra: a apresentação fica à vista. */
const newVisit = isNewVisit();
function restoreSession() {
  if (windowManager.isCompact()) return false;
  sessionRead = true;
  const layout = loadLayout(apps.map(app => app.id));
  if (!layout) return false;
  if (newVisit) layout.open.forEach(win => { win.minimized = true; });
  windowManager.restoreLayout(layout, appById);
  return true;
}

function keepSession() {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  const save = () => {
    clearTimeout(timer);
    timer = undefined;
    if (sessionRead && !windowManager.isCompact()) saveLayout(windowManager.getLayout());
  };
  windowManager.subscribe(() => { timer ??= setTimeout(save, 300); });
  addEventListener('pagehide', () => { if (timer) save(); });
}

/* A página abriu em tela estreita e só agora ficou larga: o que estava aberto
   continua na frente do que volta da última visita. */
compactQuery.addEventListener('change', () => {
  if (sessionRead || windowManager.isCompact()) return;
  const front = windowManager.getState().focusedId;
  restoreSession();
  if (front) windowManager.open(appById(front), { moveFocus: false });
});

onLanguageChange(() => {
  index = null;
  windowManager.remount();
});

findAll('[data-quick-open]').forEach(button => {
  button.addEventListener('click', () => openApp(/** @type {AppId} */ (button.dataset.quickOpen)));
});
findAll('.identity [data-start-tour]').forEach(button => button.addEventListener('click', startTour));
findAll('[data-quick-copy]').forEach(button => button.addEventListener('click', copyEmail));

document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    palette.toggle();
  } else if (event.key === 'F6' && !palette.isOpen() && windowManager.focusNext()) {
    event.preventDefault();
  } else if (event.key === 'Escape') {
    if (lightbox.close() || palette.close() || menus.dismiss() || tour.close()) return;
    // Fecha só a janela em que o foco está, e nunca durante a digitação.
    const win = closest(event, '.os-window');
    if (win && !closest(event, 'input, textarea, select')) closeApp(/** @type {AppId} */ (win.dataset.appId));
  }
});

const linked = router.current();
const restored = restoreSession();
// Recarregar mantém a ordem das janelas; um link direto abre à frente.
const [navigation] = /** @type {PerformanceNavigationTiming[]} */ (performance.getEntriesByType('navigation'));
const reloaded = navigation?.type === 'reload';
if (linked && !(restored && reloaded)) {
  windowManager.open(linked.app, { param: linked.param });
} else if (linked) {
  windowManager.showInside(linked.app.id, linked.param);
}
keepSession();
document.documentElement.dataset.ready = 'true';
