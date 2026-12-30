/* Acabamento da versão 4.2: assinatura das janelas, etiqueta da barra, teclado nos
   menus, enquadramento no celular, terminal e alto contraste. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, PHONE_LANDSCAPE, scenario, runScenarios, settled } = require('./helpers.cjs');

const REDUCED = { ...DESKTOP, reducedMotion: 'reduce' };
const task = id => `.task-item[data-task-id="${id}"]`;
const tip = page => page.$eval('.dock-tip', el => (getComputedStyle(el).opacity === '1' ? el.textContent : null));
const focused = page => page.evaluate(() => document.activeElement.id || document.activeElement.dataset.openApp || document.activeElement.className);
const menu = page => page.evaluate(() => ['#startBtn', '#clockBtn'].map(button => {
  const el = document.querySelector(button);
  return el.getAttribute('aria-expanded') === 'true' && !document.getElementById(el.getAttribute('aria-controls')).hidden;
}));
async function type(page, command) {
  await page.fill('.terminal-input', command);
  await page.press('.terminal-input', 'Enter');
}

/* ---- Assinatura ---- */

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE], ['celular deitado', PHONE_LANDSCAPE]]) {
  scenario(`assinatura (${name}): a janela em uso mostra o quarto de círculo na cor do aplicativo, fora do texto`, options, '#contato', async page => {
    await settled(page);
    const corner = await page.$eval('#win-contato', el => {
      const [shape, title, icon] = ['.window-corner', '.window-title', '.window-titlebar .app-icon'].map(selector => el.querySelector(selector));
      const [a, b] = [shape, title].map(node => node.getBoundingClientRect());
      const text = document.createRange();
      text.selectNodeContents(title);
      const line = text.getBoundingClientRect();
      // Onde o arco está na altura da linha do título.
      const reach = Math.max(...[line.top, line.bottom].map(y => Math.sqrt(Math.max(0, a.width ** 2 - Math.max(0, y - a.top) ** 2))));
      return { opacity: Number(getComputedStyle(shape).opacity), same: getComputedStyle(shape).backgroundColor === getComputedStyle(icon).backgroundColor, clear: a.left + reach <= b.left };
    });
    assert.deepEqual({ ...corner, opacity: corner.opacity > 0.2 }, { opacity: true, same: true, clear: true });
  });
}

scenario('assinatura: some na janela que perde o foco', DESKTOP, '#sobre', async page => {
  await page.click(task('contato'));
  await settled(page);
  const seen = id => page.$eval(`#win-${id} .window-corner`, el => Number(getComputedStyle(el).opacity));
  assert.equal(await seen('sobre'), 0);
  await page.keyboard.press('F6');
  await settled(page);
  assert.ok(await seen('sobre') > 0.2);
  assert.equal(await seen('contato'), 0);
});

/* ---- Barra ---- */

scenario('barra: a etiqueta mostra nome e situação com o mouse, nos dois idiomas', DESKTOP, '', async page => {
  await settled(page);
  assert.equal(await tip(page), null);
  await page.hover(task('projetos'));
  await settled(page);
  assert.equal(await tip(page), 'Projetos');
  const boxes = await page.evaluate(selector => ['.dock-tip', selector, '.taskbar'].map(item => document.querySelector(item).getBoundingClientRect().toJSON()), task('projetos'));
  assert.ok(Math.abs(boxes[0].left + boxes[0].width / 2 - boxes[1].left - boxes[1].width / 2) < 1.5, 'centralizada no ícone');
  assert.ok(boxes[0].bottom <= boxes[2].top, 'acima da barra');
  await page.mouse.move(700, 500);
  await settled(page);
  assert.equal(await tip(page), null);
  await page.click('.taskbar [data-lang="en"]');
  await page.click(task('contato'));
  await page.click('#win-contato [data-action="min"]');
  await page.mouse.move(700, 500);
  await page.hover(task('contato'));
  await settled(page);
  assert.equal(await tip(page), await page.getAttribute(task('contato'), 'aria-label'));
  assert.match(await tip(page), /minimized/);
});

scenario('barra: depois do clique, a etiqueta não volta até o mouse sair do ícone', DESKTOP, '', async page => {
  await page.hover(task('projetos'));
  await page.click(task('projetos'));
  await settled(page);
  const { x, y, width, height } = await page.locator(task('projetos')).boundingBox();
  await page.mouse.move(x + width / 2 + 3, y + height / 2);
  await settled(page);
  assert.equal(await tip(page), null);
  await page.hover(task('sobre'));
  await page.hover(task('projetos'));
  await settled(page);
  assert.equal(await tip(page), 'Projetos, em uso');
});

scenario('barra: a etiqueta acompanha o foco do teclado, e Esc a esconde sem fechar nada', DESKTOP, '#contato', async page => {
  await page.focus('.taskbar-search');
  await page.keyboard.press('Tab');
  await settled(page);
  assert.equal(await tip(page), 'Projetos');
  await page.keyboard.press('Tab');
  await settled(page);
  assert.equal(await tip(page), 'Mapa');
  await page.keyboard.press('Escape');
  await settled(page);
  assert.equal(await tip(page), null);
  assert.equal(await page.locator('#win-contato').isVisible(), true);
  assert.equal(await page.getAttribute('.dock-tip', 'aria-hidden'), 'true');
});

scenario('barra: a etiqueta some com o botão e nunca sai da tela', { viewport: { width: 768, height: 768 } }, '#lixeira', async page => {
  await settled(page);
  for (const id of ['mapa', 'lixeira']) {
    await page.hover(task(id));
    await settled(page);
    const { left, right } = await page.$eval('.dock-tip', el => el.getBoundingClientRect().toJSON());
    assert.ok(left >= 0 && right <= 768, id);
  }
  await page.click(task('lixeira'), { button: 'middle' });
  await page.locator(task('lixeira')).waitFor({ state: 'detached' });
  await settled(page);
  assert.equal(await tip(page), null);
});

scenario('barra: no toque, a etiqueta não aparece', { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true }, '', async page => {
  await page.tap(task('projetos'));
  await settled(page);
  assert.equal(await tip(page), null);
});

scenario('barra: minimizado, aberto e em uso têm indicadores diferentes', DESKTOP, '#contato', async page => {
  await page.click(task('projetos'));
  await page.click('#win-projetos [data-action="min"]');
  await page.click(task('sobre'));
  await settled(page);
  const width = id => page.$eval(task(id), el => parseFloat(getComputedStyle(el, '::after').width));
  assert.deepEqual([await width('projetos'), await width('contato'), await width('sobre')], [3, 6, 28]);
});

/* ---- Menus pelo teclado ---- */

scenario('menu DS: setas, Home e End andam pelos itens como aparecem na tela', DESKTOP, '', async page => {
  await page.focus('#startBtn');
  await page.keyboard.press('Enter');
  const visited = [await focused(page)];
  for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowUp']) {
    await page.keyboard.press(key);
    visited.push(await focused(page));
  }
  assert.deepEqual(visited, ['projetos', 'mapa', 'sobre', 'competencias', 'projetos', 'projetos']);
  await page.keyboard.press('End');
  assert.equal(await focused(page), 'rebootBtn');
  await page.keyboard.press('Home');
  assert.equal(await focused(page), 'projetos');
  // Descendo, chega ao rodapé: nenhum item fica sem saída.
  for (let i = 0; i < 9; i += 1) await page.keyboard.press('ArrowDown');
  assert.match(await focused(page), /btn/);
});

for (const [name, button, index] of [['menu DS', '#startBtn', 0], ['painel do relógio', '#clockBtn', 1]]) {
  scenario(`${name}: Tab na ponta fecha e segue pela barra; Shift+Tab volta ao botão`, DESKTOP, '', async page => {
    await page.focus(button);
    await page.keyboard.press('Enter');
    assert.equal((await menu(page))[index], true);
    await page.keyboard.press('Shift+Tab');
    assert.deepEqual([await menu(page), `#${await focused(page)}`], [[false, false], button]);
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.press('Tab');
    assert.deepEqual(await menu(page), [false, false]);
    assert.equal(await page.evaluate(selector => {
      const stops = [...document.querySelectorAll('.taskbar button, .taskbar a')].filter(el => el.checkVisibility());
      return stops.indexOf(document.activeElement) - stops.indexOf(document.querySelector(selector));
    }, button), 1, 'o foco vai ao controle seguinte da barra');
  });
}

scenario('menu DS: F6 leva o foco à janela e não deixa o menu aberto', DESKTOP, '#contato', async page => {
  await page.click('#startBtn');
  await page.keyboard.press('F6');
  assert.deepEqual(await menu(page), [false, false]);
  assert.equal(await focused(page), 'win-contato');
});

scenario('semântica: nenhum elemento genérico leva aria-label', DESKTOP, '', async page => {
  for (const hash of ['inicio', 'mapa', 'projetos', 'riseup', 'sobre', 'competencias', 'curriculo', 'terminal', 'contato', 'laboratorio', 'lixeira', 'sistema', 'lista']) {
    await page.evaluate(value => { location.hash = value; }, hash);
    await page.waitForFunction(id => document.querySelector('.os-window.is-focused')?.dataset.appId === id, { inicio: 'readme', lista: 'recrutador' }[hash] ?? hash);
  }
  assert.deepEqual(await page.$$eval(':is(div, span, p)[aria-label]:not([role])', els => els.map(el => el.className)), []);
});

/* ---- Celular ---- */

for (const lang of ['pt', 'en']) {
  scenario(`celular (${lang}): em pé e deitado, os botões da apresentação aparecem inteiros sem rolar`, PHONE, '', async page => {
    await page.tap(`.mobile-statusbar [data-lang="${lang}"]`);
    for (const [width, height] of [[390, 844], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await settled(page);
      const found = await page.evaluate(() => {
        const dock = document.querySelector('.mobile-dock').getBoundingClientRect();
        const boxes = [...document.querySelectorAll('.identity .btn, .dock-btn, .mobile-statusbar :is(a, button)')].filter(el => el.checkVisibility())
          .map(el => ({ name: el.textContent.trim(), first: el.matches('.identity .btn:nth-child(-n + 2)'), ...el.getBoundingClientRect().toJSON() }));
        return {
          cortados: boxes.filter(box => box.first && box.bottom > dock.top).map(box => box.name),
          pequenos: boxes.filter(box => box.height < 44 || box.width < 34).map(box => `${box.name} ${box.width}x${box.height}`),
          lateral: document.documentElement.scrollWidth > innerWidth || document.querySelector('.desktop').scrollWidth > document.querySelector('.desktop').clientWidth
        };
      });
      assert.deepEqual(found, { cortados: [], pequenos: [], lateral: false }, `${width}x${height}`);
    }
  });
}

/* ---- Terminal ---- */

for (const [lang, name, expected] of [['pt', 'atalhos', [/Ctrl K +Buscar em tudo/, /F6 +Alternar entre janelas/, /Setas +Mover/]], ['en', 'shortcuts', [/Ctrl K +Search everything/, /F6 +Switch between windows/, /Arrows +Move/]]]) {
  scenario(`terminal (${lang}): ${name} lista os mesmos atalhos de Temas e sistema`, DESKTOP, '#sistema', async page => {
    await page.click(`.taskbar [data-lang="${lang}"]`);
    const rows = await page.$$eval('#win-sistema .shortcuts li', items => items.map(item => [...item.children].map(el => el.textContent)));
    assert.equal(rows.length, 4);
    await page.click(task('terminal'));
    await page.fill('.terminal-input', name.slice(0, 3));
    await page.press('.terminal-input', 'Tab');
    assert.equal(await page.inputValue('.terminal-input'), name);
    await type(page, name);
    const text = await page.innerText('.terminal-output');
    for (const pattern of expected) assert.match(text, pattern);
    for (const row of rows) assert.ok(text.includes(row[1]), row[1]);
  });
}

scenario('terminal: o tema aparece pelo nome que a interface usa, e limpar esvazia a tela', DESKTOP, '#terminal', async page => {
  await type(page, 'tema paper-dark');
  assert.match(await page.innerText('.terminal-output'), /Tema alterado: Papel Escuro/);
  await type(page, 'limpar');
  assert.equal(await page.locator('.term-line').count(), 0);
});

/* ---- Preferências do sistema ---- */

scenario('movimento reduzido: etiqueta, assinatura e toque mudam sem animar', REDUCED, '#contato', async page => {
  await page.hover(task('projetos'));
  assert.equal(await tip(page), 'Projetos', 'aparece pronta');
  await page.hover('#win-contato [data-action="max"]');
  await page.mouse.down();
  await page.keyboard.press('F6');
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await page.mouse.up();
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
});

scenario('alto contraste: o modo, o tema e o aplicativo em uso continuam identificáveis', { ...DESKTOP, forcedColors: 'active' }, '#contato', async page => {
  await page.click('#clockBtn');
  const outline = selector => page.$eval(selector, el => getComputedStyle(el).outlineStyle);
  assert.equal(await outline('.mode-switch [aria-pressed="true"]'), 'solid');
  assert.equal(await outline('.mode-switch [aria-pressed="false"]'), 'none');
  assert.equal(await outline('#trayPopover [data-theme-btn][aria-pressed="true"]'), 'solid');
  const [mark, bar] = await page.evaluate(() => [getComputedStyle(document.querySelector('.task-item.is-active'), '::after'), getComputedStyle(document.querySelector('.taskbar'))].map(style => style.backgroundColor));
  assert.notEqual(mark, bar);
});

runScenarios('Acabamento');
