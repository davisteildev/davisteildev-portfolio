/* Tour guiado: quatro paradas, avançar, voltar, sair, foco do teclado e o lugar do cartão. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, PHONE_LANDSCAPE, scenario, runScenarios, settled } = require('./helpers.cjs');

const STEPS = ['riseup', 'projetos', 'competencias', 'contato'];
const HASHES = ['#riseup', '#projetos/testbot', '#competencias', '#contato'];
const hash = page => new URL(page.url()).hash;
const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const card = page => page.locator('#tour');
const active = page => page.evaluate(() => document.activeElement.dataset.tour ?? document.activeElement.closest('.os-window')?.dataset.appId ?? document.activeElement.className);

scenario('tour: em um clique, percorre as quatro paradas e termina no contato', DESKTOP, '', async page => {
  await page.click('.identity [data-start-tour]');
  const dialog = page.getByRole('dialog', { name: /projeto principal/i }).and(card(page));
  assert.equal(await dialog.isVisible(), true);
  for (const [index, id] of STEPS.entries()) {
    assert.equal(await front(page), id);
    assert.equal(hash(page), HASHES[index]);
    assert.match(await card(page).innerText(), new RegExp(`${index + 1} de 4`));
    assert.equal(await active(page), 'next', 'o foco fica no botão de avançar');
    if (index < 3) await page.keyboard.press('Enter');
  }
  assert.match(await page.innerText('#tour [data-tour="next"]'), /Concluir/);
  assert.equal(await page.locator('#tour a[download]').isVisible(), true);
  // As janelas do tour não se acumulam: fica só a última.
  await settled(page);
  assert.deepEqual(await page.$$eval('.os-window:not(.is-leaving)', els => els.map(el => el.dataset.appId).sort()), ['contato']);
  await page.keyboard.press('Enter');
  assert.equal(await card(page).isVisible(), false);
  assert.equal(await active(page), 'contato', 'o foco vai para a janela que ficou');
});

scenario('tour: voltar refaz o caminho e some na primeira parada', DESKTOP, '', async page => {
  await page.click('.identity [data-start-tour]');
  assert.equal(await page.locator('#tour [data-tour="back"]').isVisible(), false);
  await page.keyboard.press('ArrowRight');
  assert.equal(await front(page), 'projetos');
  assert.match(await page.innerText('#win-projetos'), /TestBot \(Cobaia\)/);
  await page.click('#tour [data-tour="back"]');
  assert.equal(await front(page), 'riseup');
  assert.match(await card(page).innerText(), /1 de 4/);
  assert.equal(await active(page), 'next', 'o foco não se perde com o botão');
});

for (const [name, leave] of [['botão', page => page.click('#tour [data-tour="close"]')], ['Esc', page => page.keyboard.press('Escape')]]) {
  scenario(`tour: ${name} sai a qualquer momento e mantém o que estava à mostra`, DESKTOP, '', async page => {
    await page.click('.identity [data-start-tour]');
    await page.click('#tour [data-tour="next"]');
    await leave(page);
    assert.equal(await card(page).isVisible(), false);
    assert.equal(await front(page), 'projetos');
    assert.equal(hash(page), '#projetos/testbot');
    assert.equal(await active(page), 'projetos');
  });
}

scenario('tour: dá para mexer na página e seguir de onde parou', DESKTOP, '', async page => {
  await page.click('.identity [data-start-tour]');
  await page.click('.desktop-icon[data-app-id="sobre"]');
  assert.equal(await front(page), 'sobre', 'os ícones atenuados continuam clicáveis');
  await page.click('.task-item[data-task-id="riseup"]');
  await page.click('#tour [data-tour="next"]');
  assert.equal(await front(page), 'projetos');
});

scenario('tour: começa pela busca e acompanha a troca de idioma', DESKTOP, '', async page => {
  await page.keyboard.press('Control+k');
  await page.keyboard.type('tour');
  await page.keyboard.press('Enter');
  assert.equal(await front(page), 'riseup');
  await page.click('.taskbar [data-lang="en"]');
  assert.match(await card(page).innerText(), /1 of 4/);
  assert.match(await card(page).innerText(), /Next/);
});

scenario('tour: Reiniciar também encerra o tour', DESKTOP, '', async page => {
  await page.click('.identity [data-start-tour]');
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
  await page.click('.identity [data-start-tour]');
  await page.click('button.tray-clock');
  const hidden = await page.$$eval('.tray-popover button', els => els.filter(el => el.checkVisibility()).filter(el => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return !el.contains(document.elementFromPoint(left + width / 2, top + height / 2));
  }).map(el => el.textContent.trim()));
  assert.deepEqual(hidden, []);
});

/* ---- O cartão tem o próprio lugar: a janela da parada cabe ao lado ou acima dele ---- */

const NOTEBOOK = { viewport: { width: 1024, height: 768 } };
for (const [name, options] of [['1366x768', DESKTOP], ['1024x768', NOTEBOOK], ['1280x585', { viewport: { width: 1280, height: 585 } }], ['1920x945', { viewport: { width: 1920, height: 945 } }], ['390x844', PHONE]]) {
  for (const lang of ['pt', 'en']) {
    scenario(`tour (${name}, ${lang}): o cartão não cobre a janela da parada, que mostra título e desenho`, options, '', async page => {
      await page.click(`[data-lang="${lang}"]:visible`);
      await page.click('.identity [data-start-tour]');
      for (const id of STEPS) {
        await settled(page);
        const found = await page.evaluate(() => {
          const tour = document.querySelector('#tour').getBoundingClientRect();
          const win = document.querySelector('.os-window.is-focused').getBoundingClientRect();
          const bar = document.querySelector('.taskbar');
          const floor = bar.checkVisibility() ? bar.getBoundingClientRect().top : innerHeight;
          const crosses = box => box.left < tour.right - 0.5 && box.right > tour.left + 0.5 && box.top < tour.bottom - 0.5 && box.bottom > tour.top + 0.5;
          const title = document.querySelector('.os-window.is-focused .window-body :is(h2, h3)').getBoundingClientRect();
          return {
            cobre: crosses(win),
            fora: [tour, win].filter(box => box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > floor + 0.5).map(box => [box.left, box.top, box.right, box.bottom, floor].map(Math.round).join()),
            titulo: title.top >= win.top && title.bottom <= Math.min(win.bottom, floor) && title.height > 0
          };
        });
        assert.deepEqual(found, { cobre: false, fora: [], titulo: true }, id);
        // No computador, o desenho da arquitetura aparece inteiro, sem rolar.
        if (['riseup', 'projetos'].includes(id) && options !== PHONE && options.viewport.height > 700) {
          const cut = await page.evaluate(() => {
            const cover = document.querySelector('.os-window.is-focused .project-cover--scheme').getBoundingClientRect();
            return cover.bottom - document.querySelector('.os-window.is-focused').getBoundingClientRect().bottom;
          });
          assert.ok(cut <= 0, `${id}: faltam ${cut}px do diagrama`);
        }
        if (id !== 'contato') await page.click('#tour [data-tour="next"]');
      }
    });
  }
}

scenario('tour: uma janela que já estava aberta sai de baixo do cartão e volta ao lugar no fim', DESKTOP, '#competencias', async page => {
  await settled(page);
  // Levada para a direita, onde o cartão aparece.
  const title = await page.locator('#win-competencias .window-title').boundingBox();
  await page.mouse.move(title.x + 10, title.y + 8);
  await page.mouse.down();
  await page.mouse.move(title.x + 260, title.y + 8, { steps: 4 });
  await page.mouse.up();
  await settled(page);
  const place = () => page.locator('#win-competencias').boundingBox();
  const before = await place();
  await page.keyboard.press('Control+k');
  await page.keyboard.type('tour');
  await page.keyboard.press('Enter');
  await page.click('#tour [data-tour="next"]');
  await page.click('#tour [data-tour="next"]');
  await settled(page);
  const [win, tour] = [await place(), await card(page).boundingBox()];
  assert.ok(win.x + win.width <= tour.x, `${win.x + win.width} e ${tour.x}`);
  await page.keyboard.press('Escape');
  await settled(page);
  assert.deepEqual(await place(), before);
});

scenario('tour: ícones, fundo e outras janelas recuam, e o foco do teclado os acende', DESKTOP, '#contato', async page => {
  const opacity = selector => page.$eval(selector, el => Number(getComputedStyle(el).opacity));
  assert.equal(await opacity('.desktop-icons'), 1);
  await page.keyboard.press('Control+k');
  await page.keyboard.type('tour');
  await page.keyboard.press('Enter');
  await settled(page);
  for (const selector of ['.desktop-icons', '.identity', '#win-contato']) assert.ok(await opacity(selector) < 0.5, selector);
  for (const selector of ['#win-riseup', '#tour', '.taskbar']) assert.equal(await opacity(selector), 1, selector);
  await page.focus('.desktop-icon[data-app-id="mapa"]');
  await settled(page);
  assert.equal(await opacity('.desktop-icons'), 1);
  await page.keyboard.press('Escape');
  await settled(page);
  for (const selector of ['.desktop-icons', '#win-contato']) assert.equal(await opacity(selector), 1, selector);
});

/* ---- Saídas ---- */

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
  scenario(`tour (${name}): quem prefere ler troca o tour pelo modo leitura em um clique`, options, '', async page => {
    await page.click('.identity [data-start-tour]');
    await page.click('#tour [data-tour="next"]');
    const read = card(page).getByRole('button', { name: 'Modo leitura' });
    assert.match(await card(page).innerText(), /Prefere ler tudo de uma vez\?/);
    await read.click();
    await settled(page);
    assert.equal(await card(page).isVisible(), false);
    assert.equal(await front(page), 'recrutador');
    assert.equal(hash(page), '#lista');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('is-touring')), false);
    assert.deepEqual(await page.$$eval('.os-window:not(.is-leaving)', els => els.map(el => el.dataset.appId)), ['recrutador'], 'a janela do tour não fica para trás');
    await page.goBack();
    await settled(page);
    assert.equal(hash(page), '', 'Voltar sai do tour inteiro');
  });
}

scenario('tour: a última parada também leva ao mapa', DESKTOP, '', async page => {
  await page.click('.identity [data-start-tour]');
  const map = page.locator('#tour [data-tour="map"]');
  for (let step = 1; step < 4; step += 1) {
    assert.equal(await map.isVisible(), false);
    await page.click('#tour [data-tour="next"]');
  }
  await map.click();
  assert.equal(await card(page).isVisible(), false);
  assert.equal(await front(page), 'mapa');
  assert.equal(await active(page), 'mapa');
});

runScenarios('Tour guiado');
