/* Tema, papel de parede e layout salvos neste navegador. O armazenamento pode estar bloqueado
   ou conter dados antigos: na dúvida, vale o padrão. */
/** @import { AppId, Layout } from '../types' */
import { themes } from '../data/themes.js';
import { find, findAll, reducedMotion } from './dom.js';

const THEME_KEY = 'davios-theme'; // também lida por theme-boot.js
const WALLPAPER_KEY = 'davios-wallpaper';
const LAYOUT_KEY = 'davios-layout';

/** @type {(key: string, value: string) => void} */
export function write(key, value) {
  try { localStorage.setItem(key, value); } catch { /* segue sem salvar */ }
}

/* ---- Tema ---- */

export const getTheme = () => document.documentElement.dataset.theme ?? themes[0].id;

/** @param {string} id */
export function applyTheme(id) {
  const theme = themes.some(item => item.id === id) ? id : themes[0].id;
  document.documentElement.dataset.theme = theme;
  const background = getComputedStyle(document.documentElement).getPropertyValue('--desktop-bg').trim();
  find('meta[name="theme-color"]').setAttribute('content', background);
  findAll('[data-theme-btn]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.themeBtn === theme));
  });
}

/**
 * Troca o tema e guarda a escolha. O novo se abre em círculo a partir de origin
 * (o ponto do clique; sem ele, o centro da tela). Onde o navegador não tem
 * startViewTransition, ou com movimento reduzido, a troca é imediata.
 * @param {string} id
 * @param {{ x: number, y: number }} [origin]
 */
export function setTheme(id, origin = { x: innerWidth / 2, y: innerHeight / 2 }) {
  const theme = themes.some(item => item.id === id) ? id : themes[0].id;
  write(THEME_KEY, theme);
  if (theme === getTheme() || reducedMotion() || typeof document.startViewTransition !== 'function') {
    applyTheme(theme);
    return;
  }
  const { x, y } = origin;
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
  document.startViewTransition(() => applyTheme(theme)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 560, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  }, () => { /* a transição foi pulada (outra troca em seguida, aba oculta): o tema já mudou */ });
}

/* ---- Papel de parede interativo: desligado, até alguém pedir ---- */

function readLiveWallpaper() {
  try { return localStorage.getItem(WALLPAPER_KEY) === 'on'; } catch { return false; }
}
let liveWallpaper = readLiveWallpaper();

export const isWallpaperLive = () => liveWallpaper;

/** @param {boolean} on */
export function setWallpaperLive(on) {
  liveWallpaper = on;
  write(WALLPAPER_KEY, on ? 'on' : 'off');
}

/* ---- Layout das janelas ---- */

const isRect = /** @param {any} rect */ rect => ['left', 'top', 'width', 'height'].every(name => Number.isFinite(rect?.[name]));

/**
 * @param {AppId[]} knownIds
 * @returns {Layout | null}
 */
export function loadLayout(knownIds) {
  try {
    const { rects, open } = JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? 'null');
    return {
      rects: Object.fromEntries(Object.entries(rects).filter(([id, rect]) => knownIds.some(known => known === id) && isRect(rect))),
      open: open.filter((/** @type {{ id: AppId }} */ { id }, /** @type {number} */ index) => knownIds.includes(id)
        && open.findIndex((/** @type {{ id: AppId }} */ item) => item.id === id) === index)
    };
  } catch {
    return null;
  }
}

/* Marca a aba: recarregar ou voltar é a mesma visita; outra aba, uma visita nova. */
export function isNewVisit() {
  try {
    const seen = sessionStorage.getItem(LAYOUT_KEY);
    sessionStorage.setItem(LAYOUT_KEY, 'visto');
    return !seen;
  } catch {
    return true;
  }
}

/** @param {Layout} layout */
export const saveLayout = layout => write(LAYOUT_KEY, JSON.stringify(layout));
