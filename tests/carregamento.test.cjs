/* Carregamento sob demanda: a tela limpa só baixa o que usa, e cada aplicativo, o inglês e
   a busca chegam quando alguém os pede, mesmo com rede lenta ou falha no meio. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { ROOT, DESKTOP, PHONE, scenario, runScenarios, settled, pageUrl } = require('./helpers.cjs');

// Estes cenários observam a própria espera.
const HURRIED = { ...DESKTOP, hurried: true };
const icon = id => `.desktop-icon[data-app-id="${id}"]`;
const loadedModules = page => page.evaluate(() => performance.getEntriesByType('resource')
  .map(({ name }) => new URL(name).pathname.slice(1)).filter(name => name.endsWith('.js')).sort());
const contentReady = (page, id) => page.waitForSelector(`#win-${id} .window-body:not([aria-busy])`);

/* Segura um arquivo até alguém o soltar: a rede lenta sem depender de tempo. */
async function hold(page, file) {
  let free;
  const released = new Promise(resolve => { free = resolve; });
  await page.context().route(url => url.pathname.endsWith(file), async route => {
    await released;
    await route.continue().catch(() => {}); // a página pode já ter saído
  });
  return free;
}
const cut = (page, file) => page.context().route(url => url.pathname.endsWith(file), route => route.abort());

for (const [label, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
  scenario(`carregamento: a tela limpa não baixa aplicativo, inglês nem busca (${label})`, options, '', async page => {
    await page.waitForLoadState('networkidle');
    const loaded = await loadedModules(page);
    const { apps } = await import(pathToFileURL(path.join(ROOT, 'js/apps/index.js')).href);
    const files = apps.map(app => `js/apps/${String(app.load).match(/import\('\.\/(.+?)'\)/)[1]}`);
    assert.equal(new Set(files).size, 13);
    for (const file of files) assert.ok(fs.existsSync(path.join(ROOT, file)), file);
    const onDemand = [...files, 'js/apps/riseup-content.js', 'js/apps/brief.js', 'js/apps/mapa/routes.js', 'js/apps/terminal/commands.js',
      'js/data/riseup.js', 'js/data/experiments.js', 'js/data/domains.js', 'js/data/lab.js', 'js/data/en.js', 'js/core/search.js', 'js/shell/search-index.js'];
    assert.deepEqual(loaded.filter(file => onDemand.includes(file)), []);
    // Eram 62. Um import novo no caminho da abertura precisa ser de propósito.
    assert.ok(loaded.length <= 40, `${loaded.length} arquivos JavaScript na abertura`);
  });
}

scenario('carregamento: os 13 aplicativos montam o conteúdo quando são abertos', HURRIED, '', async page => {
  const hashes = await page.evaluate(async () => (await import(new URL('js/apps/index.js', location.href).href)).apps.map(({ id, hash }) => [id, hash]));
  assert.equal(hashes.length, 13);
  for (const [id, hash] of hashes) {
    await page.evaluate(value => { location.hash = value; }, hash);
    await contentReady(page, id);
    assert.ok((await page.innerText(`#win-${id} .window-body >> nth=0`)).trim(), id);
  }
  assert.equal(await page.locator('.app-error').count(), 0);
});

scenario('carregamento: a janela abre na hora e avisa que está carregando', HURRIED, '', async page => {
  const release = await hold(page, 'js/apps/terminal/index.js');
  await page.click(icon('terminal'));
  assert.equal(await page.getAttribute('#win-terminal .window-body', 'aria-busy'), 'true');
  assert.equal(await page.innerText('#win-terminal .window-title'), 'Terminal — davi@os:~');
  release();
  await contentReady(page, 'terminal');
  assert.equal(await page.evaluate(() => document.activeElement.matches('.terminal-input')), true, 'dá para digitar assim que chega');
});

scenario('carregamento: quem mudou o foco enquanto esperava não o perde', HURRIED, '', async page => {
  const release = await hold(page, 'js/apps/terminal/index.js');
  await page.click(icon('terminal'));
  await page.focus('#win-terminal [data-action="close"]');
  release();
  await contentReady(page, 'terminal');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'close');
});

scenario('carregamento: fechar antes de chegar descarta a montagem, e abrir de novo funciona', HURRIED, '', async page => {
  const release = await hold(page, 'js/apps/sobre.js');
  await page.click(icon('sobre'));
  await page.click('#win-sobre [data-action="close"]');
  await page.click(icon('sobre'));
  release();
  await contentReady(page, 'sobre');
  await settled(page);
  assert.equal(await page.locator('#win-sobre .window-body > *').count(), 1, 'montado uma vez só');
  assert.equal(await page.locator('.os-window').count(), 1);
  await page.click('#win-sobre [data-action="close"]');
  await page.waitForFunction(() => !document.querySelector('.os-window'));
});

scenario('carregamento: fechada antes de chegar, a janela não volta', HURRIED, '', async page => {
  const release = await hold(page, 'js/apps/sobre.js');
  await page.click(icon('sobre'));
  await page.click('#win-sobre [data-action="close"]');
  const arrived = page.waitForResponse(response => response.url().endsWith('js/apps/sobre.js'));
  release();
  await arrived;
  await settled(page);
  assert.equal(await page.locator('.os-window').count(), 0);
});

scenario('carregamento: trocar o idioma no meio monta uma vez, no idioma novo', HURRIED, '', async page => {
  const release = await hold(page, 'js/apps/contato.js');
  await page.click(icon('contato'));
  await page.click('.taskbar [data-lang="en"]');
  await page.waitForFunction(() => document.documentElement.lang === 'en');
  assert.equal(await page.innerText('#win-contato .window-title'), 'Contact');
  assert.equal(await page.getAttribute('#win-contato .window-body', 'aria-busy'), 'true');
  release();
  await contentReady(page, 'contato');
  assert.match(await page.innerText('#win-contato .window-body'), /Copy e-mail/);
  assert.equal(await page.locator('#win-contato .window-body > *').count(), 1);
});

scenario('carregamento: a tela interna pedida no meio é a que aparece', HURRIED, '', async page => {
  const release = await hold(page, 'js/apps/projetos.js');
  await page.click('[data-home-project="testbot"] .home-card-open');
  assert.equal(new URL(page.url()).hash, '#projetos/testbot');
  await page.evaluate(() => { location.hash = '#projetos/weather'; });
  release();
  await contentReady(page, 'projetos');
  assert.match(await page.innerText('#win-projetos h3 >> nth=0'), /Weather/);
});

scenario('carregamento: o arquivo não chega, a janela avisa e o resto segue', { ...HURRIED, provoked: /^Falha ao abrir sobre|ERR_FAILED/ }, '', async page => {
  await cut(page, 'js/apps/sobre.js');
  await page.click(icon('sobre'));
  await page.waitForSelector('#win-sobre .app-error');
  assert.equal(await page.getAttribute('#win-sobre .window-body', 'aria-busy'), null);
  await page.click('.task-item[data-task-id="contato"]');
  await contentReady(page, 'contato');
  assert.equal(await page.locator('#win-contato .app-error').count(), 0);
});

scenario('carregamento: passar o mouse já pede o módulo, sem abrir nada', HURRIED, '', async page => {
  const asked = page.waitForRequest(request => request.url().endsWith('js/apps/mapa/index.js'));
  await page.hover(icon('mapa'));
  await asked;
  assert.equal(await page.locator('.os-window').count(), 0);
});

scenario('inglês: voltar ao português antes de o dicionário chegar mantém o português', HURRIED, '', async page => {
  const release = await hold(page, 'js/data/en.js');
  await page.click('.taskbar [data-lang="en"]');
  await page.click('.taskbar [data-lang="pt"]');
  const arrived = page.waitForResponse(response => response.url().endsWith('js/data/en.js'));
  release();
  await arrived;
  await settled(page);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'pt-BR');
  assert.equal(await page.evaluate(() => localStorage.getItem('davios-lang')), null);
});

scenario('inglês: se o dicionário não chega, o site avisa e continua em português', { ...HURRIED, provoked: /ERR_FAILED/ }, '', async page => {
  await cut(page, 'js/data/en.js');
  await page.click('.taskbar [data-lang="en"]');
  await page.waitForFunction(() => /inglês não carregou/.test(document.body.innerText));
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'pt-BR');
  assert.equal(await page.getAttribute('.taskbar [data-lang="pt"]', 'aria-pressed'), 'true');
});

scenario('inglês: visita que já escolheu inglês abre em português se o dicionário falhar', { ...HURRIED, provoked: /ERR_FAILED/ }, '', async page => {
  await page.evaluate(() => localStorage.setItem('davios-lang', 'en'));
  await cut(page, 'js/data/en.js');
  await page.goto(pageUrl('riseup.html'));
  await page.goto(pageUrl(''));
  await page.waitForFunction(() => document.documentElement.dataset.ready);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'pt-BR');
  assert.equal(await page.locator('.os-shell').isVisible(), true);
});

scenario('busca: digitar antes de o índice chegar mostra o resultado do que está escrito', HURRIED, '', async page => {
  const release = await hold(page, 'js/shell/search-index.js');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('python');
  assert.equal(await page.getAttribute('#cmdList', 'aria-busy'), 'true');
  release();
  await page.waitForSelector('#cmdList:not([aria-busy]) .cmd-item');
  assert.match(await page.innerText('#cmdList'), /RiseUp/);
  assert.equal(await page.inputValue('#cmdInput'), 'python');
});

scenario('busca: se o índice não chega, avisa em vez de dizer que nada foi encontrado', { ...HURRIED, provoked: /ERR_FAILED|^Falha ao abrir a busca/ }, '', async page => {
  await cut(page, 'js/shell/search-index.js');
  await page.keyboard.press('Control+k');
  await page.waitForFunction(() => /busca não carregou/.test(document.querySelector('#cmdStatus').textContent));
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#cmdBackdrop'), false);
});

test('carregamento: os metadados de cada aplicativo ficam só na lista', async () => {
  const { apps } = await import(pathToFileURL(path.join(ROOT, 'js/apps/index.js')).href);
  for (const app of apps) {
    const { default: content } = await app.load();
    assert.deepEqual(Object.keys(content), ['render'], app.id);
    assert.equal(typeof app.render, 'undefined', app.id);
  }
});

/* Os atalhos da barra (js/shell/quick-links.js) e a hora chegam por JavaScript, depois da
   primeira pintura. O lugar deles já está guardado no CSS: nada anda quando chegam. */
for (const [url, lang] of [['', 'pt'], ['', 'en'], ['riseup.html', 'pt'], ['riseup.html', 'en']]) {
  scenario(`barra (${url || 'inicial'}, ${lang}): o lugar dos atalhos está guardado antes de eles chegarem`, HURRIED, url, async page => {
    await page.evaluate(value => localStorage.setItem('davios-lang', value), lang);
    // Em inglês, a página só aparece traduzida, e o que está antes dos atalhos muda de largura sem ninguém ver.
    const parts = ['.quick-links', '.tray-clock', ...(lang === 'pt' ? ['.taskbar-right'] : [])];
    const left = () => page.evaluate(names => names.map(name =>
      Math.round(document.querySelector(`.taskbar ${name}`).getBoundingClientRect().left)), parts);
    for (const width of [768, 1024, 1366]) { // uma de cada faixa do CSS
      await page.setViewportSize({ width, height: 768 });
      const release = await hold(page, url ? 'js/riseup-page.js' : 'js/main.js');
      await page.reload({ waitUntil: 'commit' });
      await page.waitForSelector('.taskbar .tray-clock', { state: 'attached' });
      // Antes do CSS não há barra nem pintura: medir aí daria a margem padrão do navegador.
      await page.waitForFunction(() => [...document.querySelectorAll('link[rel="stylesheet"]')].every(link => link.sheet));
      await page.evaluate(() => Promise.all(['600 14px Archivo', '12px "IBM Plex Mono"'].map(font => document.fonts.load(font))));
      assert.equal(await page.locator('.taskbar .bar-link').count(), 0, 'os atalhos ainda não chegaram');
      const before = await left();
      release();
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
      const after = await left();
      assert.ok(before.every((value, i) => Math.abs(value - after[i]) <= 1), `${width}px: ${before} -> ${after}`);
      // Guardar demais deixaria um vão entre o currículo e o relógio.
      const gap = await page.$eval('.taskbar .quick-links', el => el.getBoundingClientRect().right - el.lastElementChild.getBoundingClientRect().right);
      assert.ok(gap <= 1.5, `${width}px: sobram ${gap}px`);
    }
  });
}

/* Até a Archivo chegar, o texto usa uma fonte do aparelho com as medidas dela (css/tokens.css). */
scenario('fonte: quando a Archivo chega, o texto da abertura não muda de altura', HURRIED, '', async page => {
  const tops = () => page.evaluate(() => ['.identity h1', '.identity-role span', '.identity-goal strong', '.identity-meta'].map(selector => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(selector));
    return Math.round(range.getBoundingClientRect().top * 10) / 10;
  }));
  const release = await hold(page, 'assets/fonts/archivo.woff2');
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  assert.equal(await page.evaluate(() => document.fonts.check('750 40px Archivo')), false, 'a fonte ainda não chegou');
  await page.evaluate(() => { for (const item of document.getAnimations()) if (item.animationName === 'arriveUp') item.finish(); });
  const before = await tops();
  release();
  await page.evaluate(() => document.fonts.load('750 40px Archivo'));
  await page.waitForFunction(() => document.fonts.check('750 40px Archivo'));
  const after = await tops();
  assert.ok(before.every((value, i) => Math.abs(value - after[i]) <= 1), `${before} -> ${after}`);
});

runScenarios('Carregamento');
