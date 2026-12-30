/* Abertura em 10 segundos: nome, função, provas, destaques e ações à vista, sem nada
   por cima. E os diagramas de arquitetura, legíveis onde quer que apareçam. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, PHONE_LANDSCAPE, scenario, runScenarios, settled } = require('./helpers.cjs');

const SOURCE = 'https://github.com/davisteildev/davisteildev-portfolio';
const NOTEBOOK = { viewport: { width: 1024, height: 768 } };
const WIDE = { viewport: { width: 1920, height: 945 } };
const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);

/* Pontos de cada elemento em que outra coisa aparece por cima. Fora da tela conta como coberto. */
const covered = (page, selectors) => page.evaluate(list => list.flatMap(selector => [...document.querySelectorAll(selector)].flatMap(el => {
  const { left, top, width, height } = el.getBoundingClientRect();
  const spots = [[0.03, 0.1], [0.5, 0.5], [0.97, 0.9], [0.97, 0.1], [0.03, 0.9]];
  const bad = spots.filter(([x, y]) => {
    const hit = document.elementFromPoint(left + width * x, top + height * y);
    // O botão do cartão fica por cima dele de propósito e é transparente.
    return !hit || !(el.contains(hit) || hit.contains(el) || (hit.matches('.home-card-open') && hit.parentElement.contains(el)));
  });
  return width && height && !bad.length ? [] : [`${selector}: ${el.textContent.trim().slice(0, 30)} (${bad.length})`];
})), selectors);

for (const [name, options] of [['1366x768', DESKTOP], ['1024x768', NOTEBOOK], ['1280x585', { viewport: { width: 1280, height: 585 } }], ['1920x945', WIDE]]) {
  for (const lang of ['pt', 'en']) {
    scenario(`início (${name}, ${lang}): tudo à vista sem rolar e nada por cima`, options, '', async page => {
      await page.click(`.taskbar [data-lang="${lang}"]`);
      await settled(page);
      assert.equal(await page.locator('.os-window').count(), 0);
      assert.deepEqual(await covered(page, ['.identity h1', '.identity-role', '.identity-goal', '.identity .btn:not(.mobile-only)', '.home-proof', '.home-card']), []);
      assert.deepEqual(await page.$eval('.identity', el => [el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth]), [0, 0], 'sem rolagem');
      // Nenhum texto cortado dentro das provas e dos cartões.
      assert.deepEqual(await page.$$eval('.home-proof, .home-card-text, .home-card h2, .home-card p', els => els
        .filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map(el => el.textContent.trim())), []);
    });
  }
}

scenario('início (celular): nome, função e ações à vista; provas e destaques ao rolar', PHONE, '', async page => {
  await settled(page);
  assert.equal(await page.locator('.os-window').count(), 0);
  assert.deepEqual(await covered(page, ['.identity h1', '.identity-role', '.identity-goal', '.identity .btn:not(.desktop-only)']), []);
  for (const selector of ['.home-proof', '.home-card']) {
    for (const item of await page.locator(selector).all()) {
      await item.scrollIntoViewIfNeeded();
      assert.equal(await item.isVisible(), true);
    }
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
});

scenario('início: diz quem é, o que busca, as provas e os dois destaques', DESKTOP, '', async page => {
  const text = await page.innerText('.identity');
  for (const expected of [/Davi Steil/, /Desenvolvedor Back-end Júnior · Python, FastAPI, SQL & APIs REST/, /Aberto a vagas de Back-end Júnior/, /2º lugar/, /FastAPI \+ MySQL/, /back-end em equipe/, /RiseUp/, /TestBot/, /O dev corrige/]) assert.match(text, expected);
  assert.deepEqual(await page.$$eval('.home-card', els => els.map(el => el.dataset.homeProject)), ['riseup', 'testbot']);
  assert.equal(await page.locator('.home-card img').count(), 0, 'diagrama real, sem captura inventada');
});

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
  scenario(`início (${name}): cada destaque, prova e atalho abre em um clique`, options, '', async page => {
    const start = page.url();
    // Cada volta começa sem as janelas da anterior.
    await page.addInitScript(() => { if (location.protocol === 'http:') localStorage.removeItem('davios-layout'); });
    for (const [selector, app, hash] of [
      ['.home-card[data-home-project="riseup"] .home-card-open', 'riseup', '#riseup'],
      ['.home-card[data-home-project="testbot"] .home-card-open', 'projetos', '#projetos/testbot'],
      ['.home-proof[data-open="laboratorio"]', 'laboratorio', '#laboratorio'],
      ['.home-proof[data-project="testbot"]', 'projetos', '#projetos/testbot'],
      [`${name === 'celular' ? '.mobile-dock' : '.identity'} [data-quick-open="projetos"]`, 'projetos', '#projetos']]) {
      await page.goto('about:blank');
      await page.goto(start);
      await page.click(selector);
      assert.equal(await front(page), app, selector);
      assert.equal(new URL(page.url()).hash, hash, selector);
    }
  });
}

scenario('início: o código do DaviOS tem link direto na abertura, no Modo leitura e na busca', DESKTOP, '#lista', async page => {
  // Na abertura, a própria prova leva ao código: um botão ao lado diria o mesmo duas vezes.
  for (const root of ['.identity .home-proof', '#win-recrutador a.btn']) {
    const link = page.locator(`${root}[href="${SOURCE}"]`);
    assert.equal(await link.count(), 1, root);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.match(await link.getAttribute('rel'), /noreferrer/);
  }
  await page.keyboard.press('Control+k');
  await page.fill('#cmdInput', 'código do davios');
  assert.match(await page.innerText('#cmdList'), /Código do DaviOS/);
});

scenario('início: o botão do destaque tem o nome do projeto, e o diagrama, uma descrição', DESKTOP, '', async page => {
  for (const [name, words] of [['RiseUp', /FastAPI.*MySQL.*Gemini/], ['TestBot', /oráculos.*replay mínimo.*opcional/]]) {
    const card = page.locator('.home-card', { has: page.getByRole('button', { name, exact: true }) });
    assert.equal(await card.count(), 1, name);
    assert.match(await card.getByRole('img').getAttribute('aria-label'), words);
  }
});

/* ---- Ícones: poucos na área de trabalho, todos a um passo ---- */

const ESSENTIAL = ['projetos', 'mapa', 'competencias', 'sobre', 'terminal', 'contato'];
const icons = page => page.$$eval('.desktop-icon', els => els.filter(el => el.checkVisibility()).map(el => el.dataset.appId));

scenario('ícones: a área de trabalho mostra só os seis essenciais', DESKTOP, '', async page => {
  assert.deepEqual(await icons(page), ESSENTIAL);
});

scenario('ícones (celular): em uma linha, só o que os atalhos de baixo não têm', PHONE, '', async page => {
  assert.deepEqual(await icons(page), ['mapa', 'competencias', 'sobre', 'terminal']);
  assert.equal(await page.$$eval('.desktop-icon', els => new Set(els.filter(el => el.checkVisibility()).map(el => el.offsetTop)).size), 1);
  assert.deepEqual(await page.$$eval('.mobile-dock [data-quick-open]', els => els.map(el => el.dataset.quickOpen)), ['projetos', 'curriculo', 'contato']);
});

scenario('barra: o ícone só ganha cor com a janela aberta', DESKTOP, '', async page => {
  const colored = () => page.$$eval('.task-item', els => els.filter(el => getComputedStyle(el.querySelector('.app-icon')).backgroundColor !== 'rgba(0, 0, 0, 0)').map(el => el.dataset.taskId));
  assert.deepEqual(await colored(), []);
  await page.click('.task-item[data-task-id="sobre"]');
  assert.deepEqual(await colored(), ['sobre']);
});

for (const [name, options, menu, search] of [['computador', DESKTOP, '#startBtn', '.taskbar-search'], ['celular', PHONE, '.mobile-statusbar [aria-controls="startMenu"]', '.mobile-dock [data-open-search]']]) {
  scenario(`aplicativos fora da área de trabalho (${name}): abrem pelo Menu DS e pela busca`, options, '', async page => {
    const all = await page.evaluate(async () => (await import(new URL('js/apps/index.js', location.href).href)).apps.map(({ id, shortTitle }) => ({ id, shortTitle })));
    const away = all.filter(({ id }) => !ESSENTIAL.includes(id));
    assert.deepEqual(away.map(({ id }) => id), ['readme', 'riseup', 'curriculo', 'laboratorio', 'lixeira', 'sistema', 'recrutador']);
    const close = async id => {
      assert.equal(await front(page), id);
      await page.click(`#win-${id} [data-action="close"]`);
      await page.waitForFunction(() => !document.querySelector('.os-window'));
      assert.notEqual(await page.evaluate(() => document.activeElement.tagName), 'BODY', `${id}: o foco não se perde`);
    };
    for (const { id, shortTitle } of away) {
      await page.click(menu);
      assert.deepEqual(await page.$$eval('#startMenu [data-open-app]', els => els.filter(el => el.checkVisibility()).map(el => el.dataset.openApp)), all.map(app => app.id));
      await page.click(`#startMenu [data-open-app="${id}"]`);
      await close(id);
      await page.click(search);
      await page.fill('#cmdInput', shortTitle);
      await page.locator('#cmdList .cmd-item', { has: page.getByText(shortTitle, { exact: true }) }).first().click();
      await close(id);
    }
  });
}

scenario('Menu DS (celular): cabe na tela, com alvos de 44 px, e fecha devolvendo o foco', PHONE, '', async page => {
  const button = page.locator('.mobile-statusbar').getByRole('button', { name: 'Menu DS' });
  for (const [width, height] of [[390, 844], [320, 640], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await button.click();
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    await settled(page);
    const found = await page.evaluate(() => {
      const { left, right, top, bottom } = document.querySelector('#startMenu').getBoundingClientRect();
      return {
        fits: left >= 0 && right <= innerWidth && top >= document.querySelector('.mobile-statusbar').getBoundingClientRect().bottom && bottom <= innerHeight,
        small: [...document.querySelectorAll('#startMenu button')].filter(el => el.checkVisibility() && el.getBoundingClientRect().height < 44).map(el => el.textContent.trim()),
        cut: [...document.querySelectorAll('#startMenu strong')].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent),
        mark: document.querySelector('.mobile-statusbar .ds-mark').getBoundingClientRect().width >= 28,
        overflow: document.documentElement.scrollWidth - innerWidth
      };
    });
    assert.deepEqual(found, { fits: true, small: [], cut: [], mark: true, overflow: 0 }, `${width}x${height}`);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#startMenu').isVisible(), false);
    assert.equal(await button.evaluate(el => el === document.activeElement), true);
  }
});

/* ---- TestBot em cada lugar ---- */

for (const [lang, metric, limit] of [['pt', /72,5× e 8,1×/, /Nenhum bug real em produção foi encontrado/], ['en', /72\.5× and 8\.1×/, /No real production bug/i]]) {
  scenario(`TestBot (${lang}): o estudo mostra números, limites e situação`, DESKTOP, '#projetos/testbot', async page => {
    await page.click(`.taskbar [data-lang="${lang}"]`);
    const study = page.locator('#win-projetos [data-identity="testbot"]');
    assert.equal(await study.locator('.metrics').count(), 1);
    assert.match(await study.innerText(), metric);
    assert.match(await study.locator('.limits').innerText(), limit);
    assert.equal(await study.locator('.scheme:visible').count(), 1);
    assert.equal(await study.locator('a[target="_blank"]').count(), 0, 'código privado: sem link');
  });
}

/* ---- Resumo do caso: o que é, minha fatia, stack, resultado e limite ---- */

for (const [name, url, root, says] of [
  ['TestBot', '#projetos/testbot', '#win-projetos', [/com apoio de IA/, /402 testes/, /Nenhum bug real em produção/]],
  ['RiseUp', '#riseup', '#win-riseup', [/Integrei o Google Gemini/, /8 testes/, /Código privado/]],
  ['RiseUp, página', 'riseup.html', '.case-page-window', [/Integrei o Google Gemini/, /8 testes/, /Código privado/]]]) {
  for (const [size, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
    scenario(`resumo do caso (${name}, ${size}): responde tudo na primeira tela, sem rolar`, options, url, async page => {
      await settled(page);
      const brief = page.locator(`${root} .brief`);
      assert.deepEqual(await brief.locator('dt').allTextContents(), ['O que é', 'Minha fatia', 'Stack', 'Resultado', 'Limite']);
      for (const words of says) assert.match(await brief.innerText(), words);
      const [bottom, limit] = await brief.evaluate(el => {
        const frame = el.closest('.window-body')?.getBoundingClientRect().bottom ?? Infinity;
        const bar = document.querySelector('.case-shell-page .taskbar')?.getBoundingClientRect().top ?? Infinity;
        return [el.getBoundingClientRect().bottom, Math.min(frame, bar, innerHeight)];
      });
      assert.ok(bottom <= limit, `${bottom} > ${limit}`);
    });
  }
}

scenario('TestBot: a grade de números não deixa célula vazia', DESKTOP, '#projetos/testbot', async page => {
  for (const maximize of [false, true]) {
    if (maximize) await page.click('#win-projetos [data-action="max"]');
    await settled(page);
    const rows = await page.$$eval('.metrics > div', els => Object.values(Object.groupBy(els, el => Math.round(el.getBoundingClientRect().top))).map(row => row.length));
    assert.equal(new Set(rows).size, 1, rows.join());
  }
});

scenario('Sobre: cursos e idiomas ficam em colunas alinhadas', DESKTOP, '#sobre', async page => {
  await settled(page);
  assert.equal(new Set(await page.$$eval('#win-sobre .rows li > span', els => els.map(el => Math.round(el.getBoundingClientRect().left)))).size, 1);
});

scenario('RiseUp no celular: a barra da página cabe em uma linha', PHONE, 'riseup.html', async page => {
  assert.ok((await page.locator('.case-shell-page .taskbar').boundingBox()).height <= 60);
});

scenario('TestBot: aparece em Projetos, Mapa, Competências, Modo leitura, Terminal e busca', DESKTOP, '', async page => {
  for (const [hash, app] of [['projetos', 'projetos'], ['mapa', 'mapa'], ['competencias', 'competencias'], ['lista', 'recrutador']]) {
    await page.evaluate(value => { location.hash = value; }, hash);
    assert.ok(await page.locator(`#win-${app} [data-project="testbot"]`).count() > 0, hash);
  }
  await page.click('#win-recrutador [data-action="close"]');
  await page.click('.task-item[data-task-id="terminal"]');
  await page.fill('.terminal-input', 'cobaia');
  await page.press('.terminal-input', 'Enter');
  assert.equal(new URL(page.url()).hash, '#projetos/testbot');
  assert.match(await page.innerText('.terminal-output'), /Abrindo TestBot/);
});

/* ---- Diagramas ---- */

/* Letra menor que `least` na tela, texto fora da caixa ou caixa fora do desenho. */
const drawingProblems = (page, least) => page.evaluate(min => [...document.querySelectorAll('.scheme')].filter(el => el.checkVisibility()).flatMap(svg => {
  const where = svg.closest('[id]')?.id;
  const inside = (a, b) => a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5;
  const frame = svg.getBoundingClientRect();
  return [...svg.querySelectorAll('text')].flatMap(text => {
    const size = parseFloat(getComputedStyle(text).fontSize) * text.getScreenCTM().a;
    const box = text.closest('.scheme-node')?.querySelector('rect').getBoundingClientRect() ?? frame;
    const problems = [];
    if (size < min) problems.push(`${size.toFixed(1)} px`);
    if (!inside(text.getBoundingClientRect(), box)) problems.push('fora da caixa');
    if (!inside(box, frame)) problems.push('fora do desenho');
    return problems.map(problem => `${where} ${text.textContent}: ${problem}`);
  });
}), least);

for (const [name, options, least] of [['1366x768', DESKTOP, 10], ['1024x768', NOTEBOOK, 10], ['1280x585', { viewport: { width: 1280, height: 585 } }, 10], ['1920x945', WIDE, 10], ['390x844', PHONE, 12], ['844x390', PHONE_LANDSCAPE, 10], ['320x640', { ...PHONE, viewport: { width: 320, height: 640 } }, 10]]) {
  scenario(`diagramas (${name}): letras legíveis e dentro das caixas, nos dois idiomas`, options, '', async page => {
    const problems = [];
    for (const lang of ['pt', 'en']) {
      await page.evaluate(async code => (await import(new URL('js/core/i18n.js', location.href).href)).setLanguage(code), lang);
      for (const hash of ['', 'inicio', 'projetos', 'projetos/testbot', 'mapa']) {
        await page.evaluate(value => { location.hash = value; }, hash);
        await settled(page);
        assert.ok(hash === 'inicio' || await page.locator('.scheme:visible').count() > 0, hash);
        problems.push(...(await drawingProblems(page, least)).map(problem => `${lang} #${hash} ${problem}`));
      }
    }
    assert.deepEqual([...new Set(problems)], []);
  });
}

scenario('diagramas: um projeto só com `scheme` ganha o desenho das etapas; sem nada, o próprio nome', DESKTOP, '', async page => {
  const result = await page.evaluate(async () => {
    const { renderCover } = await import(new URL('js/apps/project-cover.js', location.href).href);
    const holder = document.createElement('div');
    const read = project => {
      holder.innerHTML = renderCover(project);
      const cover = holder.firstElementChild;
      return { label: cover.getAttribute('aria-label'), titles: [...cover.querySelectorAll('.scheme--full .scheme-title')].map(el => el.textContent), arrows: cover.querySelectorAll('.scheme--full .scheme-head').length };
    };
    return [read({ id: 'x', shortTitle: 'Projeto X', scheme: ['Django', 'Redis', '<b>'] }), read({ id: 'y', shortTitle: 'Projeto Y' })];
  });
  assert.deepEqual(result, [
    { label: 'Django → Redis → <b>', titles: ['Django', 'Redis', '<b>'], arrows: 2 },
    { label: 'Projeto Y', titles: ['Projeto Y'], arrows: 0 }
  ]);
});

/* ---- Rolagem lateral falsa ---- */

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
  scenario(`nada transborda dos cartões com brilho, do índice do mapa nem dos diagramas (${name})`, options, '', async page => {
    for (const hash of ['inicio', 'projetos', 'projetos/testbot', 'mapa']) {
      await page.evaluate(value => { location.hash = value; }, hash);
      await settled(page);
      const wide = await page.$$eval('.os-window.is-focused :is(.tilt, .map-index, .map-index *, .map-project, .scheme text)', els => els
        .filter(el => el.checkVisibility() && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline')
        .filter(el => !['auto', 'scroll'].includes(getComputedStyle(el).overflowX)).map(el => el.getAttribute('class') || el.tagName));
      assert.deepEqual(wide, [], hash);
    }
  });
}

runScenarios('Início e diagramas');
