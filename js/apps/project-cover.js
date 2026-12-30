/* Capa de um projeto: a captura da demo ou, sem captura autorizada, o diagrama
   da arquitetura em SVG. As cores vêm do tema, por classe (css/apps.css). */
/** @import { Diagram, DiagramNode, DiagramView, Project } from '../types' */
import { esc } from '../core/html.js';
import { t, tName } from '../core/i18n.js';

/* Medidas de cada desenho. A letra menor do completo (11) fica com 10 px ou mais
   nos tamanhos em que css/apps.css o mostra; abaixo disso, entra o reduzido. */
const FULL = { width: 360, height: 225, boxW: 96, boxH: 52, title: 22, detail: 39, head: 6, round: 6 };
const MINI = { width: 128, height: 80, boxW: 56, boxH: 24, title: 15.5, detail: 0, head: 4, round: 3 };
/** @typedef {typeof FULL} Size */

/** Uma ponta de seta em (x, y), apontando para (dx, dy). @type {(x: number, y: number, dx: number, dy: number, size: number) => string} */
const arrowHead = (x, y, dx, dy, size) => {
  const [backX, backY] = [x - dx * size, y - dy * size];
  const half = size * 0.6;
  return `M${x} ${y}L${backX + dy * half} ${backY + dx * half}L${backX - dy * half} ${backY - dx * half}Z`;
};

/**
 * Liga duas caixas só com retas e cantos arredondados. Para a direita, sai pelo
 * lado; para trás e para baixo, sai por baixo, sem correr sobre as outras setas.
 * @type {(from: DiagramNode, to: DiagramNode, size: Size) => { line: string, head: string }}
 */
function connect(from, to, { boxW, boxH, head, round }) {
  const [ax, ay, bx, by] = [from.x + boxW / 2, from.y + boxH / 2, to.x + boxW / 2, to.y + boxH / 2];
  const [dx, dy] = [Math.sign(bx - ax), Math.sign(by - ay)];
  if (dy === 0) {
    const end = bx - dx * boxW / 2;
    return { line: `M${ax + dx * boxW / 2} ${ay}H${end - dx * head}`, head: arrowHead(end, by, dx, 0, head) };
  }
  if (dx === 0) {
    const end = by - dy * boxH / 2;
    return { line: `M${ax} ${ay + dy * boxH / 2}V${end - dy * head}`, head: arrowHead(bx, end, 0, dy, head) };
  }
  if (dx > 0) {
    const [start, end] = [ax + boxW / 2, bx - boxW / 2];
    const middle = (start + end) / 2 - head / 2;
    return {
      line: `M${start} ${ay}H${middle - round}Q${middle} ${ay} ${middle} ${ay + dy * round}V${by - dy * round}Q${middle} ${by} ${middle + round} ${by}H${end - head}`,
      head: arrowHead(end, by, 1, 0, head)
    };
  }
  const [start, end] = [ay + dy * boxH / 2, by - dy * boxH / 2];
  const middle = (start + end) / 2 - dy * head / 2;
  return {
    line: `M${ax} ${start}V${middle - dy * round}Q${ax} ${middle} ${ax - round} ${middle}H${bx + round}Q${bx} ${middle} ${bx} ${middle + dy * round}V${end - dy * head}`,
    head: arrowHead(bx, end, 0, dy, head)
  };
}

/** @type {(view: DiagramView, size: Size, name: string, legend?: string) => string} */
function draw({ nodes, edges }, size, name, legend = '') {
  const byId = new Map(nodes.map(node => [node.id, node]));
  const arrows = edges.map(([from, to, dashed]) => {
    const [a, b] = [byId.get(from), byId.get(to)];
    if (!a || !b) throw new Error(`Seta sem caixa no diagrama: ${from} → ${to}`);
    const { line, head } = connect(a, b, size);
    return `<path class="scheme-line${dashed ? ' is-dashed' : ''}" d="${line}"/><path class="scheme-head" d="${head}"/>`;
  });
  const boxes = nodes.map(({ x, y, title, detail, kind }) => `
    <g class="scheme-node${kind ? ` is-${kind}` : ''}">
      <rect x="${x}" y="${y}" width="${size.boxW}" height="${size.boxH}" rx="${size.round}"/>
      <text class="scheme-title" x="${x + size.boxW / 2}" y="${y + size.title}">${esc(tName(title))}</text>
      ${detail && size.detail ? `<text class="scheme-detail" x="${x + size.boxW / 2}" y="${y + size.detail}">${esc(tName(detail))}</text>` : ''}
    </g>`);
  const key = legend && nodes.some(node => node.kind === 'destaque')
    ? `<g class="scheme-node is-destaque"><rect x="12" y="192" width="12" height="12" rx="3"/></g><text class="scheme-key" x="30" y="202">${esc(t(legend))}</text>`
    : '';
  return `<svg class="scheme scheme--${name}" viewBox="0 0 ${size.width} ${size.height}" aria-hidden="true">${arrows.join('')}${boxes.join('')}${key}</svg>`;
}

/** Até quatro etapas em ordem, sem desenho próprio: vão e voltam em duas linhas. @param {string[]} steps @returns {Diagram} */
function fromSteps(steps) {
  /** @type {(columns: number[], rows: number[]) => DiagramView} */
  const place = (columns, rows) => ({
    nodes: steps.slice(0, 4).map((title, index) => ({ id: String(index), title, x: columns[index === 1 || index === 2 ? 1 : 0], y: rows[index < 2 ? 0 : 1] })),
    edges: steps.slice(1, 4).map((_, index) => [String(index), String(index + 1)])
  });
  return { label: steps.map(tName).join(' → '), legend: '', full: place([62, 202], [40, 132]), mini: place([3, 69], [10, 46]) };
}

/**
 * Dentro de um botão que já diz o nome do projeto, a capa é decorativa.
 * @param {Pick<Project, 'id' | 'shortTitle' | 'cover' | 'diagram' | 'scheme'>} project
 * @param {{ decorative?: boolean }} [options]
 */
export function renderCover({ cover, id, shortTitle, diagram, scheme = [shortTitle] }, { decorative = false } = {}) {
  if (cover) {
    return `<img class="project-cover" src="${esc(cover.src)}" width="${cover.width}" height="${cover.height}" alt="${esc(t(cover.alt))}" loading="lazy" decoding="async">`;
  }
  const { label, legend, full, mini } = diagram ?? fromSteps(scheme);
  const role = decorative ? 'aria-hidden="true"' : `role="img" aria-label="${esc(diagram ? t(label) : label)}"`;
  return `<span class="project-cover project-cover--scheme" data-project-cover="${esc(id)}" ${role}>${draw(full, FULL, 'full', legend)}${draw(mini, MINI, 'mini')}</span>`;
}
