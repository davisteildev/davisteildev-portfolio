/* Contraste medido na página pronta, usado por themes.test.cjs e personas.test.cjs. */
/* Contraste do texto visível contra o pior fundo possível atrás dele,
   somando camadas translúcidas e considerando cada cor dos degradês. */
const lowContrast = page => page.evaluate(() => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const parse = color => {
    if (!cache.has(color)) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      cache.set(color, [r, g, b, a / 255]);
    }
    return cache.get(color);
  };
  const over = ([r, g, b, a], base) => [r, g, b].map((v, i) => v * a + base[i] * (1 - a));
  const luminance = rgb => rgb.map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const COLOR = /(?:rgba?|color)\([^()]*\)/g;
  // Mais de 200 azulejos, poucas cores.
  const tileColors = [...new Set([...document.querySelectorAll('.tiles:not(.tiles--mark) path')].map(tile => getComputedStyle(tile).fill))].map(parse);
  // A assinatura fica por cima deles, translúcida: o texto também pode cair sobre ela.
  const marks = [...new Set([...document.querySelectorAll('.tiles--mark path, .tile-dot')].filter(tile => tile.checkVisibility()).map(tile => {
    let alpha = 1;
    for (let node = tile; node; node = node.parentElement) alpha *= Number(getComputedStyle(node).opacity);
    return `${getComputedStyle(tile).fill}|${alpha}`;
  }))].map(item => item.split('|')).map(([fill, alpha]) => [...parse(fill).slice(0, 3), Number(alpha)]);
  const wall = [...tileColors.map(tile => tile.slice(0, 3)), ...marks.flatMap(mark => tileColors.map(tile => over(mark, tile.slice(0, 3))))];
  function backgrounds(el) {
    const chain = [];
    for (let node = el; node; node = node.parentElement) chain.unshift(getComputedStyle(node));
    const body = chain[1];
    let bases = [[255, 255, 255]];
    // O papel de parede fica atrás de tudo: vale o azulejo menos favorável.
    for (const style of chain) {
      const solid = parse(style.backgroundColor);
      bases = bases.map(base => over(solid, base));
      if (style === body) bases.push(...wall);
      const stops = style.backgroundImage.includes('gradient') ? style.backgroundImage.match(COLOR) ?? [] : [];
      if (stops.length) bases = bases.flatMap(base => stops.map(stop => over(parse(stop), base))).slice(0, 256);
    }
    return bases;
  }
  const failures = [];
  // Atrás de uma janela, a apresentação recua de propósito, e no tour, também os ícones e as
  // outras janelas. Fora dessas horas, são medidos por inteiro.
  const RECEDED = '.has-windows .identity, .is-touring .desktop-icons, .is-touring .os-window:not(.is-focused)';
  const check = (el, color, text, behind = backgrounds(el)) => {
    let opacity = 1;
    for (let node = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
    const [r, g, b, a] = parse(color);
    const worst = Math.min(...behind.map(base => ratio(over([r, g, b, a * opacity], base), base)));
    if (worst < 4.5) failures.push(`${worst.toFixed(2)} ${el.getAttribute('class') || el.tagName}: ${text.trim().slice(0, 30)}`);
  };
  for (const el of document.querySelectorAll('body *')) {
    // O número das paradas do mapa e o > das tecnologias são decorativos para leitores de tela, mas são vistos.
    const seen = el.matches('.map-index i, .stop, .tech-marker');
    if (el.closest(RECEDED)) continue;
    if (!el.checkVisibility() || (!seen && el.closest('[aria-hidden="true"], svg, :disabled'))) continue;
    const text = [...el.childNodes].filter(node => node.nodeType === 3).map(node => node.data).join('');
    if (text.trim()) check(el, getComputedStyle(el).color, text);
    if (el.placeholder) check(el, getComputedStyle(el, '::placeholder').color, el.placeholder);
  }
  // Diagramas: a letra contra a caixa em que está ou, fora dela, contra o fundo da capa.
  for (const el of document.querySelectorAll('.scheme text')) {
    if (!el.checkVisibility() || el.closest(RECEDED)) continue;
    const box = el.closest('.scheme-node')?.querySelector('rect');
    const base = backgrounds(el.closest('.project-cover'));
    check(el, getComputedStyle(el).fill, el.textContent, box ? base.map(color => over(parse(getComputedStyle(box).fill), color)) : base);
  }
  return [...new Set(failures)];
});

module.exports = { lowContrast };
