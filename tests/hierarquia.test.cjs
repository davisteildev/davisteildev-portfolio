/* Hierarquia visual: uma ação por lugar, fundo calmo atrás das janelas, projetos-âncora
   com o mesmo peso e barras sem buracos. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, scenario, runScenarios, settled } = require('./helpers.cjs');

const size = (width, height) => ({ viewport: { width, height } });
const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const setLanguage = (page, lang) => page.evaluate(async code => (await import(new URL('js/core/i18n.js', location.href).href)).setLanguage(code), lang);
const identityOpacity = page => page.$eval('.identity', el => Number(getComputedStyle(el).opacity));
/* Textos dos controles visíveis na tela que casam com a expressão. */
const visibleControls = (page, pattern) => page.evaluate(source => [...document.querySelectorAll('a, button')]
  .filter(el => el.checkVisibility() && !el.matches('.desktop-icon') && el.getBoundingClientRect().top < innerHeight)
  .map(el => el.innerText.trim()).filter(text => new RegExp(source).test(text)), pattern);

/* ---- Abertura ---- */

for (const [lang, pdf] of [['pt', 'Curriculo_Davi_Steil.pdf'], ['en', 'Curriculo_Davi_Steil_EN.pdf']]) {
  scenario(`abertura (computador, ${lang}): um só botão de currículo, a um clique`, DESKTOP, '', async page => {
    await setLanguage(page, lang);
    await settled(page);
    assert.equal(await page.locator('a[href$=".pdf"]:visible').count(), 1);
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('.taskbar .bar-cv')]);
    assert.equal(download.suggestedFilename(), pdf);
  });

  scenario(`abertura (celular, ${lang}): o cartão não repete a barra nem os atalhos`, PHONE, '', async page => {
    await setLanguage(page, lang);
    await settled(page);
    assert.equal(await page.locator('a[href$=".pdf"]:visible').count(), 1);
    assert.equal((await visibleControls(page, 'Projetos|projetos|Projects|projects')).length, 1, 'só o atalho de baixo');
    assert.equal(await page.locator('.identity .btn:visible').count(), 4, 'código, e-mail, tour e leitura');
    const [download] = await Promise.all([page.waitForEvent('download'), page.tap('.mobile-statusbar .bar-cv')]);
    assert.equal(download.suggestedFilename(), pdf);
    await page.tap('.dock-btn[data-quick-open="projetos"]');
    assert.equal(await front(page), 'projetos');
  });
}

for (const [width, height] of [[1024, 768], [1366, 768], [1440, 900], [1366, 625], [1280, 585], [1920, 945]]) {
  scenario(`abertura (${width}x${height}): a marca do fundo não vaza por trás das provas`, size(width, height), '', async page => {
    await settled(page);
    const hits = await page.evaluate(() => {
      const proofs = document.querySelector('.home-proofs').getBoundingClientRect();
      // A máscara recorta os azulejos: a medida da marca é a do traço dentro dela.
      const strokes = [...document.querySelectorAll('#ds-mask path, .tile-dot')];
      const wall = document.querySelector('.wallpaper svg');
      return strokes.filter(el => {
        const box = el.getBBox();
        const matrix = el.closest('mask') ? wall.getScreenCTM().multiply(el.parentElement.transform.baseVal.consolidate().matrix) : el.getScreenCTM();
        const half = parseFloat(getComputedStyle(el).stroke === 'none' ? 0 : getComputedStyle(el).strokeWidth) / 2;
        const bottom = new DOMPoint(box.x, box.y + box.height + half).matrixTransform(matrix).y;
        return bottom > proofs.top - 4;
      }).map(el => el.getAttribute('class') ?? 'traço');
    });
    assert.deepEqual(hits, []);
  });
}

scenario('abertura (celular): reiniciar devolve o foco à ação principal à mostra', PHONE, '#terminal', async page => {
  await settled(page);
  await page.fill('.terminal-input', 'reiniciar');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement.matches('.identity .btn') && document.activeElement.checkVisibility());
  assert.equal(await page.evaluate(() => document.activeElement.dataset.quickOpen), 'recrutador');
});

/* ---- Fundo atrás das janelas ---- */

scenario('janelas: a apresentação recua com uma janela à mostra e volta sem ela', DESKTOP, '', async page => {
  assert.equal(await identityOpacity(page), 1);
  await page.click('.desktop-icon[data-app-id="projetos"]');
  await settled(page);
  const dimmed = await identityOpacity(page);
  assert.ok(dimmed >= 0.2 && dimmed <= 0.3, String(dimmed));
  await page.click('#win-projetos [data-action="min"]');
  await settled(page);
  assert.equal(await identityOpacity(page), 1, 'minimizada');
  await page.click('.task-item[data-task-id="projetos"]');
  await settled(page);
  assert.equal(await identityOpacity(page), dimmed);
  await page.click('#win-projetos [data-action="close"]');
  await settled(page);
  assert.equal(await identityOpacity(page), 1, 'fechada');
});

scenario('janelas: o fundo atenuado ainda recebe clique e acende com o foco do teclado', DESKTOP, '#projetos/testbot', async page => {
  await settled(page);
  await page.keyboard.press('Shift');
  await page.focus('.identity [data-quick-copy]');
  await settled(page);
  assert.equal(await identityOpacity(page), 1, 'quem navega por teclado enxerga onde está');
  // O canto do cartão do RiseUp que sobra abaixo da janela.
  const { x, y } = await page.$eval('.home-card[data-home-project="riseup"]', el => {
    const { left, bottom } = el.getBoundingClientRect();
    return { x: left + 30, y: bottom - 6 };
  });
  await page.mouse.click(x, y);
  assert.equal(await front(page), 'riseup');
});

scenario('janelas: com movimento reduzido, o fundo muda sem transição', { ...DESKTOP, reducedMotion: 'reduce' }, '#projetos', async page => {
  assert.equal(await page.$eval('.identity', el => getComputedStyle(el).transitionProperty), 'none');
  assert.ok(await identityOpacity(page) <= 0.3);
});

for (const lang of ['pt', 'en']) {
  scenario(`TestBot (${lang}): resumo, diagrama e contexto na abertura, sem título cortado`, DESKTOP, '#projetos/testbot', async page => {
    await setLanguage(page, lang);
    await settled(page);
    const { cut, hidden } = await page.evaluate(() => {
      const view = document.querySelector('#win-projetos .window-body').getBoundingClientRect();
      const box = selector => document.querySelector(`#win-projetos ${selector}`).getBoundingClientRect();
      return {
        cut: [...document.querySelectorAll('#win-projetos h4')].filter(el => {
          const { top, bottom } = el.getBoundingClientRect();
          return top < view.bottom && bottom > view.bottom - 4;
        }).map(el => el.textContent),
        hidden: ['.brief', '.project-cover', '.study-content section:first-child h4'].filter(selector => box(selector).bottom > view.bottom)
          // Do contexto, pelo menos as duas primeiras linhas.
          .concat(box('.study-content section:first-child p').top + 44 > view.bottom ? ['contexto'] : [])
      };
    });
    assert.deepEqual({ cut, hidden }, { cut: [], hidden: [] });
  });
}

/* ---- Modo Recrutador ---- */

for (const [lang, badge] of [['pt', 'Destaque'], ['en', 'Highlight']]) {
  scenario(`Modo Recrutador (${lang}): provas no topo, stack em cada projeto e os dois principais em destaque`, DESKTOP, '#lista', async page => {
    await setLanguage(page, lang);
    await settled(page);
    const root = page.locator('#win-recrutador');
    assert.equal(await root.locator('.home-proof').count(), 3);
    const cards = await root.locator('.recruiter-projects article').evaluateAll(els => els.map(el => ({
      name: el.querySelector('h4').textContent.split(' ')[0],
      tags: el.querySelectorAll('.tag').length,
      badge: el.querySelector('.featured-mark')?.textContent ?? null,
      area: el.offsetWidth * el.offsetHeight
    })));
    assert.deepEqual(cards.map(card => card.badge), [badge, badge, null, null]);
    assert.ok(cards.every(card => card.tags >= 3 && card.tags <= 6), JSON.stringify(cards));
    assert.ok(Math.min(cards[0].area, cards[1].area) > Math.max(cards[2].area, cards[3].area), 'o maior peso é dos principais');
    // Quem abre vê, sem rolar, as provas e os dois principais inteiros.
    assert.deepEqual(await root.locator('.home-proofs, .recruiter-projects .is-featured').evaluateAll(els => {
      const { bottom } = document.querySelector('#win-recrutador .window-body').getBoundingClientRect();
      return els.filter(el => el.getBoundingClientRect().bottom > bottom).length;
    }), 0);
    await root.locator('.home-proof[data-project="testbot"]').click();
    assert.equal(new URL(page.url()).hash, '#projetos/testbot');
  });
}

/* ---- riseup.html ---- */

for (const [width, lang] of [[1366, 'pt'], [1366, 'en'], [1024, 'pt'], [1920, 'pt']]) {
  scenario(`página do RiseUp (${width}, ${lang}): navegação à esquerda, utilitários à direita, junto do relógio`, size(width, 768), 'riseup.html', async page => {
    await setLanguage(page, lang);
    await settled(page);
    const { before, clock, edge } = await page.evaluate(() => {
      const box = selector => document.querySelector(`.taskbar ${selector}`).getBoundingClientRect();
      return {
        before: box('.quick-links').left - box('.tray-btn:last-of-type').right,
        clock: box('.tray-clock').left - box('.bar-cv').right,
        edge: innerWidth - box('.tray-clock').right
      };
    });
    assert.ok(clock >= 0 && clock <= 24, `entre o currículo e o relógio: ${clock}px`);
    assert.ok(edge >= 0 && edge <= 24, `até a borda: ${edge}px`);
    assert.ok(before > 100, `entre os grupos: ${before}px`);
  });
}

/* ---- Celular ---- */

for (const width of [320, 360, 375, 390, 430]) {
  scenario(`celular (${width}): provas em lista e cartões em uma coluna`, { ...PHONE, viewport: { width, height: 844 } }, '', async page => {
    for (const lang of ['pt', 'en']) {
      await setLanguage(page, lang);
      await settled(page);
      const found = await page.evaluate(() => {
        const boxes = selector => [...document.querySelectorAll(selector)].map(el => el.getBoundingClientRect());
        const stacked = list => list.every((box, i) => !i || (box.top >= list[i - 1].bottom - 1 && box.left === list[0].left));
        const lines = [...document.querySelectorAll('.home-proof > *')].map(el => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
        return {
          proofs: stacked(boxes('.home-proofs > li')),
          cards: stacked(boxes('.home-card')),
          lines: Math.max(...lines),
          short: boxes('.home-proof').filter(box => box.height < 44).length,
          overflow: document.documentElement.scrollWidth - innerWidth,
          // A letra do desenho completo tem 12 px ou mais; onde não couber, entra o reduzido.
          legend: [...document.querySelectorAll('.home-card .scheme-key')].filter(el => el.checkVisibility()).filter(key => {
            const a = key.getBoundingClientRect();
            return [...key.closest('svg').querySelectorAll('.scheme-node rect')].map(el => el.getBoundingClientRect())
              .some(b => a.right > b.left - 3 && a.left < b.right && a.bottom > b.top && a.top < b.bottom && b.width > 20);
          }).map(el => el.textContent),
          tall: [...document.querySelectorAll('.identity .btn')].filter(el => el.checkVisibility() && el.offsetHeight > 46).map(el => el.textContent),
          small: [...document.querySelectorAll('.home-card .scheme')].filter(el => el.checkVisibility()).flatMap(svg => [...svg.querySelectorAll('text')]
            .map(text => parseFloat(getComputedStyle(text).fontSize) * text.getScreenCTM().a)).filter(px => px < 12)
        };
      });
      // Em 320 px, a frase mais longa pode usar duas linhas.
      assert.deepEqual({ ...found, lines: width === 320 ? Math.min(found.lines, 2) : found.lines }, { proofs: true, cards: true, lines: width === 320 ? 2 : 1, short: 0, overflow: 0, legend: [], tall: [], small: [] }, lang);
      if (width >= 360) assert.equal(await page.locator('.home-card .scheme-key:visible').count(), 2, 'diagrama completo, com legenda');
    }
  });
}

runScenarios('Hierarquia visual');
