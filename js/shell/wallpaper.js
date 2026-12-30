/* Papel de parede: um painel de azulejos com quartos de círculo, na tradição dos
   painéis modulares de Brasília. Dentro da marca DS, os mesmos azulejos trocam
   de cor. As cores vêm do tema, em css/desktop.css.
   O painel nasce quieto. Quem liga "Papel de parede interativo", em Temas e
   sistema, vê os azulejos girarem em onda no clique e se levantarem sob o
   cursor. Com movimento reduzido, ele fica parado de qualquer jeito. */
import { closest, finePointer, play, reducedMotion } from '../core/dom.js';
import { isWallpaperLive } from '../core/preferences.js';
import { DS_PATHS } from '../data/icons.js';

const TILE = 80;
const COLUMNS = 20;
const ROWS = 12;
/* Onde a marca aparece: só esses azulejos precisam de uma segunda cópia. */
const MARK = { left: 16, right: 19, top: 0, bottom: 1 };
/* No canto de cima, à direita da apresentação: nenhum texto passa por cima dela. */
const MARK_AT = { x: 1296, y: 32, scale: 0.42 };
const WAVE_RADIUS = 6.5; // em azulejos
const WAVE_STEP = 48; // ms por azulejo de distância

/**
 * Um azulejo e a sua cópia dentro da marca, quando há. turn: quanto já girou, em graus.
 * @typedef {{ els: SVGElement[], column: number, row: number, turn: number, moving: Animation | null }} Tile
 */

/** @type {Tile[]} */
let tiles = [];

/* Gerador com semente: o painel é irregular, mas igual em toda visita. */
function createRandom(/** @type {number} */ seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/* Quarto de círculo com o centro em um dos cantos do azulejo. Girar 90° leva
   de um para o outro: depois da onda, o painel continua encaixado. */
/** @type {((x: number, y: number) => string)[]} */
const QUARTERS = [
  (x, y) => `M${x} ${y}h${TILE}a${TILE} ${TILE} 0 0 1-${TILE} ${TILE}z`,
  (x, y) => `M${x + TILE} ${y}v${TILE}a${TILE} ${TILE} 0 0 1-${TILE}-${TILE}z`,
  (x, y) => `M${x + TILE} ${y + TILE}h-${TILE}a${TILE} ${TILE} 0 0 1 ${TILE}-${TILE}z`,
  (x, y) => `M${x} ${y + TILE}v-${TILE}a${TILE} ${TILE} 0 0 1 ${TILE} ${TILE}z`
];

function drawTiles() {
  const random = createRandom(2026);
  let panel = '';
  let mark = '';
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const shape = QUARTERS[Math.floor(random() * QUARTERS.length)](column * TILE, row * TILE);
      const pick = random();
      const tile = `<path class="tile tile-${pick < 0.62 ? 1 : pick < 0.88 ? 2 : 3}" data-tile="${row * COLUMNS + column}" d="${shape}"/>`;
      panel += tile;
      if (column >= MARK.left && column <= MARK.right && row >= MARK.top && row <= MARK.bottom) mark += tile;
    }
  }
  return { panel, mark };
}

/** @param {HTMLElement} container */
export function paintWallpaper(container) {
  const { panel, mark } = drawTiles();
  const size = `width="${TILE * COLUMNS}" height="${TILE * ROWS}"`;
  container.innerHTML = `
    <svg viewBox="0 0 ${TILE * COLUMNS} ${TILE * ROWS}" preserveAspectRatio="xMaxYMin slice">
      <g class="tiles">${panel}</g>
      <mask id="ds-mask" maskUnits="userSpaceOnUse" x="0" y="0" ${size}>
        <g transform="translate(${MARK_AT.x} ${MARK_AT.y}) scale(${MARK_AT.scale})" fill="none" stroke="#fff" stroke-width="60">
          <path d="${DS_PATHS.d}"/><path d="${DS_PATHS.s}"/>
        </g>
      </mask>
      <g class="tiles tiles--mark" mask="url(#ds-mask)"><rect class="tile-base" ${size}/>${mark}</g>
      <circle class="tile-dot" cx="${MARK_AT.x + 590 * MARK_AT.scale}" cy="${MARK_AT.y + 268 * MARK_AT.scale}" r="${32 * MARK_AT.scale}"/>
    </svg>
  `;
  tiles = Array.from({ length: COLUMNS * ROWS }, (_, index) => ({
    els: [], column: index % COLUMNS, row: Math.floor(index / COLUMNS), turn: 0, moving: null
  }));
  for (const el of container.querySelectorAll('[data-tile]')) {
    if (el instanceof SVGElement) tiles[Number(el.dataset.tile)].els.push(el);
  }
}

/* Do ponto na tela ao azulejo, em número de azulejos. É a conta de
   preserveAspectRatio="xMaxYMin slice": não mede a página a cada movimento. */
/** @type {(x: number, y: number) => { column: number, row: number }} */
function tileAt(x, y) {
  const scale = Math.max(innerWidth / (TILE * COLUMNS), innerHeight / (TILE * ROWS));
  return { column: COLUMNS - (innerWidth - x) / scale / TILE, row: y / scale / TILE };
}

const middle = () => ({ x: innerWidth / 2, y: innerHeight / 2 });

/**
 * Gira um azulejo. A posição final vale desde já; a animação só mostra o caminho.
 * @type {(tile: Tile, turn: number, delay: number, dip: number) => void}
 */
function spin(tile, turn, delay, dip) {
  const from = `${tile.turn}deg`;
  tile.turn += turn;
  const to = `${tile.turn}deg`;
  for (const el of tile.els) {
    el.style.rotate = to;
    tile.moving = play(el, [{ rotate: from, scale: 1 }, { scale: dip, offset: 0.4 }, { rotate: to, scale: 1 }], {
      duration: 620, delay, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)', fill: 'backwards'
    });
  }
}

/** Azulejos ao alcance, com a distância. Quem ainda gira termina antes. @type {(origin: { x: number, y: number }, radius: number) => { tile: Tile, distance: number }[]} */
function around({ x, y }, radius) {
  const { column, row } = tileAt(x, y);
  return tiles
    .map(tile => ({ tile, distance: Math.hypot(tile.column + 0.5 - column, tile.row + 0.5 - row) }))
    .filter(({ tile, distance }) => distance <= radius && tile.moving?.playState !== 'running');
}

/** Onda circular a partir de um ponto da tela: cada azulejo dá um quarto de volta. */
export function rippleWallpaper(origin = middle()) {
  if (reducedMotion()) return;
  for (const { tile, distance } of around(origin, WAVE_RADIUS)) {
    spin(tile, 90, distance * WAVE_STEP, 0.62 + 0.3 * (distance / WAVE_RADIUS));
  }
}

let shuffles = 0;

/** Embaralha o painel inteiro. Com movimento reduzido, troca de uma vez. */
export function shuffleWallpaper(origin = middle()) {
  shuffles += 1;
  const random = createRandom(2026 + shuffles);
  for (const { tile, distance } of around(origin, Infinity)) {
    spin(tile, 90 * (1 + Math.floor(random() * 3)), distance * WAVE_STEP, 0.6);
  }
}

/** Com o interruptor ligado, o painel responde ao clique e ao cursor na área livre. Ele nunca recebe eventos. @param {HTMLElement} desktop */
export function connectWallpaper(desktop) {
  // Ícones, janelas e textos ficam em outros elementos: só o vão entre eles conta.
  desktop.addEventListener('click', event => {
    if (!isWallpaperLive() || event.target !== desktop || !getSelection()?.isCollapsed) return;
    rippleWallpaper({ x: event.clientX, y: event.clientY });
  });

  /** @type {Tile[]} */
  let near = [];
  let frame = 0;
  let last = -1;
  /** @param {{ x: number, y: number } | null} point */
  function highlight(point) {
    const { column, row } = point ? tileAt(point.x, point.y) : { column: -9, row: -9 };
    const index = Math.floor(row) * COLUMNS + Math.floor(column);
    if (index === last) return;
    last = index;
    const next = point ? tiles.filter(tile => Math.abs(tile.column - Math.floor(column)) + Math.abs(tile.row - Math.floor(row)) <= 1) : [];
    for (const tile of near) if (!next.includes(tile)) tile.els.forEach(el => el.classList.remove('is-near', 'is-under'));
    for (const tile of next) {
      const under = tile.column === Math.floor(column) && tile.row === Math.floor(row);
      tile.els.forEach(el => {
        el.classList.add('is-near');
        el.classList.toggle('is-under', under);
      });
    }
    near = next;
  }
  /** @param {{ x: number, y: number } | null} point */
  function follow(point) {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => highlight(point));
  }
  desktop.addEventListener('pointermove', event => {
    if (!isWallpaperLive()) {
      if (near.length) follow(null);
      return;
    }
    if (event.pointerType !== 'mouse' || !finePointer() || reducedMotion()) return;
    follow(closest(event, '.os-window, .home-proofs, .home-card') ? null : { x: event.clientX, y: event.clientY });
  }, { passive: true });
  desktop.addEventListener('pointerleave', () => follow(null));
}
