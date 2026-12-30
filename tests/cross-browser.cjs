/* O essencial do DaviOS no Firefox e no WebKit (o motor do Safari). Fica fora do npm test,
   porque o GitHub Actions só instala o Chromium.
   Rodar: npx playwright install firefox webkit && node tests/cross-browser.cjs
   Um só navegador: node tests/cross-browser.cjs firefox */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const playwright = require('playwright');

if (process.env.DAVIOS_BROWSER) defineScenarios();
else runBrowsers(process.argv.length > 2 ? process.argv.slice(2) : ['firefox', 'webkit']);

/* Cada navegador roda em um processo, com o mesmo servidor e as mesmas regras dos outros
   testes: erro de script, de console, de CSP ou arquivo ausente é falha. */
async function runBrowsers(names) {
  const missing = names.filter(name => !fs.existsSync(playwright[name]?.executablePath() ?? ''));
  if (missing.length) {
    console.error(`Falta instalar: npx playwright install ${missing.join(' ')}`);
    process.exit(1);
  }
  const codes = await Promise.all(names.map(name => new Promise(resolve => {
    const env = { ...process.env, DAVIOS_BROWSER: name };
    spawn(process.execPath, ['--test', '--test-reporter=spec', __filename], { env, stdio: 'inherit' }).on('exit', resolve);
  })));
  process.exit(codes.some(code => code !== 0) ? 1 : 0);
}

function defineScenarios() {
  const { BROWSER, DESKTOP, PHONE, PHONE_LANDSCAPE, scenario, runScenarios, settled, pageUrl } = require('./helpers.cjs');
  const NOTEBOOK = { viewport: { width: 1024, height: 768 } };
  const THEMES = ['obsidian', 'claro', 'crt', 'midnight', 'paper-dark'];
  const win = id => `#win-${id}`;
  const overflow = page => page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
  const theme = page => page.evaluate(() => document.documentElement.dataset.theme);

  for (const [size, options] of [['1366x768', DESKTOP], ['1024x768', NOTEBOOK], ['390x844', PHONE], ['844x390', PHONE_LANDSCAPE]]) {
    scenario(`abertura limpa em ${size}: sem janela, sem rolagem da página e com o nome à vista`, options, '', async page => {
      await settled(page);
      assert.deepEqual(await overflow(page), [0, 0]);
      assert.equal(await page.locator('.os-window').count(), 0);
      assert.equal(await page.locator('.identity h1').isVisible(), true);
      assert.equal(await page.locator('#staticProfile').isVisible(), false);
      assert.equal(await page.locator('.home-proof').count(), 3);
      // As fontes em uso chegaram. No celular deitado, os diagramas vão reduzidos e nada pede a mono.
      assert.deepEqual(await page.evaluate(async () => {
        await document.fonts.ready;
        const used = new Set([...document.querySelectorAll('body *')].filter(el => el.checkVisibility() && [...el.childNodes].some(node => node.nodeType === 3 && node.data.trim()))
          .map(el => getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"', '')));
        return [...document.fonts].map(font => [font.family.replaceAll('"', ''), font.status]).filter(([family]) => used.has(family)).map(item => item.join(': ')).sort();
      }), size === '844x390' ? ['Archivo: loaded'] : ['Archivo: loaded', 'IBM Plex Mono: loaded']);
    });
  }

  for (const [size, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
    scenario(`diagramas (${size}): RiseUp e TestBot desenhados, com o texto dentro das caixas`, options, '', async page => {
      await settled(page);
      for (const id of ['riseup', 'testbot']) {
        const found = await page.$eval(`[data-home-project="${id}"]`, card => {
          const svg = [...card.querySelectorAll('svg')].find(el => el.getBoundingClientRect().width > 0);
          const cut = [...svg.querySelectorAll('.scheme-node')].filter(node => {
            const box = node.querySelector('rect').getBoundingClientRect();
            return [...node.querySelectorAll('text')].some(text => {
              const { left, right, top, bottom } = text.getBoundingClientRect();
              return left < box.left - 1 || right > box.right + 1 || top < box.top - 1 || bottom > box.bottom + 1;
            });
          });
          return { boxes: svg.querySelectorAll('.scheme-node').length, cut: cut.map(node => node.textContent.trim()) };
        });
        assert.ok(found.boxes >= 3, `${id}: ${found.boxes} caixas`);
        assert.deepEqual(found.cut, [], id);
      }
    });
  }

  scenario('papel de parede: a marca DS aparece, o fundo nasce quieto e o interruptor liga a onda do clique', DESKTOP, '', async page => {
    await settled(page);
    const mark = await page.$eval('.tile-dot', el => el.getBoundingClientRect().toJSON());
    assert.ok(mark.width > 4 && mark.right <= 1366 && mark.top >= 0, JSON.stringify(mark));
    const turned = () => page.$$eval('[data-tile]', els => els.filter(el => el.style.rotate === '90deg').length);
    assert.equal(await turned(), 0);
    await page.mouse.click(700, 90);
    assert.equal(await turned(), 0);
    await page.evaluate(() => { location.hash = 'sistema'; });
    await page.getByRole('switch', { name: 'Papel de parede interativo' }).check();
    await page.click(`${win('sistema')} [data-action="close"]`);
    await page.locator(win('sistema')).waitFor({ state: 'detached' });
    await page.mouse.click(700, 90);
    assert.ok(await turned() > 10);
    await settled(page);
  });

  for (const [mode, options] of [['com animação', DESKTOP], ['com movimento reduzido', { ...DESKTOP, reducedMotion: 'reduce' }]]) {
    scenario(`temas (${mode}): os cinco trocam, mudam as cores e ficam salvos`, options, '#sistema', async page => {
      const colors = new Set();
      for (const id of [...THEMES.slice(1), THEMES[0]]) {
        await page.click(`${win('sistema')} [data-theme-btn="${id}"]`);
        await page.waitForFunction(value => document.documentElement.dataset.theme === value, id);
        await settled(page);
        colors.add(await page.evaluate(() => getComputedStyle(document.querySelector('.desktop')).backgroundColor + getComputedStyle(document.querySelector('.taskbar')).backgroundColor + getComputedStyle(document.body).color));
        assert.equal(await page.getAttribute(`${win('sistema')} [data-theme-btn="${id}"]`, 'aria-pressed'), 'true');
      }
      assert.equal(colors.size, 5);
      await page.click(`${win('sistema')} [data-theme-btn="crt"]`);
      await page.reload();
      assert.equal(await theme(page), 'crt');
    });
  }

  scenario('temas: sem startViewTransition, a troca é imediata', DESKTOP, '#sistema', async page => {
    await page.evaluate(() => { document.startViewTransition = undefined; });
    await page.click(`${win('sistema')} [data-theme-btn="claro"]`);
    assert.equal(await theme(page), 'claro');
  });

  for (const [size, options, bar] of [['computador', DESKTOP, '.taskbar'], ['celular', PHONE, '.mobile-statusbar']]) {
    scenario(`idioma (${size}): PT | EN troca, fica salvo e volta`, options, '', async page => {
      await page.click(`${bar} [data-lang="en"]`);
      assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
      assert.match(await page.innerText('.identity'), /Junior Back-end Developer/);
      await settled(page);
      assert.deepEqual(await overflow(page), [0, 0]);
      await page.goto(pageUrl('riseup.html'));
      assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
      await page.goto(pageUrl(''));
      assert.match(await page.innerText('.identity'), /Junior Back-end Developer/);
      await page.click(`${bar} [data-lang="pt"]`);
      assert.match(await page.innerText('.identity'), /Desenvolvedor Back-end Júnior/);
    });
  }

  for (const [hash, id, text] of [['projetos/testbot', 'projetos', /TestBot/], ['mapa', 'mapa', /RiseUp/], ['lista', 'recrutador', /Davi Pereira|Davi Steil/], ['leitura', 'recrutador', /Voltar para a área de trabalho/], ['terminal', 'terminal', /davi@os/], ['riseup', 'riseup', /Dona Cuca/],
    ['sobre', 'sobre', /UCB/], ['competencias', 'competencias', /Python/], ['curriculo', 'curriculo', /PDF/], ['contato', 'contato', /davipsteil/], ['laboratorio', 'laboratorio', /./], ['lixeira', 'lixeira', /./], ['sistema', 'sistema', /./], ['inicio', 'readme', /./]]) {
    scenario(`janela #${hash}: abre com conteúdo, maximiza, minimiza, volta e fecha`, DESKTOP, `#${hash}`, async page => {
      await settled(page);
      assert.match(await page.innerText(`${win(id)} .window-body >> nth=0`), text);
      assert.deepEqual(await overflow(page), [0, 0]);
      // Espera a condição, e não um instante: aqui cada quadro é desenhado sem placa de vídeo.
      const fills = wanted => page.waitForFunction(([selector, expected]) => (Math.round(document.querySelector(selector).getBoundingClientRect().width) === innerWidth) === expected, [win(id), wanted]);
      const before = await page.$eval(win(id), el => el.classList.contains('is-maximized'));
      await fills(before);
      await page.click(`${win(id)} [data-action="max"]`);
      await fills(!before);
      await page.click(`${win(id)} [data-action="min"]`);
      await page.waitForSelector(win(id), { state: 'hidden' });
      await page.click(`.task-item[data-task-id="${id}"]`);
      await fills(!before);
      await page.click(`${win(id)} [data-action="close"]`);
      await page.waitForFunction(() => !document.querySelector('.os-window'));
    });
  }

  scenario('janela: arrasta pela barra de título e encaixa na borda', DESKTOP, '#contato', async page => {
    await settled(page);
    const { x, y, width } = await page.locator(`${win('contato')} .window-titlebar`).boundingBox();
    await page.mouse.move(x + width / 2, y + 12);
    await page.mouse.down();
    await page.mouse.move(300, 300, { steps: 6 });
    await page.mouse.move(2, 300, { steps: 6 });
    await page.waitForSelector('.snap-preview', { state: 'visible' });
    await page.mouse.up();
    await settled(page);
    const box = await page.locator(win('contato')).boundingBox();
    assert.ok(box.x < 20 && box.width > 600 && box.width < 690, JSON.stringify(box));
  });

  for (const hash of ['', '#projetos', '#projetos/testbot', '#mapa', '#lista', '#terminal', '#riseup', '#contato']) {
    scenario(`celular ${hash || 'início'}: cabe na largura, em tela cheia, e Voltar funciona`, PHONE, '', async page => {
      if (!hash) return assert.deepEqual(await overflow(page), [0, 0]);
      await page.evaluate(value => { location.hash = value; }, hash);
      await settled(page);
      assert.deepEqual(await overflow(page), [0, 0]);
      const box = await page.locator('.os-window').boundingBox();
      assert.deepEqual([box.x, box.y, box.width, box.height].map(Math.round), [0, 0, 390, 844]);
      const cut = await page.$eval('.os-window', el => [...el.querySelectorAll('.window-body, [data-scroller]')].filter(body => body.scrollWidth > body.clientWidth + 1).map(body => body.className));
      assert.deepEqual(cut, []);
      await page.goBack();
      await page.waitForFunction(() => !document.querySelector('.os-window'));
    });
  }

  scenario('busca: Ctrl+K abre, filtra, anda pelas setas e Enter abre', DESKTOP, '', async page => {
    await page.keyboard.press('Control+k');
    await page.keyboard.type('testbot');
    await page.waitForSelector('#cmdList:not([aria-busy]) .cmd-item');
    assert.match(await page.innerText('#cmdList .cmd-item >> nth=0'), /TestBot/);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, '#projetos/testbot');
  });

  scenario('terminal: comando, busca e Tab', DESKTOP, '#terminal', async page => {
    for (const [command, answer] of [['help', /davifetch/], ['davifetch', /DaviOS/], ['buscar mysql', /RiseUp/]]) {
      await page.keyboard.type(command);
      await page.keyboard.press('Enter');
      await page.waitForFunction(source => new RegExp(source).test(document.querySelector('.terminal-output').innerText), answer.source);
    }
    await page.keyboard.type('compet');
    await page.keyboard.press('Tab');
    assert.equal((await page.inputValue('.terminal-input')).trim(), 'competencias');
  });

  for (const [size, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
    scenario(`tour (${size}): quatro paradas e fim`, options, '', async page => {
      await page.click('.identity [data-start-tour]');
      for (const id of ['riseup', 'projetos', 'competencias', 'contato']) {
        assert.equal(await page.isVisible('#tour'), true);
        assert.equal(await page.getAttribute('.os-window.is-focused', 'data-app-id'), id);
        await settled(page);
        const [tour, front] = await Promise.all(['#tour', '.os-window.is-focused'].map(selector => page.locator(selector).boundingBox()));
        assert.ok(front.x + front.width <= tour.x + 0.5 || front.y + front.height <= tour.y + 0.5, `${id}: o cartão cobre a janela`);
        await page.click('#tour [data-tour="next"]');
      }
      assert.equal(await page.isVisible('#tour'), false);
    });
  }

  scenario('mapa: a linha é desenhada e escolher uma área acende os ramais', DESKTOP, '#mapa', async page => {
    await settled(page);
    assert.ok((await page.getAttribute('.route-line', 'd')).length > 40);
    await page.click(`${win('mapa')} [data-domain-pick="qualidade"]`);
    await settled(page);
    assert.ok(await page.locator('.route-branch.is-active').count() > 0);
  });

  scenario('mapa: trocar o idioma mantém a rolagem, mesmo no fim da página', DESKTOP, '#mapa', async page => {
    await page.click('.taskbar [data-lang="en"]');
    await page.click('.taskbar [data-lang="pt"]');
    await settled(page);
    const end = await page.$eval(`${win('mapa')} .map-scroll`, el => { el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }); return el.scrollTop; });
    await page.click('.taskbar [data-lang="en"]');
    const now = await page.$eval(`${win('mapa')} .map-scroll`, el => el.scrollTop);
    assert.ok(Math.abs(now - end) <= 1, `${now}, e era ${end}`); // o WebKit arredonda
  });

  for (const [size, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
    scenario(`riseup.html (${size}): estudo completo, com diagrama e sem rolagem lateral`, options, 'riseup.html', async page => {
      await settled(page);
      assert.match(await page.innerText('#riseupStandalone'), /Minha atuação|O que eu fiz/);
      assert.ok(await page.locator('#riseupStandalone svg').count() > 0);
      assert.equal((await overflow(page))[0], 0);
      assert.equal(await page.locator('#staticProfile').isVisible(), false);
    });
  }

  scenario('sem JavaScript: o resumo com projetos e contato aparece', { ...DESKTOP, javaScriptEnabled: false }, '', async page => {
    assert.match(await page.innerText('#staticProfile'), /RiseUp[\s\S]*TestBot/);
  });

  runScenarios(`DaviOS no ${BROWSER}`);
}
