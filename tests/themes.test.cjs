/* Temas: escolha, persistência e contraste mínimo de 4,5:1 em todo texto. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, scenario, runScenarios, settled } = require('./helpers.cjs');

const THEMES = ['obsidian', 'claro', 'crt', 'midnight', 'paper-dark'];
const HASHES = ['inicio', 'mapa', 'projetos', 'riseup', 'projetos/testbot', 'projetos/weather', 'projetos/retrosound', 'sobre', 'competencias', 'curriculo', 'terminal', 'contato', 'laboratorio', 'lixeira', 'sistema', 'lista'];
const currentTheme = page => page.getAttribute('html', 'data-theme');
/* A troca animada muda o tema no quadro seguinte ao do clique. */
const themeBecomes = (page, theme) => page.waitForFunction(id => document.documentElement.dataset.theme === id, theme);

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
    // O número das paradas do mapa é decorativo para leitores de tela, mas é lido na tela.
    const seen = el.matches('.map-index i, .stop');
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

for (const theme of THEMES) {
  scenario(`contraste no tema ${theme}: aplicativos, menus e busca`, DESKTOP, '', async page => {
    await page.evaluate(id => localStorage.setItem('davios-theme', id), theme);
    await page.reload();
    assert.equal(await currentTheme(page), theme);
    const found = {};
    const inspect = async name => {
      await settled(page);
      const failures = await lowContrast(page);
      if (failures.length) found[name] = failures;
    };
    await inspect('abertura');
    for (const hash of HASHES) {
      await page.evaluate(value => { location.hash = value; }, hash);
      await inspect(hash);
    }
    await page.click('.os-window.is-focused [data-action="min"]');
    await inspect('minimizada');
    // Cada área acesa troca as cores do mapa.
    await page.evaluate(() => { location.hash = 'mapa'; });
    for (const id of ['frontend', 'qualidade', 'impacto']) {
      await page.click(`#win-mapa [data-domain-pick="${id}"]`);
      await inspect(`área ${id}`);
    }
    await page.evaluate(() => { location.hash = 'leitura'; });
    await page.click('#win-recrutador [data-tech="Python"]');
    await inspect('tecnologia escolhida');
    await page.keyboard.press('Control+k');
    await page.keyboard.type('tour');
    await page.keyboard.press('Enter');
    for (let step = 1; step <= 4; step += 1) {
      await inspect(`tour ${step}`);
      await page.click('#tour [data-tour="next"]');
    }
    await page.click('#startBtn');
    await inspect('menu iniciar');
    await page.click('#clockBtn');
    await inspect('painel do relógio');
    await page.keyboard.press('Control+k');
    await inspect('busca');
    assert.deepEqual(found, {});
  });

  scenario(`contraste no tema ${theme}: celular, tour, busca e página do RiseUp`, PHONE, '', async page => {
    await page.evaluate(id => localStorage.setItem('davios-theme', id), theme);
    await page.reload();
    const found = {};
    const inspect = async name => {
      await settled(page);
      const failures = await lowContrast(page);
      if (failures.length) found[name] = failures;
    };
    await inspect('início');
    for (const hash of HASHES) {
      await page.evaluate(value => { location.hash = value; }, hash);
      await inspect(hash);
    }
    await page.goto(new URL('riseup.html', page.url()).href);
    await inspect('página do RiseUp');
    await page.goto(new URL('.', page.url()).href);
    await page.tap('.identity [data-start-tour]');
    for (let step = 1; step <= 4; step += 1) {
      await inspect(`tour ${step}`);
      await page.tap('#tour [data-tour="next"]');
    }
    await page.goBack();
    await page.waitForFunction(() => !document.querySelector('.os-window:not(.is-leaving)'));
    await page.tap('.mobile-dock [data-open-search]');
    await inspect('busca');
    assert.deepEqual(found, {});
  });
}

// --ink sobre --window-bg, invertidos, são as cores dos avisos e da etiqueta da barra.
scenario('temas: bordas de janelas e controles se destacam da superfície', DESKTOP, '', async page => {
  const weak = await page.evaluate(themes => {
    const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    return themes.flatMap(theme => {
      document.documentElement.dataset.theme = theme;
      const style = getComputedStyle(document.documentElement);
      const token = name => luminance(style.getPropertyValue(name).trim());
      const ratio = (a, b) => (Math.max(token(a), token(b)) + 0.05) / (Math.min(token(a), token(b)) + 0.05);
      return [['--window-border', 1.5], ['--window-border-active', 3], ['--ink', 4.5]]
        .map(([name, least]) => [name, ratio(name, '--window-bg'), least])
        .filter(([, value, least]) => !(value >= least))
        .map(([name, value]) => `${theme} ${name} ${value.toFixed(2)}`);
    });
  }, THEMES);
  assert.deepEqual(weak, []);
});

/* Todos os controles com o mouse em cima ao mesmo tempo, pelo protocolo do navegador. */
for (const theme of THEMES) {
  scenario(`contraste no tema ${theme}: controles sob o mouse`, { ...DESKTOP, reducedMotion: 'reduce' }, '', async page => {
    await page.evaluate(id => localStorage.setItem('davios-theme', id), theme);
    await page.reload();
    const protocol = await page.context().newCDPSession(page);
    await protocol.send('DOM.enable');
    await protocol.send('CSS.enable');
    const found = {};
    const inspect = async name => {
      await settled(page);
      const { root } = await protocol.send('DOM.getDocument', { depth: 0 });
      const { nodeIds } = await protocol.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'a, button, select, .cmd-item' });
      await Promise.all(nodeIds.map(nodeId => protocol.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] })));
      assert.equal(await page.$eval('#startBtn', el => getComputedStyle(el).backgroundColor), 'rgb(45, 98, 236)', 'o estado foi mesmo forçado');
      const failures = await lowContrast(page);
      if (failures.length) found[name] = failures;
    };
    await inspect('abertura');
    for (const hash of HASHES) {
      await page.evaluate(value => { location.hash = value; }, hash);
      await inspect(hash);
    }
    await page.click('#startBtn');
    await inspect('menu iniciar');
    await page.click('#clockBtn');
    await inspect('painel do relógio');
    await page.keyboard.press('Control+k');
    await inspect('busca');
    assert.deepEqual(found, {});
  });
}

for (const theme of THEMES) {
  scenario(`contraste no tema ${theme}: tela de inicialização`, DESKTOP, '', async page => {
    await page.evaluate(id => localStorage.setItem('davios-theme', id), theme);
    await page.reload();
    // Sem os dois últimos temporizadores, a tela fica aberta para ser medida.
    await page.evaluate(() => {
      const { setTimeout: later } = window;
      window.setTimeout = (run, ms, ...rest) => (ms >= 1300 ? 0 : later(run, ms, ...rest));
    });
    await page.click('#startBtn');
    await page.click('#rebootBtn');
    await page.waitForFunction(() => document.querySelectorAll('.boot-steps li').length === 4);
    await page.evaluate(() => document.querySelector('.boot-steps li:last-child').classList.add('is-done'));
    await settled(page);
    assert.deepEqual(await lowContrast(page), []);
  });
}

scenario('tema: a escolha vale nas duas páginas e após recarregar', DESKTOP, '', async page => {
  await page.click('#clockBtn');
  await page.click('#trayPopover [data-theme-btn="claro"]');
  await themeBecomes(page, 'claro');
  assert.equal(await page.getAttribute('#trayPopover [data-theme-btn="claro"]', 'aria-pressed'), 'true');
  await page.reload();
  assert.equal(await currentTheme(page), 'claro');
  await page.goto(new URL('riseup.html', page.url()).href);
  assert.equal(await currentTheme(page), 'claro');
  assert.equal(await page.getAttribute('meta[name="theme-color"]', 'content'), '#e3ebf7');
});

for (const [colorScheme, theme] of [['light', 'claro'], ['dark', 'obsidian']]) {
  scenario(`tema: sem escolha salva, segue o sistema (${colorScheme})`, { ...DESKTOP, colorScheme }, '', async page => {
    assert.equal(await currentTheme(page), theme);
    assert.equal(await page.evaluate(() => localStorage.getItem('davios-theme')), null);
  });
}

scenario('tema: valor salvo inválido volta ao padrão', DESKTOP, '', async page => {
  await page.evaluate(() => localStorage.setItem('davios-theme', 'nao-existe'));
  await page.reload();
  assert.equal(await currentTheme(page), 'obsidian');
});

scenario('tema: no celular, dá para trocar a partir da tela inicial', PHONE, '', async page => {
  await page.tap('.desktop-icon[data-app-id="sistema"]');
  await page.tap('#win-sistema [data-theme-btn="claro"]');
  await themeBecomes(page, 'claro');
  assert.equal(await page.locator('[data-reset-layout]').isVisible(), false);
});

scenario('tema: terminal e Temas e sistema trocam o tema em sincronia', DESKTOP, '#sistema', async page => {
  await page.click('#win-sistema [data-theme-btn="crt"]');
  await themeBecomes(page, 'crt');
  await page.click('.desktop-icon[data-app-id="terminal"]');
  await page.keyboard.type('tema claro');
  await page.keyboard.press('Enter');
  await themeBecomes(page, 'claro');
  assert.equal(await page.getAttribute('#win-sistema [data-theme-btn="claro"]', 'aria-pressed'), 'true');
});

runScenarios('Temas');
