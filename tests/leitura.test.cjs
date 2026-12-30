/* Modo leitura: uma folha só, com âncoras, tecnologias que levam à prova e saída à vista. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, scenario, runScenarios, settled } = require('./helpers.cjs');

const NOTEBOOK = { viewport: { width: 1024, height: 768 } };
const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const hash = page => new URL(page.url()).hash;
const sheet = '#win-recrutador';
const tech = name => `${sheet} [data-tech="${name}"]`;
const setLanguage = (page, lang) => page.click(`[data-lang="${lang}"]:visible`);

/* Elementos que não estão inteiros à vista, ou têm outra coisa por cima. */
const outOfSight = (page, selectors) => page.evaluate(list => list.flatMap(selector => {
  const el = document.querySelector(selector);
  const { left, top, right, bottom } = el.getBoundingClientRect();
  const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
  const seen = left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight && (el.contains(hit) || hit?.contains(el));
  return seen ? [] : [`${selector} em ${[left, top, right, bottom].map(Math.round)}, sob ${hit?.className || hit?.tagName}`];
}), selectors);

/* ---- Endereço ---- */

scenario('leitura: #leitura abre a mesma folha que #lista, também ao recarregar', DESKTOP, '#leitura', async page => {
  assert.equal(await front(page), 'recrutador');
  await page.reload();
  assert.equal(await front(page), 'recrutador');
  assert.equal(hash(page), '#leitura');
  assert.deepEqual(await page.$$eval('.mode-switch [aria-pressed="true"]', els => els.map(el => el.dataset.mode)), ['leitura']);
});

scenario('leitura: pedir a folha que já está aberta por #leitura não cria outra entrada no histórico', DESKTOP, '#leitura', async page => {
  const before = await page.evaluate(() => history.length);
  await page.keyboard.press('Control+k');
  await page.keyboard.type('recrutador');
  await page.keyboard.press('Enter');
  assert.equal(await front(page), 'recrutador');
  assert.equal(await page.evaluate(() => history.length), before);
});

scenario('leitura: no celular, sair de #leitura volta à tela inicial', PHONE, '#leitura', async page => {
  await page.tap(`${sheet} [data-leave] >> nth=0`);
  await page.waitForFunction(() => !document.querySelector('.os-window:not(.is-leaving)'));
  assert.equal(hash(page), '');
});

/* ---- Entrar e sair ---- */

for (const [name, options] of [['1366x768', DESKTOP], ['1024x768', NOTEBOOK], ['390x844', PHONE]]) {
  for (const lang of ['pt', 'en']) {
    scenario(`leitura (${name}, ${lang}): entra e sai em um clique, com os dois botões à vista`, options, '', async page => {
      await setLanguage(page, lang);
      const enter = page.locator('.identity').getByRole('button', { name: lang === 'pt' ? 'Modo leitura' : 'Reading mode', exact: true });
      assert.equal(await enter.count(), 1);
      await enter.click();
      await settled(page);
      assert.equal(await front(page), 'recrutador');
      assert.deepEqual(await outOfSight(page, [`${sheet} [data-leave]`, `${sheet} .lead`, `${sheet} [data-copy-email]`, `${sheet} a[href$=".pdf"]`]), []);
      const leave = page.locator(sheet).getByRole('button', { name: lang === 'pt' ? 'Voltar para a área de trabalho' : 'Back to the desktop' }).first();
      await leave.click();
      await settled(page);
      assert.equal(await front(page), null);
      assert.equal(await page.locator('.identity h1').isVisible(), true);
    });
  }
}

/* ---- A folha ---- */

for (const [size, options] of [['1366x768', DESKTOP], ['390x844', PHONE]]) {
  scenario(`leitura (${size}): as âncoras levam a cada parte e o foco vai junto`, options, '#leitura', async page => {
    const jumps = await page.$$eval(`${sheet} [data-jump]`, els => els.map(el => [el.textContent.trim(), el.dataset.jump]));
    assert.deepEqual(jumps.map(([name]) => name), ['Resumo', 'Projetos', 'Tecnologias', 'Experiência', 'Contato']);
    for (const [name, target] of jumps) {
      await page.focus(`${sheet} [data-jump="${target}"]`);
      await page.keyboard.press('Enter');
      await settled(page);
      const { part, hidden } = await page.evaluate(() => {
        const el = document.activeElement;
        const bar = document.querySelector('.sheet-bar').getBoundingClientRect();
        const { top, bottom } = el.getBoundingClientRect();
        const covered = getComputedStyle(document.querySelector('.sheet-bar')).position === 'sticky' && top < bar.bottom;
        return { part: el.closest('section, header').dataset.part, hidden: covered || top < 0 || bottom > innerHeight };
      });
      assert.equal(part, target);
      assert.equal(hidden, false, `${name}: o título fica à vista`);
    }
  });
}

scenario('leitura: títulos em ordem, sem pular nível', DESKTOP, '#leitura', async page => {
  const levels = await page.$$eval(`${sheet} :is(h2, h3, h4, h5)`, els => els.filter(el => el.checkVisibility()).map(el => Number(el.tagName[1])));
  assert.ok(levels.length > 10);
  levels.slice(1).forEach((level, i) => assert.ok(level - levels[i] <= 1, levels.join(' ')));
});

/* ---- Tecnologias ---- */

scenario('leitura: cada tecnologia tem o marcador, fora do nome acessível, em quatro grupos', DESKTOP, '#leitura', async page => {
  const { skills } = await import('../js/data/profile.js');
  const groups = await page.$$eval(`${sheet} .tech-group`, els => els.map(el => [el.querySelector('h4').textContent, [...el.querySelectorAll('.tech')].map(item => item.lastElementChild.textContent)]));
  assert.deepEqual(groups, skills.map(({ group, items }) => [group, items.map(item => item.name)]));
  const markers = await page.$$eval(`${sheet} .tech-marker`, els => els.map(el => {
    const style = getComputedStyle(el);
    const probe = document.createElement('i');
    probe.style.color = 'var(--accent)';
    el.append(probe);
    const accent = getComputedStyle(probe).color;
    probe.remove();
    return [el.textContent, el.getAttribute('aria-hidden'), /IBM Plex Mono/.test(style.fontFamily), style.color === accent].join();
  }));
  assert.equal(markers.length, skills.flatMap(({ items }) => items).length);
  assert.deepEqual([...new Set(markers)], ['>,true,true,true']);
  assert.equal(await page.locator(sheet).getByRole('button', { name: 'Python', exact: true }).count(), 1, 'o leitor de tela ouve só o nome');
});

scenario('leitura: escolher uma tecnologia mostra a prova, e escolher de novo desfaz', DESKTOP, '#leitura', async page => {
  const result = page.locator(`${sheet} .tech-result`);
  const idle = await result.innerText();
  await page.focus(tech('MySQL'));
  await page.keyboard.press('Enter');
  assert.equal(await page.getAttribute(tech('MySQL'), 'aria-pressed'), 'true');
  assert.deepEqual(await result.locator('[data-project]').allInnerTexts(), ['RiseUp']);
  await page.click(tech('Python'));
  assert.equal(await page.locator(`${sheet} .tech[aria-pressed="true"]`).count(), 1, 'uma por vez');
  assert.deepEqual(await result.locator('[data-project]').allInnerTexts(), ['RiseUp', 'TestBot']);
  // Sem projeto, a nota diz de onde vem.
  await page.click(tech('Git'));
  assert.match(await result.innerText(), /Versionamento deste portfólio/);
  await page.click(tech('Git'));
  assert.equal(await result.innerText(), idle);
  assert.equal(await page.locator(`${sheet} .tech[aria-pressed="true"]`).count(), 0);
  await page.click(tech('Ollama'));
  await result.locator('[data-project="testbot"]').click();
  assert.equal(hash(page), '#projetos/testbot');
});

scenario('leitura: escolher uma tecnologia não move a página, e a escolha sobrevive à troca de idioma', DESKTOP, '#leitura', async page => {
  await page.locator(tech('Python')).scrollIntoViewIfNeeded();
  await settled(page);
  const place = () => page.$eval(tech('Python'), el => el.getBoundingClientRect().top);
  const before = await place();
  await page.click(tech('Python'));
  assert.equal(await place(), before);
  await setLanguage(page, 'en');
  assert.equal(await page.getAttribute(tech('Python'), 'aria-pressed'), 'true');
  assert.match(await page.innerText(`${sheet} .tech-result`), /RiseUp\s+TestBot/);
});

for (const [name, options, size] of [['1366x768', DESKTOP, 40], ['1024x768', NOTEBOOK, 40], ['390x844', PHONE, 44], ['320x700', { ...PHONE, viewport: { width: 320, height: 700 } }, 44]]) {
  for (const lang of ['pt', 'en']) {
    scenario(`leitura (${name}, ${lang}): nada estoura e todo alvo tem ao menos ${size} px`, options, '#leitura', async page => {
      // No celular, a folha cobre o botão de idioma.
      await page.evaluate(value => localStorage.setItem('davios-lang', value), lang);
      await page.reload();
      await settled(page);
      const found = await page.$eval(sheet, (root, min) => {
        const seen = [...root.querySelectorAll('.recruiter *')].filter(el => el.checkVisibility());
        return {
          estouro: seen.filter(el => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 1 && getComputedStyle(el).display !== 'inline').map(el => el.className || el.tagName),
          // Um nome em duas linhas não separa o marcador dele.
          quebrados: seen.filter(el => el.matches('.tech')).filter(el => el.firstElementChild.getBoundingClientRect().top - el.lastElementChild.getBoundingClientRect().top > 4).map(el => el.textContent),
          pequenos: seen.filter(el => el.matches('button, a')).filter(el => el.offsetHeight < min || el.offsetWidth < min).map(el => `${el.textContent.trim()} ${el.offsetWidth}x${el.offsetHeight}`)
        };
      }, size);
      assert.deepEqual(found, { estouro: [], quebrados: [], pequenos: [] });
    });
  }
}

runScenarios('Modo leitura');
