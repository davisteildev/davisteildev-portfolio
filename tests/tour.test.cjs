/* Tour guiado: quatro paradas, avançar, voltar, sair e foco do teclado. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, PHONE_LANDSCAPE, scenario, runScenarios, settled } = require('./helpers.cjs');

const STEPS = ['mapa', 'riseup', 'competencias', 'contato'];
const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const card = page => page.locator('#tour');
const active = page => page.evaluate(() => document.activeElement.dataset.tour ?? document.activeElement.closest('.os-window')?.dataset.appId ?? document.activeElement.className);

scenario('tour: em um clique, percorre as quatro paradas e termina no contato', DESKTOP, '', async page => {
  await page.click('#win-readme [data-start-tour]');
  const dialog = page.getByRole('dialog', { name: /mapa/i }).and(card(page));
  assert.equal(await dialog.isVisible(), true);
  for (const [index, id] of STEPS.entries()) {
    assert.equal(await front(page), id);
    assert.match(await card(page).innerText(), new RegExp(`${index + 1} de 4`));
    assert.equal(await active(page), 'next', 'o foco fica no botão de avançar');
    if (index < 3) await page.keyboard.press('Enter');
  }
  assert.match(await page.innerText('#tour [data-tour="next"]'), /Concluir/);
  assert.equal(await page.locator('#tour a[download]').isVisible(), true);
  // As janelas do tour não se acumulam: ficam o LEIA-ME, que já estava aberto, e a última.
  await settled(page);
  assert.deepEqual(await page.$$eval('.os-window:not(.is-leaving)', els => els.map(el => el.dataset.appId).sort()), ['contato', 'readme']);
  await page.keyboard.press('Enter');
  assert.equal(await card(page).isVisible(), false);
  assert.equal(await active(page), 'contato', 'o foco vai para a janela que ficou');
});

scenario('tour: voltar refaz o caminho e some na primeira parada', DESKTOP, '', async page => {
  await page.click('.identity [data-start-tour]');
  assert.equal(await page.locator('#tour [data-tour="back"]').isVisible(), false);
  await page.keyboard.press('ArrowRight');
  assert.equal(await front(page), 'riseup');
  await page.click('#tour [data-tour="back"]');
  assert.equal(await front(page), 'mapa');
  assert.match(await card(page).innerText(), /1 de 4/);
  assert.equal(await active(page), 'next', 'o foco não se perde com o botão');
});

for (const [name, leave] of [['botão', page => page.click('#tour [data-tour="close"]')], ['Esc', page => page.keyboard.press('Escape')]]) {
  scenario(`tour: ${name} sai a qualquer momento e mantém o que estava à mostra`, DESKTOP, '', async page => {
    await page.click('#win-readme [data-start-tour]');
    await page.click('#tour [data-tour="next"]');
    await leave(page);
    assert.equal(await card(page).isVisible(), false);
    assert.equal(await front(page), 'riseup');
    assert.equal(await active(page), 'riseup');
  });
}

scenario('tour: dá para mexer na página e seguir de onde parou', DESKTOP, '', async page => {
  await page.click('#win-readme [data-start-tour]');
  await page.click('#win-mapa [data-domain-pick="impacto"]');
  await page.click('#tour [data-tour="next"]');
  assert.equal(await front(page), 'riseup');
});

scenario('tour: começa pela busca e acompanha a troca de idioma', DESKTOP, '', async page => {
  await page.keyboard.press('Control+k');
  await page.keyboard.type('tour');
  await page.keyboard.press('Enter');
  assert.equal(await front(page), 'mapa');
  await page.click('.taskbar [data-lang="en"]');
  assert.match(await card(page).innerText(), /1 of 4/);
  assert.match(await card(page).innerText(), /Next/);
});

scenario('tour: Reiniciar também encerra o tour', DESKTOP, '', async page => {
  await page.click('#win-readme [data-start-tour]');
  await page.click('#startBtn');
  await page.click('#rebootBtn');
  await page.waitForFunction(() => document.getElementById('rebootOverlay').hidden);
  assert.equal(await card(page).isVisible(), false);
});

scenario('tour: no celular, cabe na tela, não esconde o fim do conteúdo e Voltar sai de uma vez', PHONE, '', async page => {
  await page.tap('.identity [data-start-tour]');
  for (const id of STEPS) {
    assert.equal(await front(page), id);
    await settled(page);
    const box = await card(page).boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 390 && box.y + box.height <= 844, JSON.stringify(box));
    const covered = await page.evaluate(() => {
      const win = document.querySelector('.os-window.is-focused');
      const body = win.querySelector('.map-scroll') ?? win.querySelector('.window-body .window-body') ?? win.querySelector('.window-body');
      body.scrollTo({ top: body.scrollHeight, behavior: 'instant' });
      const last = [...body.querySelectorAll('a, button, p')].filter(el => el.checkVisibility()).at(-1);
      return last.getBoundingClientRect().bottom > document.querySelector('#tour').getBoundingClientRect().top;
    });
    assert.equal(covered, false, `${id}: o cartão cobre o fim`);
    const small = await page.$$eval('#tour button, #tour a', els => els.filter(el => el.checkVisibility() && el.offsetHeight < 44).length);
    assert.equal(small, 0);
    if (id !== 'contato') await page.tap('#tour [data-tour="next"]');
  }
  await page.goBack();
  assert.equal(await card(page).isVisible(), false);
  assert.equal(await front(page), null);
  assert.equal(new URL(page.url()).hash, '');
});

scenario('tour: no celular deitado, sobra a maior parte da tela para a página', PHONE_LANDSCAPE, '', async page => {
  await page.tap('.identity [data-start-tour]');
  for (const id of STEPS) {
    await settled(page);
    const { height } = await card(page).boundingBox();
    assert.ok(height <= page.viewportSize().height * 0.42, `${id}: ${height}px`);
    if (id !== 'contato') await page.tap('#tour [data-tour="next"]');
  }
});

scenario('tour: no celular, o leitor de tela alcança o cartão', PHONE, '', async page => {
  const modal = () => page.getAttribute('.os-window.is-focused', 'aria-modal');
  await page.tap('.identity [data-start-tour]');
  assert.equal(await modal(), 'false', 'uma janela modal esconderia o cartão');
  await page.tap('#tour [data-tour="close"]');
  assert.equal(await modal(), 'true');
});

scenario('tour: o painel do relógio abre na frente do cartão', DESKTOP, '', async page => {
  await page.click('#win-readme [data-start-tour]');
  await page.click('button.tray-clock');
  const hidden = await page.$$eval('.tray-popover button', els => els.filter(el => el.checkVisibility()).filter(el => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return !el.contains(document.elementFromPoint(left + width / 2, top + height / 2));
  }).map(el => el.textContent.trim()));
  assert.deepEqual(hidden, []);
});

runScenarios('Tour guiado');
