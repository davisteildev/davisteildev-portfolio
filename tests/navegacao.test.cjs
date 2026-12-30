/* Histórico, sessão salva e casos de borda das janelas. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, scenario, runScenarios, settled } = require('./helpers.cjs');

const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const hash = page => new URL(page.url()).hash;
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('davios-layout') ?? 'null'));
const openFromSearch = async (page, text) => {
  await page.keyboard.press('Control+k');
  await page.keyboard.type(text);
  await page.keyboard.press('Enter');
};

scenario('recarregar mantém o estudo de caso do endereço', DESKTOP, '#projetos/weather', async page => {
  const before = await page.innerText('#win-projetos');
  await page.waitForFunction(() => localStorage.getItem('davios-layout'));
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.ready);
  assert.equal(hash(page), '#projetos/weather');
  assert.equal(await page.innerText('#win-projetos'), before);
});

scenario('abrir em janela estreita e ampliar não apaga o layout salvo', DESKTOP, '#contato', async page => {
  await page.focus('#win-contato .win-grip');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('davios-layout') ?? '{}').rects?.contato);
  await page.waitForTimeout(350);
  const { rects } = await saved(page);
  await page.setViewportSize({ width: 600, height: 700 });
  await page.goto(page.url().split('#')[0]);
  await page.reload();
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.waitForTimeout(500);
  assert.deepEqual((await saved(page)).rects.contato, rects.contato);
  assert.equal(await page.locator('#win-contato').isVisible(), true);
});

scenario('subir de um estudo leva à pasta, mesmo vindo de outro estudo', DESKTOP, '#inicio', async page => {
  await page.click('#win-readme [data-project="weather"]');
  await openFromSearch(page, 'retrosound');
  assert.equal(hash(page), '#projetos/retrosound');
  await page.locator('#win-projetos button', { hasText: /^\W*Projetos$/ }).first().click();
  await page.waitForFunction(() => location.hash === '#projetos');
  assert.equal(await page.locator('#win-projetos [data-project]').count() >= 4, true);
});

scenario('celular: fechar depois de um link direto e um estudo sai de uma vez', PHONE, '#projetos', async page => {
  await page.locator('#win-projetos [data-project="weather"]').first().tap();
  await page.waitForFunction(() => location.hash === '#projetos/weather');
  await page.tap('#win-projetos [data-action="close"]');
  await page.waitForFunction(() => document.querySelector('.identity') && !document.querySelector('.os-window:not(.is-leaving)'));
  assert.equal(hash(page), '');
});

scenario('celular: subir de um estudo aberto por link direto continua no site', PHONE, '#projetos/weather', async page => {
  await page.locator('#win-projetos button', { hasText: /^\W*Projetos$/ }).first().tap();
  await page.waitForFunction(() => location.hash === '#projetos');
  assert.equal(await front(page), 'projetos');
});

scenario('celular: tour iniciado em link direto fecha para onde a pessoa estava, e daí para a tela inicial', PHONE, '#mapa', async page => {
  await page.tap('#win-mapa [data-start-tour]');
  await page.tap('#tour [data-tour="next"]');
  await page.tap('#win-projetos [data-action="close"]');
  await page.waitForFunction(() => location.hash === '#mapa');
  assert.equal(await front(page), 'mapa');
  assert.equal(await page.locator('#tour').isVisible(), false);
  await page.tap('#win-mapa [data-action="close"]');
  await page.waitForFunction(() => document.querySelector('.identity') && !document.querySelector('.os-window:not(.is-leaving)'));
  assert.equal(hash(page), '');
  assert.equal(await page.locator('#tour').isVisible(), false);
});

scenario('navegador sem checkVisibility: menus abrem e janelas fecham', DESKTOP, '#contato', async page => {
  await page.addInitScript(() => { delete Element.prototype.checkVisibility; });
  await page.reload();
  await page.click('#startBtn');
  assert.equal(await page.locator('#rebootBtn').isVisible(), true);
  await page.keyboard.press('Escape');
  await page.click('#win-contato [data-action="close"]');
  await page.locator('#win-contato').waitFor({ state: 'detached' });
});

scenario('fechar durante o arraste some com a prévia do encaixe', DESKTOP, '#contato', async page => {
  await settled(page);
  const box = await page.locator('#win-contato .win-titlebar, #win-contato .window-titlebar').first().boundingBox();
  await page.mouse.move(box.x + 200, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(2, 300, { steps: 6 });
  assert.equal(await page.locator('.snap-preview').isVisible(), true);
  await page.keyboard.press('Escape');
  await page.mouse.move(3, 320, { steps: 3 });
  await page.waitForTimeout(250);
  await page.mouse.move(4, 340);
  assert.equal(await page.locator('.snap-preview').isVisible(), false);
  await page.mouse.up();
  assert.equal(await page.locator('.snap-preview').isVisible(), false);
});

scenario('trocar o idioma mantém a área e a rolagem do mapa', DESKTOP, '#mapa', async page => {
  await page.click('#win-mapa [data-domain-pick="impacto"]');
  await page.$eval('#win-mapa .map-scroll', el => el.scrollTo({ top: 200, behavior: 'instant' }));
  await settled(page); // o WebKit ainda ajusta a rolagem depois de a área mudar
  const before = await page.$eval('#win-mapa .map-scroll', el => Math.round(el.scrollTop));
  assert.ok(before > 100, String(before));
  await page.click('.taskbar [data-lang="en"]');
  assert.equal(await page.getAttribute('#win-mapa [data-domain-pick="impacto"]', 'aria-pressed'), 'true');
  assert.equal(await page.$eval('#win-mapa .map-scroll', el => Math.round(el.scrollTop)), before);
});

scenario('trocar o idioma no fim do mapa não move a página', DESKTOP, '#mapa', async page => {
  await page.click('.taskbar [data-lang="en"]');
  await page.click('.taskbar [data-lang="pt"]');
  await settled(page);
  const end = await page.$eval('#win-mapa .map-scroll', el => { el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }); return el.scrollTop; });
  await page.click('.taskbar [data-lang="en"]');
  assert.equal(await page.$eval('#win-mapa .map-scroll', el => el.scrollTop), end);
});

scenario('trocar o idioma mantém o filtro dos projetos', DESKTOP, '#projetos', async page => {
  await page.selectOption('#win-projetos select', 'Python');
  const count = await page.locator('#win-projetos .projects-grid > *').count();
  await page.click('.taskbar [data-lang="en"]');
  assert.equal(await page.inputValue('#win-projetos select'), 'Python');
  assert.equal(await page.locator('#win-projetos .projects-grid > *').count(), count);
});

runScenarios('Navegação e sessão');
