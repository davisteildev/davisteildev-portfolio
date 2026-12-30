/* Barra fixa: GitHub, LinkedIn, currículo, busca e modos interativo e leitura. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, scenario, runScenarios, settled } = require('./helpers.cjs');

const GITHUB = 'https://github.com/davisteildev';
const LINKEDIN = 'https://www.linkedin.com/in/davi-steil';
const PDF = 'curriculo/Curriculo_Davi_Steil.pdf';
const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const pressed = page => page.$$eval('.mode-switch [aria-pressed="true"]', items => items.map(item => item.dataset.mode));

for (const [name, options, url, bar] of [
  ['computador', DESKTOP, '', '.taskbar'],
  ['celular', PHONE, '', '.mobile-statusbar'],
  ['página do RiseUp', DESKTOP, 'riseup.html', '.taskbar'],
  ['página do RiseUp no celular', PHONE, 'riseup.html', '.taskbar']
]) {
  scenario(`barra (${name}): GitHub, LinkedIn e currículo com nome acessível`, options, url, async page => {
    const root = page.locator(bar);
    for (const [label, href] of [['GitHub', GITHUB], ['LinkedIn', LINKEDIN]]) {
      const link = root.getByRole('link', { name: new RegExp(label) });
      assert.equal(await link.isVisible(), true, label);
      assert.equal(await link.getAttribute('href'), href);
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.match(await link.getAttribute('rel'), /noreferrer/);
      assert.equal(await link.locator('svg').count(), 1, `${label}: ícone local`);
    }
    const resume = root.getByRole('link', { name: /baixar currículo/i });
    assert.equal(await resume.isVisible(), true);
    assert.equal(await resume.getAttribute('href'), PDF);
    const [download] = await Promise.all([page.waitForEvent('download'), resume.click()]);
    assert.equal(download.suggestedFilename(), 'Curriculo_Davi_Steil.pdf');
  });
}

for (const lang of ['pt', 'en']) scenario(`barra (${lang}): tudo cabe na tela, sem sobrepor, do notebook ao monitor grande`, DESKTOP, '', async page => {
  await page.click(`.taskbar [data-lang="${lang}"]`);
  for (const width of [768, 800, 1024, 1100, 1240, 1280, 1366, 1536, 1920]) {
    await page.setViewportSize({ width, height: 768 });
    await settled(page);
    const found = await page.evaluate(() => {
      const parts = [...document.querySelectorAll('.taskbar > *, .taskbar-right > *')].filter(el => el.checkVisibility() && !el.matches('.taskbar-right'));
      const boxes = parts.map(el => ({ name: el.className || el.id, ...el.getBoundingClientRect().toJSON() })).sort((a, b) => a.left - b.left);
      return {
        fora: boxes.filter(box => box.left < 0 || box.right > innerWidth + 0.5).map(box => box.name),
        sobre: boxes.slice(1).filter((box, i) => box.left < boxes[i].right - 0.5).map(box => box.name),
        // Os aplicativos fixos continuam à mostra, sem precisar rolar a barra.
        apps: (el => el.scrollWidth <= el.clientWidth)(document.querySelector('.taskbar-apps'))
      };
    });
    assert.deepEqual(found, { fora: [], sobre: [], apps: true }, `${width}px`);
  }
});

scenario('modos: Leitura abre a página única e Interativo volta à área de trabalho', DESKTOP, '#contato', async page => {
  assert.deepEqual(await pressed(page), ['interativo']);
  await page.click('.mode-switch [data-mode="leitura"]');
  assert.equal(await front(page), 'recrutador');
  assert.deepEqual(await pressed(page), ['leitura']);
  await page.click('.mode-switch [data-mode="interativo"]');
  assert.equal(await front(page), 'contato');
  assert.deepEqual(await pressed(page), ['interativo']);
});

scenario('modos: o botão acompanha a janela aberta por outro caminho', DESKTOP, '#lista', async page => {
  assert.deepEqual(await pressed(page), ['leitura']);
  await page.click('#win-recrutador [data-action="close"]');
  assert.deepEqual(await pressed(page), ['interativo']);
});

/* Até a v5.2, no computador o modo leitura ficava só na barra, e pouca gente o achava. */
scenario('modos: no computador, a abertura leva ao modo leitura, ao lado de Ver projetos, e a barra acompanha', DESKTOP, '', async page => {
  assert.deepEqual((await page.locator('.identity .btn:visible').allInnerTexts()).slice(0, 2), ['Ver projetos', 'Modo leitura']);
  assert.equal(await page.locator('.identity .btn-primary:visible').count(), 1, 'uma só ação principal');
  await page.click('.identity [data-quick-open="recrutador"]');
  assert.equal(await front(page), 'recrutador');
  assert.deepEqual(await pressed(page), ['leitura']);
  await page.click('.mode-switch [data-mode="interativo"]');
  assert.equal(await front(page), null);
  assert.deepEqual(await pressed(page), ['interativo']);
});

scenario('modos: no celular, o modo leitura é a ação principal da tela inicial', PHONE, '', async page => {
  assert.equal((await page.locator('.identity .btn:visible').allInnerTexts())[0], 'Modo leitura');
  const colors = await page.evaluate(() => {
    const probe = document.createElement('i');
    probe.style.background = 'var(--accent)';
    document.body.append(probe);
    return [getComputedStyle(probe).backgroundColor, getComputedStyle(document.querySelector('.identity [data-quick-open="recrutador"]')).backgroundColor];
  });
  assert.equal(colors[0], colors[1]);
  await page.tap('.identity [data-quick-open="recrutador"]');
  assert.equal(await front(page), 'recrutador');
});

scenario('barra: o aplicativo em uso aparece inteiro, com o nome, nos dois idiomas', DESKTOP, '', async page => {
  const cut = () => page.evaluate(() => {
    const root = document.querySelector('.taskbar-apps').getBoundingClientRect();
    const { left, right } = document.querySelector('.task-item.is-active').getBoundingClientRect();
    const search = document.querySelector('.taskbar-search');
    const box = search.getBoundingClientRect();
    const lens = search.querySelector('svg').getBoundingClientRect().width;
    const key = search.querySelector('kbd').getBoundingClientRect();
    return { esquerda: left < root.left - 1, direita: right > root.right + 1, busca: lens < 16 || key.right > box.right };
  });
  for (const lang of ['pt', 'en']) {
    for (const width of [768, 1024, 1366]) {
      await page.setViewportSize({ width, height: 768 });
      await page.click(`.taskbar [data-lang="${lang}"]`);
      for (const hash of ['riseup', 'laboratorio', 'lixeira', 'mapa', 'lista']) {
        await page.evaluate(value => { location.hash = value; }, hash);
        await page.waitForFunction(id => document.querySelector('.os-window.is-focused')?.id.endsWith(id), hash === 'lista' ? 'recrutador' : hash);
        assert.deepEqual(await cut(), { esquerda: false, direita: false, busca: false }, `${lang} ${width} ${hash}`);
      }
    }
  }
});

runScenarios('Barra fixa');
