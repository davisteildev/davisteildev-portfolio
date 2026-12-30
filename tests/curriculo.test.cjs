/* Currículo: PDF atualizado, em uma página, e versão web legível. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { RESUMES, sourceMark } = require('../scripts/gerar-curriculo.cjs');
const { DESKTOP, PHONE, scenario, runScenarios, pageUrl } = require('./helpers.cjs');

/* Conferido no texto e nos endereços. O modo como o TestBot foi feito está no README e na página dele. */
const OUT = /DaviSteil08|8a3026309|davipereiracbatista|docker|postgres|DP-600|figma|lean canvas|font awesome|fluent|est[aá]gi|intern|claude|agentes de IA|apoio de IA|AI assistance|commits/i;
const CERTIFICATES = ['https://app.rocketseat.com.br/certificates/c38da8bb-a177-4204-b20d-4aba10cc669b', 'https://www.credly.com/badges/21b29f74-d8ea-4b5a-a7e7-f90e62bf6b8b/linked_in_profile'];

test('currículo: resumo impessoal, títulos e inglês exatos, um link por projeto e nada fora do combinado', () => {
  const summary = file => fs.readFileSync(file, 'utf8').match(/<h2>(?:Resumo Profissional|Summary)<\/h2>\s*<p>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, '');
  const [pt, en] = RESUMES.map(({ html }) => summary(html));
  assert.doesNotMatch(pt, /\b(criei|criou|busco|busca|atuei|atuou|integrei|integrou|participou|desenvolveu)\b/i);
  assert.match(pt, /Objetivo: vaga de Back-end Júnior\./);
  assert.doesNotMatch(en, /\b(I|my|he|his|took|looking)\b/i);
  assert.match(en, /Goal: a Junior Back-end role\./);
  const [pageA, pageB] = RESUMES.map(({ html }) => fs.readFileSync(html, 'utf8'));
  assert.ok(pageA.includes('>Estudante de Ciência da Computação | Desenvolvedor Back-end Júnior | Python • FastAPI • SQL • APIs REST<'));
  assert.ok(pageB.includes('>Computer Science Student | Junior Back-end Developer | Python • FastAPI • REST APIs • SQL<'));
  assert.ok(pageA.includes('Inglês Intermediário-Avançado — Cambridge English B2'));
  assert.ok(pageB.includes('English: Upper-Intermediate (Cambridge B2)'));
  const site = 'https://davisteildev.github.io/';
  for (const page of [pageA, pageB]) {
    assert.doesNotMatch(page, OUT);
    const items = [...page.matchAll(/<article class="item">([\s\S]*?)<\/article>/g)].map(match => match[1]);
    assert.equal(items.length, 7, 'cinco projetos, Access e monitoria');
    for (const item of items) assert.match(item, /<a href="https:/);
    for (const link of [`${site}davisteildev-portfolio/riseup.html`, `${site}davisteildev-portfolio/#projetos/testbot`, `${site}The-Weather-App/`, `${site}RetroSound/`, ...CERTIFICATES]) assert.ok(page.includes(`href="${link}"`), link);
  }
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
   Modo leitura e busca, nos dois tamanhos de tela e na página do RiseUp. */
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
