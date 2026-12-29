/* Currículo: PDF atualizado, em uma página, e versão web legível. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { RESUMES, sourceMark } = require('../scripts/gerar-curriculo.cjs');
const { DESKTOP, PHONE, scenario, runScenarios, pageUrl } = require('./helpers.cjs');

test('currículo: o resumo é impessoal nos dois idiomas, como os tópicos', () => {
  const summary = file => fs.readFileSync(file, 'utf8').match(/<h2>(?:Resumo Profissional|Summary)<\/h2>\s*<p>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, '');
  const [pt, en] = RESUMES.map(({ html }) => summary(html));
  assert.doesNotMatch(pt, /\b(criei|criou|busco|busca|atuei|atuou|integrei|integrou|participou|desenvolveu)\b/i);
  assert.match(pt, /Objetivo: estágio ou vaga júnior\./);
  assert.match(pt, /TestBot[^.]*com apoio de IA/);
  assert.doesNotMatch(en, /\b(I|my|he|his|took|looking)\b/i);
  assert.match(en, /Goal: an internship or junior role\./);
  assert.match(en, /TestBot[^.]*with AI assistance/);
});

for (const { lang, html, pdf } of RESUMES) {
  const PAGE = `curriculo/${path.basename(html)}`;

  test(`currículo (${lang}): o PDF corresponde ao HTML atual e tem uma página`, () => {
    const file = fs.readFileSync(pdf, 'latin1');
    assert.ok(file.startsWith('%PDF-'));
    assert.ok(file.endsWith(sourceMark(html)), 'PDF desatualizado: rode npm run curriculo');
    assert.equal(file.match(/\/Type\s*\/Page\b/g).length, 1);
  });

  scenario(`currículo (${lang}): a impressão cabe em uma página, com folga`, DESKTOP, PAGE, async page => {
    await page.emulateMedia({ media: 'print' });
    await page.setViewportSize({ width: 794, height: 1123 });
    const free = await page.evaluate(() => {
      const sheet = document.querySelector('.page');
      sheet.style.minHeight = '0';
      return 297 * 96 / 25.4 - sheet.getBoundingClientRect().height;
    });
    assert.ok(free >= 15, `sobram ${free}px`);
  });

  scenario(`currículo (${lang}): no celular, texto legível, toque confortável e sem rolagem lateral`, PHONE, PAGE, async page => {
    const result = await page.evaluate(() => {
      const texts = [...document.querySelectorAll('body *')].filter(element =>
        element.checkVisibility() && [...element.childNodes].some(node => node.nodeType === 3 && node.data.trim()));
      return {
        small: texts.filter(element => parseFloat(getComputedStyle(element).fontSize) < 12).map(element => element.textContent),
        short: [...document.querySelectorAll('.toolbar a, .toolbar button')].filter(control => control.getBoundingClientRect().height < 44).length,
        overflow: document.documentElement.scrollWidth - innerWidth
      };
    });
    assert.deepEqual(result, { small: [], short: 0, overflow: 0 });
  });
}

scenario('currículo: o aplicativo oferece o PDF e a versão web', DESKTOP, '#curriculo', async page => {
  const links = page.locator('#win-curriculo a[href*="curriculo/"]');
  assert.deepEqual(await links.evaluateAll(items => items.map(item => item.getAttribute('href').split('.').pop())), ['pdf', 'html']);
  for (const link of await links.all()) {
    const response = await page.request.get(await link.evaluate(item => item.href));
    assert.equal(response.status(), 200);
  }
});

/* Todo link para o currículo segue o idioma: barra, abertura, tour, aplicativo,
   Modo Recrutador e busca, nos dois tamanhos de tela e na página do RiseUp. */
for (const [code, name] of [['pt', 'Curriculo_Davi_Steil'], ['en', 'Curriculo_Davi_Steil_EN']]) {
  for (const [size, options, bar] of [['computador', DESKTOP, '.taskbar'], ['celular', PHONE, '.mobile-statusbar']]) {
    scenario(`currículo (${code}, ${size}): todo link leva ao arquivo do idioma em uso`, options, '', async page => {
      await page.click(`${bar} [data-lang="${code}"]`);
      const links = () => page.$$eval('a[href*="curriculo/"]', els => els.filter(el => !el.closest('#staticProfile')).map(el => el.getAttribute('href')));
      const found = [];
      // No celular, só uma janela existe por vez.
      for (const hash of ['curriculo', 'lista']) {
        await page.evaluate(value => { location.hash = value; }, hash);
        await page.waitForFunction(id => document.querySelector('.os-window.is-focused')?.dataset.appId === id, { lista: 'recrutador' }[hash] ?? hash);
        found.push(...await links());
      }
      assert.ok(found.length >= 4, String(found.length));
      assert.deepEqual([...new Set(found)].sort(), [`curriculo/${name}.html`, `curriculo/${name}.pdf`]);
      await page.goto(pageUrl('riseup.html'));
      assert.deepEqual([...new Set(await links())], [`curriculo/${name}.pdf`]);
    });
  }

  scenario(`currículo (${code}): baixa e a busca abre o arquivo certo, sem aviso de idioma`, DESKTOP, '', async page => {
    await page.click(`.taskbar [data-lang="${code}"]`);
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('.taskbar [data-resume-pdf]')]);
    assert.equal(download.suggestedFilename(), `${name}.pdf`);
    await page.evaluate(() => { location.hash = 'curriculo'; });
    assert.doesNotMatch(await page.innerText('#win-curriculo'), /só em português|only in Portuguese|in Portuguese/i);
  });
}

runScenarios('Currículo');
