/* Recursos da versão 3: encaixe, atalhos, busca, estudos de caso, falhas e enquadramento. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, scenario, runScenarios, settled, pageUrl } = require('./helpers.cjs');

const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const hash = page => new URL(page.url()).hash;
const box = (page, id) => page.locator(`#win-${id}`).boundingBox();

async function drag(page, id, x, y) {
  const { x: left, y: top } = await box(page, id);
  await page.mouse.move(left + 200, top + 20);
  await page.mouse.down();
  await page.mouse.move(400, 300, { steps: 3 });
  await page.mouse.move(x, y, { steps: 5 });
}

scenario('encaixe: a prévia aparece na borda, encaixa ao soltar e volta ao tamanho ao sair', DESKTOP, '#contato', async page => {
  await settled(page);
  const original = await box(page, 'contato');
  await drag(page, 'contato', 2, 300);
  assert.equal(await page.locator('.snap-preview').isVisible(), true);
  await page.mouse.up();
  await settled(page);
  assert.equal(await page.locator('.snap-preview').isVisible(), false);
  const snapped = await box(page, 'contato');
  assert.ok(snapped.x < 10 && snapped.width > 600 && snapped.height > 650, JSON.stringify(snapped));
  await drag(page, 'contato', 700, 300);
  await page.mouse.up();
  const free = await box(page, 'contato');
  assert.deepEqual([free.width, free.height].map(Math.round), [original.width, original.height].map(Math.round));
});

scenario('encaixe: soltar no topo maximiza', DESKTOP, '#contato', async page => {
  await settled(page);
  await drag(page, 'contato', 600, 0);
  await page.mouse.up();
  assert.equal(await page.locator('#win-contato.is-maximized').count(), 1);
});

scenario('teclado: F6 percorre as janelas abertas', DESKTOP, '#sobre', async page => {
  await page.click('.task-item[data-task-id="contato"]');
  await page.click('.task-item[data-task-id="projetos"]');
  const seen = [];
  for (let i = 0; i < 3; i += 1) {
    await page.keyboard.press('F6');
    seen.push(await front(page));
    assert.ok(await page.evaluate(() => Boolean(document.activeElement.closest('.os-window.is-focused'))));
  }
  assert.deepEqual(seen, ['sobre', 'contato', 'projetos']);
});

scenario('barra: Mostrar área de trabalho esconde tudo e traz de volta', DESKTOP, '#sobre', async page => {
  await page.click('.task-item[data-task-id="contato"]');
  await page.click('#showDesktop');
  assert.equal(await front(page), null);
  assert.equal(await page.locator('.identity h1').isVisible(), true);
  for (const button of await page.locator('.identity .btn:visible').all()) await button.click({ trial: true });
  await page.click('#showDesktop');
  assert.equal(await front(page), 'contato');
  assert.equal(await page.locator('.os-window:not(.is-minimized)').count(), 2);
});

scenario('barra: clique do meio fecha a janela', DESKTOP, '#contato', async page => {
  await page.click('.task-item[data-task-id="contato"]', { button: 'middle' });
  await page.waitForFunction(() => !document.querySelector('#win-contato'));
});

for (const id of ['weather', 'retrosound']) {
  scenario(`estudo de caso: #projetos/${id} abre direto, com capa, demo e código`, DESKTOP, `#projetos/${id}`, async page => {
    const study = page.locator(`#win-projetos [data-identity="${id}"]`);
    assert.equal(await study.locator('img.project-cover').evaluate(async img => { await img.decode(); return img.naturalWidth; }), 960);
    assert.equal(await study.locator('.study-hero a[target="_blank"]').count(), 2);
    await page.click('#win-projetos [data-up]');
    assert.equal(await page.locator('.project-card').count(), 4);
    assert.equal(hash(page), '#projetos');
  });
}

scenario('estudo de caso: endereço com projeto inexistente mostra a pasta', DESKTOP, '#projetos/nao-existe', async page => {
  assert.equal(await page.locator('.project-card').count(), 4);
});

scenario('estudo de caso: no celular, Voltar vai do estudo à pasta e da pasta ao início', PHONE, '', async page => {
  await page.tap('.dock-btn[data-quick-open="projetos"]');
  await page.tap('button[data-project="weather"]');
  assert.equal(hash(page), '#projetos/weather');
  await page.goBack();
  assert.equal(await page.locator('.project-card').count(), 4);
  await page.goBack();
  assert.equal(await page.locator('.os-window:not(.is-leaving)').count(), 0);
});

scenario('estudo de caso: no celular, fechar sai de uma vez', PHONE, '', async page => {
  await page.tap('.dock-btn[data-quick-open="projetos"]');
  await page.tap('button[data-project="retrosound"]');
  await page.tap('#win-projetos [data-action="close"]');
  await page.waitForFunction(() => !document.querySelector('.os-window'));
  assert.equal(hash(page), '');
});

scenario('projetos: o filtro mostra só os que usam a tecnologia', DESKTOP, '#projetos', async page => {
  await page.selectOption('#win-projetos select', 'FastAPI');
  assert.deepEqual(await page.locator('.project-card').evaluateAll(cards => cards.map(card => card.dataset.identity)), ['riseup']);
  assert.equal(await page.locator('#win-projetos [data-count]').textContent(), '1 projeto');
});

scenario('competências: a prova leva ao projeto', DESKTOP, '#competencias', async page => {
  await page.click('#win-competencias .proof[data-project="retrosound"]');
  assert.equal(await front(page), 'projetos');
  assert.equal(hash(page), '#projetos/retrosound');
});

scenario('busca: setas escolhem, leitor de tela acompanha e Enter abre', DESKTOP, '', async page => {
  await page.click('.taskbar-search');
  const input = page.locator('#cmdInput');
  await page.keyboard.type('vinil');
  const selected = () => page.evaluate(() => {
    const id = document.querySelector('#cmdInput').getAttribute('aria-activedescendant');
    const option = document.getElementById(id);
    return option?.getAttribute('aria-selected') === 'true' ? option.innerText : null;
  });
  assert.match(await selected(), /RetroSound/);
  await page.keyboard.press('Enter');
  assert.equal(hash(page), '#projetos/retrosound');
  await page.keyboard.press('Control+k');
  assert.equal(await input.inputValue(), '');
  const first = await selected();
  await page.keyboard.press('ArrowDown');
  assert.notEqual(await selected(), first);
  await page.keyboard.type('zzzz');
  assert.match(await page.innerText('#cmdStatus'), /zzzz|nada|nenhum/i);
});

scenario('busca: no celular, abre pela barra fixa e cabe na tela', PHONE, '', async page => {
  await page.tap('.mobile-dock [data-open-search]');
  await page.fill('#cmdInput', 'python');
  const dialog = await page.locator('.cmd-dialog').boundingBox();
  assert.ok(dialog.x >= 0 && dialog.x + dialog.width <= 390);
  await page.locator('.cmd-item', { hasText: 'Padaria' }).first().tap();
  assert.equal(await front(page), 'riseup');
});

scenario('terminal: abrir e buscar usam os mesmos dados do site', DESKTOP, '#terminal', async page => {
  await page.keyboard.type('buscar mysql');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => /RiseUp/.test(document.querySelector('.terminal-output').innerText)); // o índice chega no primeiro uso
  await page.keyboard.type('abrir weather');
  await page.keyboard.press('Enter');
  assert.equal(hash(page), '#projetos/weather');
});

/* Troca a resposta de um arquivo do site e recarrega. */
const breakFile = async (page, file, response) => {
  await page.context().route(url => url.pathname.endsWith(file), route => route.fulfill(response));
  await page.goto('about:blank');
};

scenario('falha: um aplicativo com defeito avisa e não derruba os outros', { ...DESKTOP, provoked: /^Falha ao abrir sobre/ }, '', async page => {
  await breakFile(page, 'js/apps/sobre.js', {
    contentType: 'text/javascript',
    body: "export default { id: 'sobre', hash: 'sobre', icon: 'sobre', tone: 'terra', title: 'Sobre mim', shortTitle: 'Sobre', description: '', desktopIcon: 'Sobre mim', pinned: true, width: 500, height: 400, render() { throw new Error('teste'); } };"
  });
  await page.goto(pageUrl('#sobre'));
  assert.equal(await page.locator('#win-sobre .app-error').isVisible(), true);
  await page.click('.task-item[data-task-id="contato"]');
  assert.equal(await front(page), 'contato');
});

for (const [name, response] of [['com erro ao executar', { contentType: 'text/javascript', body: 'nada.existe();' }], ['que não é JavaScript', { contentType: 'text/plain', body: '' }]]) {
  scenario(`falha: com um módulo ${name}, o resumo com contato aparece`, { ...DESKTOP, provoked: /^Failed to load module script/ }, '', async page => {
    page.removeAllListeners('pageerror');
    await breakFile(page, 'js/shell/clock.js', response);
    await page.goto(pageUrl(''));
    await page.waitForFunction(() => document.querySelector('#staticProfile').checkVisibility());
    assert.match(await page.innerText('body'), /Davi Steil[\s\S]*davipsteil@gmail\.com/);
    assert.equal(await page.locator('.os-shell').isVisible(), false);
  });
}

/* O nome fica livre dos ícones e da barra em telas comuns de notebook. A marca ao fundo
   pode passar por trás: themes.test.cjs mede o contraste do texto sobre ela. */
scenario('enquadramento: apresentação legível em várias telas', DESKTOP, '', async page => {
  for (const [width, height] of [[1024, 768], [1280, 585], [1366, 625], [1440, 760], [1536, 730], [1920, 945], [2560, 1300], [1920, 700], [800, 600]]) {
    await page.setViewportSize({ width, height });
    const found = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const identity = rect('.identity');
      const icons = [...document.querySelectorAll('.desktop-icon')].map(icon => icon.getBoundingClientRect());
      return {
        icones: icons.some(icon => hit(identity, icon) || icon.bottom > rect('.taskbar').top || icon.right > innerWidth),
        fora: identity.top < 0 || identity.bottom > rect('.taskbar').top
      };
    });
    assert.deepEqual(found, { icones: false, fora: false }, `${width}x${height}`);
  }
});

scenario('movimento reduzido: abrir e minimizar são imediatos', { ...DESKTOP, reducedMotion: 'reduce' }, '#contato', async page => {
  const longest = await page.evaluate(() => Math.max(0, ...document.getAnimations().map(item => item.effect.getComputedTiming().duration)));
  assert.ok(longest <= 1, String(longest));
  await page.click('#win-contato [data-action="close"]');
  await page.waitForTimeout(60);
  assert.equal(await page.locator('#win-contato').count(), 0);
});

scenario('entrada: ícones e apresentação chegam em sequência e não ficam presos à animação', DESKTOP, '', async page => {
  // Pelo estilo, e não pelo que está em curso: a chegada inteira dura menos que o teste para olhar.
  const delays = await page.evaluate(() => ['.desktop-icon', '.identity-card > *, .home-proofs, .home-card'].map(selector => [...document.querySelectorAll(selector)]
    .map(el => getComputedStyle(el)).filter(style => style.animationName === 'arriveUp').map(style => parseFloat(style.animationDelay))));
  assert.deepEqual(delays.map(list => list.length), [6, 8]);
  for (const list of delays) {
    assert.deepEqual(list, [...list].sort((a, b) => a - b), 'na ordem de leitura');
    assert.ok(list.at(-1) <= 0.2, `a última peça sai em ${list.at(-1)} s`);
  }
  await settled(page);
  assert.deepEqual(await page.$$eval('.desktop-icon', els => els.filter(el => getComputedStyle(el).transform !== 'none').length), 0);
});

scenario('entrada: com movimento reduzido, tudo já está no lugar', { ...DESKTOP, reducedMotion: 'reduce' }, '#mapa', async page => {
  await page.waitForFunction(() => document.getAnimations().every(item => item.playState !== 'running'));
  assert.equal(await page.$$eval('body *', els => els.filter(el => getComputedStyle(el).transitionProperty !== 'none').length), 0);
});

scenario('enquadramento: os ícones ficam em uma coluna só, inteiros, até em tela baixa', DESKTOP, '', async page => {
  for (const [width, height] of [[1024, 768], [1366, 768], [1440, 900], [1366, 690], [1366, 650], [1366, 625], [1280, 585], [1280, 490]]) {
    await page.setViewportSize({ width, height });
    const columns = await page.$$eval('.desktop-icon', els => new Set(els.map(el => el.offsetLeft)).size);
    assert.equal(columns, 1, `${width}x${height}`);
    const air = await page.evaluate(() => document.querySelector('.identity h1').getBoundingClientRect().left - document.querySelector('.desktop-icon').getBoundingClientRect().right);
    assert.ok(air >= 24, `${width}x${height}: ${air}px até a apresentação`);
    const cut = await page.$$eval('.desktop-icon', els => els.filter(el => el.querySelector('.desktop-icon-label').getBoundingClientRect().bottom > el.getBoundingClientRect().bottom + 1).map(el => el.innerText));
    assert.deepEqual(cut, [], `${width}x${height}`);
  }
});

for (const [name, options, open] of [['computador', DESKTOP, ['#startBtn', '#clockBtn', '.taskbar-search']], ['celular', PHONE, ['.mobile-dock [data-open-search]']]]) {
  scenario(`movimento reduzido (${name}): janelas, menus, busca e tour surgem prontos, sem nenhuma animação`, { ...options, reducedMotion: 'reduce' }, '', async page => {
    /* No mesmo instante do clique, antes de qualquer quadro novo. */
    const after = selector => page.evaluate(target => {
      document.querySelector(target).click();
      return {
        animações: document.getAnimations().length,
        transparentes: [...document.querySelectorAll('.os-window, .start-menu, .tray-popover, .tour, .cmd-panel, [role="dialog"]')]
          // No tour, as janelas que não são a da parada recuam de propósito.
          .filter(el => el.checkVisibility() && !el.matches('.is-touring .os-window:not(.is-focused)') && getComputedStyle(el).opacity !== '1').map(el => el.id || el.className)
      };
    }, selector);
    const ready = { animações: 0, transparentes: [] };
    for (const selector of open) {
      assert.deepEqual(await after(selector), ready, selector);
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(await after('.desktop-icon[data-app-id="contato"]'), ready, 'contato');
    assert.deepEqual(await after('.identity [data-start-tour]'), ready, 'tour');
  });
}

runScenarios('Experiência');
