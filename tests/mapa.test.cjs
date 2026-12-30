/* Mapa do Sistema: paradas, áreas, linhas e navegação em computador e celular. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { ROOT, DESKTOP, PHONE, PHONE_LANDSCAPE, scenario, runScenarios, settled } = require('./helpers.cjs');

const STATIONS = ['nucleo', 'projetos', 'areas', 'trajetoria', 'competencias', 'laboratorio', 'contato'];
const front = page => page.$eval('.os-window.is-focused', el => el.dataset.appId);
const lit = page => page.$$eval('#win-mapa .is-lit', els => els.map(el => el.dataset.item).sort());
const stop = id => `#win-mapa .map-index [data-goto="${id}"]`;
const inView = (page, id) => page.waitForFunction(name => {
  const title = document.querySelector(`#win-mapa [data-station="${name}"] h3`).getBoundingClientRect();
  const view = document.querySelector('#win-mapa .map-scroll').getBoundingClientRect();
  return title.top >= view.top - 1 && title.bottom <= view.bottom + 1;
}, id);

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
  scenario(`mapa (${name}): as sete paradas, na ordem, e o índice leva a cada uma`, options, '#mapa', async page => {
    assert.deepEqual(await page.$$eval('#win-mapa [data-station]', els => els.map(el => el.dataset.station)), STATIONS);
    for (const id of [...STATIONS].reverse()) {
      await page.click(stop(id));
      await inView(page, id);
      assert.equal(await page.evaluate(() => document.activeElement.closest('[data-station]')?.dataset.station), id, 'o foco acompanha');
      assert.deepEqual(await page.$$eval('#win-mapa .map-index [aria-current="true"]', els => els.map(el => el.dataset.goto)), [id]);
      assert.ok((await page.locator(stop(id)).getAttribute('aria-label')).length > 4);
    }
  });

  scenario(`mapa (${name}): rolar atualiza a parada do índice`, options, '#mapa', async page => {
    await page.$eval('#win-mapa .map-scroll', el => { el.scrollTop = el.scrollHeight; });
    await page.waitForFunction(() => ['trajetoria', 'laboratorio', 'contato'].includes(document.querySelector('#win-mapa .map-index [aria-current="true"]').dataset.goto));
    await page.$eval('#win-mapa .map-scroll', el => { el.scrollTop = 0; });
    await page.waitForFunction(() => document.querySelector('#win-mapa .map-index [aria-current="true"]').dataset.goto === 'nucleo');
  });

  scenario(`mapa (${name}): escolher uma área mostra onde ela aparece`, options, '#mapa', async page => {
    assert.equal(await page.getAttribute('#win-mapa [data-domain-pick="backend"]', 'aria-pressed'), 'true');
    assert.ok((await lit(page)).includes('riseup'));
    await page.focus('#win-mapa [data-domain-pick="impacto"]');
    await page.keyboard.press('Enter');
    assert.equal(await page.getAttribute('#win-mapa [data-domain-pick="impacto"]', 'aria-pressed'), 'true');
    assert.equal(await page.getAttribute('#win-mapa [data-domain-pick="backend"]', 'aria-pressed'), 'false');
    const panel = await page.innerText('#win-mapa .domain-panel');
    assert.match(panel, /Access/);
    assert.match(panel, /Monitoria/);
    assert.deepEqual((await lit(page)).filter(id => ['riseup', 'testbot', 'weather', 'retrosound'].includes(id)), []);
    assert.ok((await lit(page)).includes('access'));
    await page.click('#win-mapa .domain-panel [data-open="laboratorio"]');
    assert.equal(await front(page), 'laboratorio');
  });
}

scenario('mapa: a linha passa por todas as paradas e se refaz com a janela', DESKTOP, '#mapa', async page => {
  await settled(page);
  const measure = () => page.evaluate(() => {
    const stage = document.querySelector('#win-mapa .map-stage');
    const box = stage.getBoundingClientRect();
    const line = stage.querySelector('.route-line');
    const total = line.getTotalLength();
    const points = Array.from({ length: 1500 }, (_, i) => line.getPointAtLength(total * i / 1499));
    return {
      longe: [...stage.querySelectorAll('.stop')].filter(el => {
        const { left, top, width, height } = el.getBoundingClientRect();
        const [x, y] = [left + width / 2 - box.left, top + height / 2 - box.top];
        return Math.min(...points.map(point => Math.hypot(point.x - x, point.y - y))) > 4;
      }).map(el => el.textContent),
      fora: points.some(point => point.x < 0 || point.x > box.width || point.y > box.height),
      ramais: [...stage.querySelectorAll('.route-branch')].filter(el => el.checkVisibility()).length
    };
  });
  assert.deepEqual(await measure(), { longe: [], fora: false, ramais: 7 });
  await page.focus('#win-mapa .win-grip');
  for (let i = 0; i < 25; i += 1) await page.keyboard.press('Shift+ArrowLeft');
  await page.waitForFunction(() => document.querySelector('#win-mapa .map-stage').dataset.shape === 'coluna');
  // A linha é refeita no quadro seguinte ao da última mudança de tamanho.
  await page.evaluate(() => new Promise(done => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
  assert.deepEqual(await measure(), { longe: [], fora: false, ramais: 0 });
});

scenario('mapa: o índice não perde o destino se a rolagem engasgar', DESKTOP, '#mapa', async page => {
  await page.click(stop('contato'));
  await inView(page, 'contato');
  await page.waitForTimeout(400);
  // A rolagem para no meio do caminho por um instante, como em um computador ocupado.
  await page.$eval('#win-mapa .map-scroll', el => {
    el.scrollTo = ({ top }) => {
      const jump = to => Element.prototype.scrollTo.call(el, { top: to, behavior: 'instant' });
      jump(el.scrollTop - 10);
      setTimeout(() => jump(el.scrollTop - 20), 300);
      setTimeout(() => jump(top), 400);
    };
  });
  await page.click(stop('projetos'));
  await inView(page, 'projetos');
  await page.waitForTimeout(300);
  assert.equal(await page.getAttribute(stop('projetos'), 'aria-current'), 'true');
});

scenario('mapa: cada destino abre o lugar certo', DESKTOP, '#mapa', async page => {
  for (const [selector, expected] of [['[data-project="riseup"]', 'riseup'], ['[data-project="testbot"]', 'projetos'], ['[data-project="weather"]', 'projetos'], ['[data-open="sobre"]', 'sobre'],
    ['[data-open="competencias"]', 'competencias'], ['[data-open="laboratorio"]', 'laboratorio'], ['[data-open="contato"]', 'contato']]) {
    if (await front(page) !== 'mapa') await page.click('.task-item[data-task-id="mapa"]');
    await page.locator(`#win-mapa ${selector}`).first().click();
    assert.equal(await front(page), expected);
  }
});

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
  scenario(`mapa (${name}): RiseUp e TestBot têm o mesmo tamanho, maior que o dos outros`, options, '#mapa', async page => {
    await settled(page);
    const sizes = Object.fromEntries(await page.$$eval('#win-mapa .map-project', els => els.map(el => [el.dataset.item, [el.offsetWidth, el.offsetHeight]])));
    const near = (a, b) => Math.abs(a - b) <= 2;
    assert.ok(near(sizes.riseup[0], sizes.testbot[0]) && near(sizes.riseup[1], sizes.testbot[1]), JSON.stringify(sizes));
    const area = ([width, height]) => width * height;
    assert.ok(area(sizes.testbot) > 1.5 * Math.max(area(sizes.weather), area(sizes.retrosound)), JSON.stringify(sizes));
  });
}

scenario('mapa: nenhum título de parada cortado pela borda na abertura', DESKTOP, '#mapa', async page => {
  await settled(page);
  assert.deepEqual(await page.evaluate(() => {
    const { bottom } = document.querySelector('#win-mapa .map-scroll').getBoundingClientRect();
    return [...document.querySelectorAll('#win-mapa .station > h3')].filter(el => {
      const box = el.getBoundingClientRect();
      return box.top < bottom && box.bottom > bottom - 4;
    }).map(el => el.innerText);
  }), []);
});

scenario('mapa: nos temas escuros, o ramal aceso não se confunde com a linha', DESKTOP, '#mapa', async page => {
  for (const theme of ['obsidian', 'crt', 'midnight', 'paper-dark']) {
    await page.evaluate(id => { document.documentElement.dataset.theme = id; }, theme);
    await settled(page);
    const distance = await page.evaluate(() => {
      const [line, branch] = ['.route-line', '.route-branch.is-active']
        .map(selector => getComputedStyle(document.querySelector(`#win-mapa ${selector}`)).stroke.match(/\d+/g).map(Number));
      return Math.hypot(...line.map((value, i) => value - branch[i]));
    });
    assert.ok(distance > 80, `${theme}: ${distance.toFixed(0)}`);
  }
});

scenario('mapa: a linha respira longe das bordas e as capas do RiseUp e do TestBot mostram a arquitetura', DESKTOP, '#mapa', async page => {
  await settled(page);
  const { left, right } = await page.evaluate(() => {
    const view = document.querySelector('#win-mapa .map-scroll');
    const start = view.getBoundingClientRect().left;
    const line = document.querySelector('#win-mapa .route-line').getBoundingClientRect();
    return { left: line.left - start, right: start + view.clientWidth - line.right };
  });
  assert.ok(left >= 8 && right >= 8, `esquerda ${left}, direita ${right}`);
  for (const id of ['riseup', 'testbot']) assert.equal(await page.locator(`#win-mapa .map-project[data-item="${id}"] .scheme:visible`).count(), 1, id);
});

scenario('mapa: com movimento reduzido, nada fica em movimento', { ...DESKTOP, reducedMotion: 'reduce' }, '#mapa', async page => {
  await page.waitForFunction(() => document.getAnimations().every(item => item.playState !== 'running'));
  assert.equal(await page.$$eval('#win-mapa *', els => els.filter(el => getComputedStyle(el).transitionProperty !== 'none').length), 0);
  assert.equal(await page.locator('#win-mapa .route-packets').isVisible(), false);
  assert.equal(await page.locator('#win-mapa .route-line').isVisible(), true);
});

test('mapa: a linha é feita só de retas e quartos de círculo, em zigue-zague', async () => {
  const { mainRoute, branchRoute } = await import(pathToFileURL(path.join(ROOT, 'js/apps/mapa/routes.js')).href);
  const wide = [{ x: 20, y: 10 }, { x: 300, y: 10 }, { x: 20, y: 200 }, { x: 20, y: 400 }, { x: 300, y: 400 }];
  assert.equal(mainRoute(wide, { left: 0, right: 600 }, 16),
    'M20 10H584a16 16 0 0 1 16 16V184a16 16 0 0 1 -16 16H16a16 16 0 0 0 -16 16V384a16 16 0 0 0 16 16H300');
  assert.equal(mainRoute([{ x: 20, y: 10 }, { x: 20, y: 90 }], { left: 0, right: 300 }, 16), 'M20 10V90');
  assert.equal(branchRoute({ x: 100, y: 0 }, { x: 100, y: 80 }, 40, 16), 'M100 0V80');
  assert.equal(branchRoute({ x: 100, y: 0 }, { x: 200, y: 80 }, 40, 16), 'M100 0V24a16 16 0 0 0 16 16H184a16 16 0 0 1 16 16V80');
  assert.equal(branchRoute({ x: 200, y: 0 }, { x: 100, y: 80 }, 40, 16), 'M200 0V24a16 16 0 0 1 -16 16H116a16 16 0 0 0 -16 16V80');
});

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE], ['celular deitado', PHONE_LANDSCAPE]]) {
  scenario(`mapa (${name}): o nome das áreas cabe em até duas linhas`, options, '#mapa', async page => {
    for (const lang of ['pt', 'en']) {
      await page.evaluate(async code => (await import(new URL('js/core/i18n.js', location.href).href)).setLanguage(code), lang);
      const tall = await page.$$eval('#win-mapa .domain strong', els => els
        .filter(el => el.offsetHeight > parseFloat(getComputedStyle(el).lineHeight) * 2.2).map(el => el.textContent));
      assert.deepEqual(tall, [], lang);
    }
  });
}

runScenarios('Mapa do Sistema');
