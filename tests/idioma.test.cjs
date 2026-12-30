/* Português e inglês: interface, aplicativos, busca, persistência e textos sem tradução. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { ROOT, DESKTOP, PHONE, scenario, runScenarios, settled, pageUrl } = require('./helpers.cjs');

const HASHES = ['inicio', 'mapa', 'projetos', 'projetos/testbot', 'projetos/weather', 'projetos/retrosound', 'riseup', 'sobre', 'competencias', 'curriculo', 'terminal', 'contato', 'laboratorio', 'lixeira', 'sistema', 'lista'];
const lang = page => page.getAttribute('html', 'lang');
const toEnglish = page => page.click('.taskbar [data-lang="en"]');
const missing = page => page.evaluate(async () => {
  const { missingTranslations } = await import(new URL('js/core/i18n.js', location.href).href);
  return [...missingTranslations];
});

/* Texto visível e nomes acessíveis que ainda parecem português. */
const portuguese = page => page.evaluate(() => {
  const NAMES = /Brasília|Português|Introdução ao Pentest na Prática|\S+@gmail\.com|(?:linkedin|github)\.com\/\S+/g;
  const WORDS = /[ãõçâêô]|\b(?:não|você|para|com|abrir|projeto|projetos|vaga|vagas|sobre|uma|dos|das|fechar|buscar|voltar|código)\b/i;
  const found = [];
  const check = text => { if (WORDS.test(text.replace(NAMES, ''))) found.push(text.trim().slice(0, 80)); };
  for (const el of document.querySelectorAll('body *')) {
    if (!el.checkVisibility() || el.closest('[lang="pt-BR"]')) continue;
    for (const node of el.childNodes) if (node.nodeType === 3) check(node.data);
    for (const name of ['aria-label', 'title', 'placeholder', 'alt']) if (el.hasAttribute(name)) check(el.getAttribute(name));
  }
  return [...new Set(found)];
});

scenario('idioma: começa em português e troca na hora, sem recarregar nem perder as janelas', DESKTOP, '#contato', async page => {
  assert.equal(await lang(page), 'pt-BR');
  assert.equal(await page.getAttribute('.taskbar [data-lang="pt"]', 'aria-pressed'), 'true');
  await page.evaluate(() => { window.sameVisit = true; });
  await toEnglish(page);
  assert.equal(await lang(page), 'en');
  assert.equal(await page.getAttribute('.taskbar [data-lang="en"]', 'aria-pressed'), 'true');
  assert.equal(await page.innerText('#win-contato .window-title'), 'Contact');
  assert.match(await page.innerText('#win-contato .window-body'), /Copy e-mail/);
  assert.equal(await page.getAttribute('.desktop-icon[data-app-id="projetos"]', 'aria-label'), 'Open Projects');
  assert.match(await page.title(), /Interactive Portfolio/);
  assert.equal(await page.locator('.os-window').count(), 1);
  assert.equal(await page.evaluate(() => window.sameVisit), true);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.lang), 'en', 'o foco fica no botão');
  await page.click('.taskbar [data-lang="pt"]');
  assert.equal(await lang(page), 'pt-BR');
  assert.equal(await page.innerText('#win-contato .window-title'), 'Contato');
  assert.equal(await page.getAttribute('.desktop-icon[data-app-id="projetos"]', 'aria-label'), 'Abrir Projetos');
});

scenario('idioma: a escolha vale após recarregar e na página do RiseUp', DESKTOP, '', async page => {
  await toEnglish(page);
  await page.reload();
  assert.equal(await lang(page), 'en');
  assert.equal(await page.innerText('.identity-goal strong'), 'Open to Junior Back-end roles.');
  await page.goto(pageUrl('riseup.html'));
  assert.equal(await lang(page), 'en');
  assert.match(await page.innerText('.case-content'), /What I built and reviewed/);
  await page.click('[data-lang="pt"]');
  assert.match(await page.innerText('.case-content'), /O que eu construí e revisei/);
  await page.goto(pageUrl(''));
  assert.equal(await lang(page), 'pt-BR');
});

scenario('idioma: um valor salvo inválido volta ao português', DESKTOP, '', async page => {
  await page.evaluate(() => localStorage.setItem('davios-lang', 'xx'));
  await page.reload();
  assert.equal(await lang(page), 'pt-BR');
  assert.equal(await page.getAttribute('.taskbar [data-lang="pt"]', 'aria-pressed'), 'true');
});

scenario('idioma: a tela interna aberta continua aberta', DESKTOP, '#projetos/weather', async page => {
  await toEnglish(page);
  assert.equal(await page.locator('#win-projetos [data-identity="weather"] .study-content').count(), 1);
  assert.match(await page.innerText('#win-projetos .study-content'), /Only the latest request counts/);
});

for (const [code, terms] of [['pt', [['vinil', /RetroSound/], ['vinyl', /RetroSound/], ['weather', /Weather/], ['currículo', /Currículo/], ['skills', /Competências/]]],
  ['en', [['vinyl', /RetroSound/], ['vinil', /RetroSound/], ['clima', /Weather/], ['resume', /résumé/i], ['competencias', /Skills/], ['light theme', /Light theme/], ['junior role', /Contact/]]]]) {
  scenario(`idioma: a busca encontra nos dois idiomas (${code})`, DESKTOP, '', async page => {
    await page.click(`.taskbar [data-lang="${code}"]`);
    for (const [text, expected] of terms) {
      await page.keyboard.press('Control+k');
      await page.fill('#cmdInput', text);
      assert.match(await page.innerText('#cmdList'), expected, text);
      await page.keyboard.press('Escape');
    }
    await page.keyboard.press('Control+k');
    await page.fill('#cmdInput', 'retrosound');
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, '#projetos/retrosound');
  });
}

scenario('idioma: em inglês não sobra texto em português no computador', DESKTOP, '', async page => {
  await toEnglish(page);
  const found = {};
  const inspect = async name => {
    const texts = await portuguese(page);
    if (texts.length) found[name] = texts;
  };
  for (const hash of HASHES) {
    await page.evaluate(value => { location.hash = value; }, hash);
    await inspect(hash);
    await page.click('.os-window.is-focused [data-action="min"]');
  }
  await inspect('área de trabalho');
  await page.evaluate(() => { location.hash = 'mapa'; });
  for (const id of ['backend', 'frontend', 'qualidade', 'impacto']) {
    await page.click(`#win-mapa [data-domain-pick="${id}"]`);
    await inspect(`mapa ${id}`);
  }
  await page.evaluate(() => { location.hash = 'leitura'; });
  for (const name of ['', 'C', 'Git', 'GitHub', 'Python']) {
    if (name) await page.click(`#win-recrutador [data-tech="${name}"]`);
    await inspect(`leitura ${name}`);
  }
  await page.click('#win-recrutador [data-leave]:visible');
  await page.click('#win-mapa [data-action="close"]');
  await page.click('.identity [data-start-tour]');
  for (let step = 1; step <= 4; step += 1) {
    await inspect(`tour ${step}`);
    await page.click('#tour [data-tour="next"]');
  }
  await page.click('#startBtn');
  await inspect('menu');
  await page.click('#clockBtn');
  await inspect('relógio');
  for (const text of ['', 'python', 'zzzz']) {
    await page.keyboard.press('Control+k');
    await page.fill('#cmdInput', text);
    await inspect(`busca ${text}`);
    await page.keyboard.press('Escape');
  }
  await page.click('.task-item[data-task-id="terminal"]');
  for (const command of ['help', 'whoami', 'davifetch', 'shortcuts', 'tiles', 'party', 'testbot', 'ls', 'open', 'search', 'search zzzz', 'theme', 'lang', 'lang en', 'email', 'unknown', 'sudo hire']) {
    await page.fill('.terminal-input', command);
    await page.press('.terminal-input', 'Enter');
  }
  await page.click('.task-item[data-task-id="terminal"]');
  await inspect('terminal');
  assert.deepEqual(found, {});
  assert.deepEqual(await missing(page), []);
});

scenario('idioma: no celular, troca pela barra do topo e não sobra português', PHONE, '', async page => {
  await page.tap('.mobile-statusbar [data-lang="en"]');
  assert.equal(await lang(page), 'en');
  assert.deepEqual(await portuguese(page), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  await page.goto(pageUrl('riseup.html'));
  assert.deepEqual(await portuguese(page), []);
  assert.deepEqual(await missing(page), []);
});

scenario('idioma: o terminal troca com o comando idioma', DESKTOP, '#terminal', async page => {
  await page.keyboard.type('idioma en');
  await page.keyboard.press('Enter');
  assert.equal(await lang(page), 'en');
  assert.match(await page.innerText('.terminal-output'), /Open to Junior Back-end roles/);
  assert.equal(await page.evaluate(() => document.activeElement.matches('.terminal-input')), true, 'dá para continuar digitando');
});

scenario('idioma: o resumo estático continua marcado como português', { ...DESKTOP }, '', async page => {
  assert.equal(await page.getAttribute('#staticProfile', 'lang'), 'pt-BR');
  await settled(page);
});

test('idioma: toda tradução tem texto e ainda é usada', async () => {
  const flat = text => text.replace(/\s+/g, ' ');
  const { en } = await import(pathToFileURL(path.join(ROOT, 'js/data/en.js')).href);
  const files = fs.readdirSync(path.join(ROOT, 'js'), { recursive: true }).filter(name => name.endsWith('.js') && !name.endsWith('en.js')).map(name => path.join('js', name));
  const source = ['index.html', 'riseup.html', ...files].map(name => fs.readFileSync(path.join(ROOT, name), 'utf8')).join('\n');
  // No HTML, & é &amp;.
  const site = flat(source.replaceAll('&amp;', '&'));
  for (const [key, value] of Object.entries(en)) {
    assert.ok(value.trim(), `sem tradução: ${key}`);
    assert.ok(site.includes(flat(key.replaceAll('&amp;', '&'))), `tradução sem uso: ${key}`);
    // As lacunas {n} precisam ser as mesmas nos dois idiomas.
    assert.deepEqual((value.match(/\{\w+\}/g) ?? []).sort(), (key.match(/\{\w+\}/g) ?? []).sort(), key);
  }
});

scenario('idioma: em inglês, Tab completa os nomes que a ajuda mostra', DESKTOP, '#terminal', async page => {
  await page.click('.taskbar [data-lang="en"]');
  const input = page.locator('#win-terminal input');
  for (const [typed, expected] of [['pro', 'projects'], ['open w', 'open weather'], ['theme cl', 'theme claro'], ['abrir w', 'abrir weather']]) {
    await input.fill(typed);
    await input.press('Tab');
    assert.equal((await input.inputValue()).trim(), expected);
    await input.focus();
  }
});

/* Textos que existem no dicionário do outro idioma. Não depende de uma lista de
   palavras e vale nos dois sentidos: inglês no modo PT também é erro. */
const foreign = (page, language) => page.evaluate(async code => {
  const { en } = await import(new URL('js/data/en.js', location.href).href);
  const clean = text => text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const pairs = Object.entries(en).map(([key, value]) => [clean(key), clean(value)]);
  const own = new Set(pairs.map(pair => pair[code === 'pt' ? 0 : 1]));
  const other = new Set(pairs.map(pair => pair[code === 'pt' ? 1 : 0]).filter(text => !own.has(text)));
  // "CV" vale nos dois idiomas.
  other.delete('CV');
  const found = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!el.checkVisibility() || el.closest('[data-lang]')) continue;
    const texts = [...el.childNodes].filter(node => node.nodeType === 3).map(node => node.data);
    texts.push(...['aria-label', 'title', 'placeholder', 'alt'].map(name => el.getAttribute(name) ?? ''));
    found.push(...texts.map(clean).filter(text => other.has(text)));
  }
  return [...new Set(found)];
}, language);

for (const [name, options, bar, search] of [['computador', DESKTOP, '.taskbar', '.taskbar-search'], ['celular', PHONE, '.mobile-statusbar', '.mobile-dock [data-open-search]']]) {
  for (const code of ['pt', 'en']) {
    scenario(`idioma: nenhum texto do outro idioma (${name}, ${code})`, options, '', async page => {
      await page.click(`${bar} [data-lang="${code}"]`);
      const found = {};
      const inspect = async place => {
        const texts = await foreign(page, code);
        if (texts.length) found[place] = texts;
      };
      await inspect('início');
      for (const hash of HASHES) {
        await page.evaluate(value => { location.hash = value; }, hash);
        await inspect(hash);
      }
      await page.goto(pageUrl('riseup.html'));
      await inspect('página do RiseUp');
      // Sem as janelas da visita anterior, que cobririam a apresentação.
      await page.evaluate(() => localStorage.removeItem('davios-layout'));
      await page.goto(pageUrl(''));
      await page.click('.identity [data-start-tour]');
      for (let step = 1; step <= 4; step += 1) {
        await inspect(`tour ${step}`);
        await page.click('#tour [data-tour="next"]');
      }
      await page.goto('about:blank');
      await page.goto(pageUrl(''));
      for (const text of ['', 'riseup', 'skills', 'zzzz']) {
        await page.click(search);
        await page.fill('#cmdInput', text);
        await inspect(`busca "${text}"`);
        await page.keyboard.press('Escape');
      }
      assert.deepEqual(found, {});
    });
  }
}

scenario('idioma: em inglês, o RiseUp tem um nome só', DESKTOP, '#lista', async page => {
  await toEnglish(page);
  assert.doesNotMatch(await page.innerText('#win-recrutador'), /Padaria/);
  await page.keyboard.press('Control+k');
  await page.fill('#cmdInput', 'padaria');
  assert.match(await page.innerText('#cmdList'), /RiseUp — Dona Cuca Bakery/);
});

runScenarios('Idioma');
