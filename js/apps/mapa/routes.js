/* Desenho das linhas do mapa, só com retas e quartos de círculo, como a marca
   DS e os azulejos. Cálculo puro, sem acesso à página. */
/** @typedef {{ x: number, y: number }} Point */

const SAME_ROW = 12;

/**
 * Linha principal: uma linha da grade para a direita, a seguinte para a
 * esquerda, com a volta por fora. Em coluna única, uma reta.
 * @type {(stops: Point[], edges: { left: number, right: number }, radius: number) => string}
 */
export function mainRoute(stops, { left, right }, radius) {
  /** @type {Point[][]} */
  const rows = [];
  for (const stop of stops) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0].y - stop.y) < SAME_ROW) row.push(stop);
    else rows.push([stop]);
  }
  const [start] = stops;
  const last = rows[rows.length - 1];
  if (rows.every(row => row.length === 1)) return `M${start.x} ${start.y}V${last[0].y}`;

  let path = `M${start.x} ${start.y}`;
  let direction = 1;
  for (const next of rows.slice(1)) {
    const edge = direction > 0 ? right : left;
    const sweep = direction > 0 ? 1 : 0;
    path += `H${edge - direction * radius}a${radius} ${radius} 0 0 ${sweep} ${direction * radius} ${radius}`
      + `V${next[0].y - radius}a${radius} ${radius} 0 0 ${sweep} ${-direction * radius} ${radius}`;
    direction *= -1;
  }
  const ends = last.map(stop => stop.x);
  return `${path}H${direction > 0 ? Math.max(...ends) : Math.min(...ends)}`;
}

/**
 * Ramal de um projeto até uma área: desce, atravessa na altura lane e desce.
 * @type {(from: Point, to: Point, lane: number, radius: number) => string}
 */
export function branchRoute(from, to, lane, radius) {
  const distance = to.x - from.x;
  const r = Math.min(radius, Math.floor(Math.abs(distance) / 2));
  if (r < 1) return `M${from.x} ${from.y}V${to.y}`;
  const side = Math.sign(distance);
  const [out, down] = side > 0 ? [0, 1] : [1, 0];
  return `M${from.x} ${from.y}V${lane - r}a${r} ${r} 0 0 ${out} ${side * r} ${r}`
    + `H${to.x - side * r}a${r} ${r} 0 0 ${down} ${side * r} ${r}V${to.y}`;
}
