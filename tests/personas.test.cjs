/* As cinco pessoas que mais importam para este site. Cada critério passa ou não passa, no
   navegador real; docs/personas-relatorio.md compara o resultado com a versão anterior. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, DESKTOP, PHONE, scenario, runScenarios, settled, pageUrl } = require('./helpers.cjs');
const { lowContrast } = require('./contraste.cjs');

const NOTEBOOK = { viewport: { width: 1024, height: 768 } };
const EMAIL = 'davipsteil@gmail.com';
const THEMES = ['obsidian', 'claro', 'crt', 'midnight', 'paper-dark'];
const APPS = ['inicio', 'mapa', 'projetos', 'projetos/testbot', 'riseup', 'sobre', 'competencias', 'curriculo', 'terminal', 'contato', 'laboratorio', 'lixeira', 'leitura', 'sistema'];
const front = page => page.evaluate(() => document.querySelector('.os-window.is-focused')?.dataset.appId ?? null);
const hash = page => new URL(page.url()).hash;
const setLanguage = (page, lang) => page.click(`[data-lang="${lang}"]:visible`);
const goTo = (page, target) => page.evaluate(value => { location.hash = value; }, target);

/* O que não está inteiro à vista, sem rolar, ou tem outra coisa por cima. */
const outOfSight = (page, selectors) => page.evaluate(list => list.flatMap(selector => {
  const items = [...document.querySelectorAll(selector)].filter(el => el.checkVisibility());
  if (!items.length) return [`${selector}: não existe`];
  return items.flatMap(el => {
    const { left, top, right, bottom } = el.getBoundingClientRect();
    const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    // O botão transparente do cartão fica por cima dele de propósito.
    const seen = left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight
      && (el.contains(hit) || hit?.contains(el) || (hit?.matches('.home-card-open') && hit.parentElement.contains(el)));
    return seen ? [] : [`${selector}: "${el.textContent.trim().slice(0, 30)}" em ${[left, top, right, bottom].map(Math.round)}`];
  });
}), selectors);

const sideways = page => page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);

/* ---- 1. Adolescentes: clicam em tudo, rápido e fora de ordem ---- */

/* O que uma área de trabalho consistente nunca tem. */
const inconsistencies = page => page.evaluate(() => {
  const found = [];
  if (document.scrollingElement.scrollWidth > innerWidth) found.push('rolagem lateral');
  if (document.querySelector('[aria-busy="true"]')) found.push('conteúdo que não chegou');
  if (document.querySelector('.confetti-piece')) found.push('confete que não sumiu');
  if (document.querySelectorAll('.os-window.is-focused').length > 1) found.push('duas janelas em uso');
  for (const win of document.querySelectorAll('.os-window')) {
    const id = win.dataset.appId;
    const button = document.querySelector(`[data-task-id="${id}"]`);
    if (win.matches('.is-leaving')) found.push(`${id}: não terminou de fechar`);
    if (!button?.matches('.is-open')) found.push(`${id}: sem botão na barra`);
    if (!win.querySelector('.window-body').textContent.trim()) found.push(`${id}: vazia`);
    if (!win.checkVisibility()) {
      if (!button?.matches('.is-minimized')) found.push(`${id}: sumiu sem estar minimizada`);
      continue;
    }
    const { left, top, right } = win.querySelector('.window-titlebar').getBoundingClientRect();
    if (top < 0 || top > innerHeight - 60 || right < 60 || left > innerWidth - 60) found.push(`${id}: fora do alcance`);
  }
  return found;
});

/* Sorteio com semente: o caos é sempre o mesmo, e uma falha se repete. */
function dice(seed) {
  let state = seed;
  return size => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return Math.floor(state / 2147483648 * size);
  };
}

for (const seed of [7, 2026]) {
  scenario(`adolescentes: 90 ações rápidas e fora de ordem não quebram a área de trabalho (semente ${seed})`, { ...DESKTOP, hurried: true }, '', async page => {
    await page.waitForSelector('html[data-ready]');
    // Um clique ao acaso pode cair em um link para outro site, que está certo em abrir. Aqui ele não sai.
    await page.evaluate(() => addEventListener('click', event => { if (event.target.closest?.('a[href^="http"], a[href^="mailto:"]')) event.preventDefault(); }, true));
    const roll = dice(seed);
    const pick = list => list[roll(list.length)];
    const spot = () => [40 + roll(1286), 40 + roll(640)];
    // O centro de um controle visível, sem esperar que ele pare.
    const hit = async selector => {
      const spots = await page.$$eval(selector, els => els.filter(el => el.checkVisibility()).map(el => el.getBoundingClientRect())
        .map(({ left, top, width, height }) => [left + width / 2, top + height / 2]).filter(([x, y]) => x > 0 && y > 0 && x < innerWidth && y < innerHeight));
      if (spots.length) await page.mouse.click(...pick(spots));
    };
    const drag = async ([x, y]) => {
      const bar = await page.$$eval('.os-window.is-focused .window-title', ([el]) => { const box = el?.getBoundingClientRect(); return box && [box.left + 5, box.top + 5]; });
      if (!bar) return;
      await page.mouse.move(...bar);
      await page.mouse.down();
      await page.mouse.move(x, y, { steps: 2 });
      await page.mouse.up();
    };
    const theme = async () => { await hit('#clockBtn'); await hit('#trayPopover [data-theme-picker] button'); };
    const actions = [
      () => hit('.desktop-icon'), () => hit('.desktop-icon'), () => hit('.task-item'), () => hit('.task-item'),
      () => page.mouse.click(...spot()), () => page.mouse.dblclick(...spot()),
      () => drag(spot()), () => drag([0, 300]), () => drag([1365, 300]), () => drag([700, 0]),
      () => hit('[data-action="min"]'), () => hit('[data-action="max"]'), () => hit('[data-action="close"]'),
      () => hit('#showDesktop'), () => hit('#startBtn'), () => hit('.mode-switch button'), theme, theme,
      () => hit('.taskbar [data-lang]'), () => page.keyboard.press('Escape')
    ];
    for (let turn = 0; turn < 90; turn += 1) await pick(actions)();
    await page.waitForFunction(() => !document.querySelector('.is-leaving, [aria-busy="true"]'));
    await settled(page);
    assert.deepEqual(await inconsistencies(page), []);
    // Depois da bagunça, tudo ainda fecha.
    await page.evaluate(() => { while (document.querySelector('.os-window:not(.is-leaving)')) document.querySelector('.os-window:not(.is-leaving) [data-action="close"]').click(); });
    await page.waitForFunction(() => !document.querySelector('.os-window'));
    assert.deepEqual(await outOfSight(page, ['.identity h1', '.identity .btn']), []);
  });
}

scenario('adolescentes: papel de parede, temas e brincadeiras do terminal respondem, e Esc pula a inicialização', DESKTOP, '', async page => {
  // Só onde não há ícone, texto nem cartão: à direita da apresentação, embaixo.
  const [x, y] = await page.evaluate(() => {
    for (let top = innerHeight - 90; top > 60; top -= 20) {
      for (let left = innerWidth - 20; left > 0; left -= 20) if (document.elementFromPoint(left, top)?.matches('.wallpaper, .wallpaper *, .desktop')) return [left, top];
    }
    return [0, 0];
  });
  const turned = () => page.$$eval('.tiles:not(.tiles--mark) .tile', els => els.filter(el => el.style.rotate).length);
  for (let click = 0; click < 25; click += 1) await page.mouse.click(x, y);
  assert.equal(await turned(), 0, 'o fundo fica quieto');
  assert.equal(await page.locator('.os-window').count(), 0);

  await page.click('#clockBtn');
  for (const id of [...THEMES, ...THEMES]) await page.click(`#trayPopover [data-theme-btn="${id}"]`);
  await page.waitForFunction(id => document.documentElement.dataset.theme === id, THEMES.at(-1));

  await goTo(page, 'terminal');
  const type = async command => {
    await page.fill('.terminal-input', command);
    await page.press('.terminal-input', 'Enter');
  };
  for (const [command, answer] of [['davifetch', /DaviOS/], ['azulejos', /Azulejos girados/], ['tiles', /Azulejos girados/], ['festa', /Festa liberada/], ['party', /Festa liberada/]]) {
    await type('clear');
    await type(command);
    assert.match(await page.innerText('.terminal-output'), answer, command);
  }
  assert.ok(await turned() > 200, 'no terminal, os azulejos giram');
  for (const command of ['reiniciar', 'reboot']) {
    await goTo(page, 'terminal');
    await type(command);
    assert.equal(await page.locator('#rebootOverlay').isVisible(), true, command);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#rebootOverlay').hidden && !document.querySelector('.os-window'));
    assert.equal(hash(page), '', 'o endereço também volta ao início');
  }
  await page.waitForFunction(() => !document.querySelector('.confetti-piece'));
  assert.deepEqual(await inconsistencies(page), []);
});

/* ---- 2. Devs front-end sêniores: abrem o DevTools antes de ler ---- */

/* Pior caso da rede lenta, sem depender de tempo: o JavaScript e as fontes só chegam depois
   de a página estar pintada, e juntos. */
for (const [url, script] of [['', 'js/main.js'], ['riseup.html', 'js/riseup-page.js']]) {
  for (const lang of ['pt', 'en']) {
    scenario(`devs: com o JavaScript atrasado, ${url || 'index.html'} (${lang}) fica em CLS de até 0,002, com folga para a meta de 0,006`, { ...DESKTOP, hurried: true }, 'favicon.svg', async page => {
      await page.addInitScript(language => {
        localStorage.setItem('davios-lang', language);
        window.shifts = [];
        new PerformanceObserver(list => window.shifts.push(...list.getEntries().filter(entry => !entry.hadRecentInput)
          .map(({ value, sources }) => ({ value, sources: sources.map(({ node }) => node?.className || node?.nodeName) })))).observe({ type: 'layout-shift', buffered: true });
      }, lang);
      let release;
      const held = new Promise(resolve => { release = resolve; });
      await page.context().route(target => target.pathname.endsWith(script) || target.pathname.endsWith('.woff2'), async route => { await held; await route.continue(); });
      await page.goto(pageUrl(url), { waitUntil: 'commit' });
      await page.waitForFunction(() => document.querySelector('.taskbar, .case-shell-page') && performance.getEntriesByType('paint').length);
      release();
      await page.waitForSelector('html[data-ready]');
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      await settled(page);
      const shifts = await page.evaluate(() => window.shifts);
      const total = shifts.reduce((sum, { value }) => sum + value, 0);
      assert.ok(total <= 0.002, `${total.toFixed(4)}: ${JSON.stringify(shifts)}`);
    });
  }
}

scenario('devs: endereços diretos abrem no lugar certo e continuam nele ao recarregar', DESKTOP, '', async page => {
  for (const [target, id, text] of [['projetos/testbot', 'projetos', /TestBot/], ['leitura', 'recrutador', /RiseUp/], ['lista', 'recrutador', /RiseUp/], ['mapa', 'mapa', /RiseUp/]]) {
    await page.goto(pageUrl('riseup.html'));
    await page.evaluate(() => localStorage.clear());
    await page.goto(pageUrl(`#${target}`));
    for (const moment of ['ao abrir', 'ao recarregar']) {
      assert.equal(await front(page), id, `${target} ${moment}`);
      assert.match(await page.innerText(`#win-${id} .window-body`), text, `${target} ${moment}`);
      assert.equal(hash(page), `#${target}`, moment);
      await page.reload();
    }
  }
  await page.goto(pageUrl('riseup.html'));
  await page.reload();
  assert.match(await page.innerText('.case-content'), /O que eu construí e revisei/);
});

scenario('devs: abrir, fechar e trocar de idioma durante o carregamento termina em um estado só', { ...DESKTOP, hurried: true }, '', async page => {
  await page.waitForSelector('html[data-ready]');
  // Cada arquivo chega em um momento diferente, e fora da ordem dos pedidos.
  let turn = 0;
  await page.context().route(url => /js\/(?:apps|data|core)\//.test(url.pathname), async route => {
    turn += 1;
    await new Promise(resolve => { setTimeout(resolve, [260, 20, 140, 60, 200][turn % 5]); });
    await route.continue().catch(() => {});
  });
  await page.evaluate(async () => {
    const pause = time => new Promise(resolve => { setTimeout(resolve, time); });
    const click = selector => document.querySelector(selector)?.click();
    for (const id of ['projetos', 'competencias', 'sobre', 'contato', 'terminal', 'curriculo']) {
      click(`.desktop-icon[data-app-id="${id}"], [data-task-id="${id}"]`);
      click('.taskbar [data-lang="en"]');
      await pause(15);
      if (id !== 'sobre' && id !== 'contato') click(`#win-${id} [data-action="close"]`);
      click('.taskbar [data-lang="pt"]');
      await pause(15);
    }
    click('.taskbar [data-lang="en"]');
  });
  await page.waitForFunction(() => document.documentElement.lang === 'en' && !document.querySelector('.is-leaving, [aria-busy="true"]'));
  await settled(page);
  assert.deepEqual(await page.$$eval('.os-window', els => els.map(el => el.dataset.appId).sort()), ['contato', 'sobre']);
  assert.deepEqual(await inconsistencies(page), []);
  assert.deepEqual(await page.$$eval('.taskbar [data-lang][aria-pressed="true"]', els => els.map(el => el.dataset.lang)), ['en']);
  assert.match(await page.innerText('#win-contato .window-title'), /Contact/);
  assert.match(await page.innerText('.identity'), /Junior Back-end Developer/);
});

scenario('devs: tudo pelo teclado, com foco sempre à vista', DESKTOP, '', async page => {
  const active = () => page.evaluate(() => {
    const el = document.activeElement;
    const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(el);
    const { top, bottom, left, right } = el.getBoundingClientRect();
    return { name: el.getAttribute('aria-label') || el.textContent.trim().slice(0, 40) || el.id, body: el === document.body,
      ring: (outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2) || boxShadow !== 'none',
      seen: bottom > 0 && right > 0 && top < innerHeight && left < innerWidth };
  });
  const seen = [];
  for (let step = 0; step < 60; step += 1) {
    await page.keyboard.press('Tab');
    const current = await active();
    if (current.body) break;
    seen.push(current);
  }
  assert.match(seen[0].name, /Pular para os aplicativos/);
  assert.deepEqual(seen.filter(item => !item.ring || !item.seen), []);
  for (const name of [/Ver projetos/, /Modo leitura/, /Copiar e-mail/, /GitHub/, /LinkedIn/, /Baixar currículo/]) assert.ok(seen.some(item => name.test(item.name)), String(name));

  // Ctrl+K abre a busca, as setas escolhem e Esc devolve o foco.
  await page.focus('.identity [data-quick-open="projetos"]');
  await page.keyboard.press('Control+k');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.locator('#cmdList [aria-selected="true"]').count(), 1);
  await page.keyboard.press('Escape');
  assert.match((await active()).name, /Ver projetos/);

  // F6 alterna as janelas e Esc fecha a que tem o foco.
  await goTo(page, 'sobre');
  await goTo(page, 'contato');
  await page.keyboard.press('F6');
  assert.equal(await front(page), 'sobre');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#win-sobre'));
  assert.equal(await front(page), 'contato');

  // Setas nos menus, e Esc volta ao botão.
  for (const [button, panel] of [['#startBtn', '#startMenu'], ['#clockBtn', '#trayPopover']]) {
    await page.focus(button);
    await page.keyboard.press('Enter');
    const first = (await active()).name;
    await page.keyboard.press('ArrowDown');
    assert.notEqual((await active()).name, first, panel);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => `#${document.activeElement.id}`), button);
    assert.equal(await page.locator(panel).isVisible(), false);
  }
});

scenario('devs: com movimento reduzido, nada se anima na abertura, na leitura, no tour nem no tema', { ...DESKTOP, reducedMotion: 'reduce' }, '', async page => {
  const moving = selector => page.evaluate(target => {
    if (target) document.querySelector(target).click();
    return document.getAnimations().filter(animation => animation.playState === 'running').length;
  }, selector);
  for (const selector of ['', '.identity [data-quick-open="recrutador"], [data-mode="leitura"]', '[data-mode="interativo"]', '.identity [data-start-tour]', '#tour [data-tour="next"]', '#tour [data-tour="close"]', '#clockBtn', '#trayPopover [data-theme-picker] button:nth-child(2)']) {
    assert.equal(await moving(selector), 0, selector || 'abertura');
    await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'));
  }
});

test('devs: cada camada só importa o que docs/arquitetura.md permite', () => {
  const allowed = { data: [], core: ['data'], shell: ['core', 'data'], apps: ['core', 'data'] };
  // A abertura, que é de shell, desenha as mesmas capas e provas dos aplicativos.
  const shared = ['js/apps/project-cover.js', 'js/apps/proofs.js'];
  const files = fs.readdirSync(path.join(ROOT, 'js'), { recursive: true }).map(name => `js/${name.replaceAll('\\', '/')}`).filter(name => name.endsWith('.js'));
  const wrong = [];
  for (const file of files) {
    const layer = file.split('/')[1];
    if (!allowed[layer]) continue;
    const code = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, target] of code.matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)) {
      const found = path.posix.join(path.posix.dirname(file), target);
      const other = found.split('/')[1];
      if (other !== layer && !allowed[layer].includes(other) && !(layer === 'shell' && shared.includes(found))) wrong.push(`${file} -> ${found}`);
    }
  }
  assert.ok(files.length > 50);
  assert.deepEqual(wrong, []);
});

/* ---- 3. Designers de interface: medem alinhamento, corte e hierarquia ---- */

/* Controles e textos que se cruzam, ou que passam da borda de quem os contém. */
const collisions = (page, root, selector) => page.evaluate(([scope, list]) => {
  const items = [...document.querySelector(scope).querySelectorAll(list)].filter(el => el.checkVisibility()).map(el => [el, el.getBoundingClientRect()]);
  const found = [];
  items.forEach(([a, one], index) => {
    if (a.scrollWidth > a.clientWidth + 1 && getComputedStyle(a).display !== 'inline') found.push(`transborda: ${a.textContent.trim().slice(0, 30)}`);
    for (const [b, two] of items.slice(index + 1)) {
      if (a.contains(b) || b.contains(a)) continue;
      const width = Math.min(one.right, two.right) - Math.max(one.left, two.left);
      const height = Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top);
      if (width > 1 && height > 1) found.push(`${a.textContent.trim().slice(0, 30)} × ${b.textContent.trim().slice(0, 30)}`);
    }
  });
  return found;
}, [root, selector]);

for (const [name, options] of [['1366x768', DESKTOP], ['1024x768', NOTEBOOK], ['390x844', PHONE]]) {
  for (const lang of ['pt', 'en']) {
    scenario(`designers (${name}, ${lang}): abertura, leitura e tour sem sobreposição, corte nem botões que disputam`, options, '', async page => {
      await setLanguage(page, lang);
      await settled(page);
      const primary = await page.$$eval('.identity .btn', els => els.filter(el => el.checkVisibility())
        .map(el => getComputedStyle(el).backgroundColor).filter((color, index, all) => all.indexOf(color) === all.lastIndexOf(color)).length);
      assert.equal(primary >= 1, true, 'um botão principal se destaca dos demais');
      assert.deepEqual(await collisions(page, '.identity', 'h1, p, .btn, .home-proof, .home-card'), []);

      await goTo(page, 'leitura');
      await settled(page);
      assert.deepEqual(await outOfSight(page, ['#win-recrutador [data-jump]', '#win-recrutador .lead', '#win-recrutador [data-copy-email]', '#win-recrutador a[href$=".pdf"]', ...options === PHONE ? [] : ['#win-recrutador .home-proof']]), []);
      assert.deepEqual(await collisions(page, '#win-recrutador', 'h3, h4, p, .btn, .tag, .tech, [data-jump], dt, dd'), []);
      const techs = await page.$$eval('#win-recrutador .tech', els => els.map(el => {
        const [marker, label] = el.children;
        const range = document.createRange();
        range.selectNodeContents(label);
        const lines = [...range.getClientRects()];
        const one = marker.getBoundingClientRect();
        // O > acompanha a primeira linha, e uma palavra nunca se parte: no celular, um nome longo usa duas.
        const together = Math.abs((one.top + one.bottom) - (lines[0].top + lines[0].bottom)) <= 6 && lines[0].left - one.right <= 14;
        return { text: label.textContent, marker: marker.textContent, font: getComputedStyle(marker).fontFamily, together, lines: lines.length, words: label.textContent.split(' ').length };
      }));
      assert.ok(techs.length >= 10);
      assert.deepEqual(techs.filter(({ marker, font, together, lines, words }) => marker !== '>' || !/IBM Plex Mono/.test(font) || !together || lines > Math.min(words, 2)), []);
      assert.ok(await sideways(page) <= 0);

      await page.click('#win-recrutador [data-action="close"]');
      await settled(page);
      await page.click('.identity [data-start-tour]');
      for (let step = 1; step <= 4; step += 1) {
        await settled(page);
        const over = await page.evaluate(() => {
          const card = document.querySelector('#tour').getBoundingClientRect();
          return [...document.querySelectorAll('.os-window.is-focused, .os-window.is-focused :is(h2, h3, .project-cover, .btn-primary)')].filter(el => {
            const box = el.getBoundingClientRect();
            const body = el.closest('.window-body')?.getBoundingClientRect() ?? box;
            const [top, bottom] = [Math.max(box.top, body.top), Math.min(box.bottom, body.bottom)];
            return bottom > top && Math.min(box.right, card.right) - Math.max(box.left, card.left) > 0.5 && Math.min(bottom, card.bottom) - Math.max(top, card.top) > 0.5;
          }).map(el => el.textContent.trim().slice(0, 30));
        });
        assert.deepEqual(over, [], `parada ${step}`);
        assert.deepEqual(await collisions(page, '#tour', 'h2, p, .btn, .text-link'), [], `parada ${step}`);
        await page.click('#tour [data-tour="next"]');
      }
    });
  }
}

/* ---- 4. Recrutadores: dez segundos para decidir ---- */

for (const [name, options] of [['1366x768', DESKTOP], ['1024x768', NOTEBOOK]]) {
  for (const lang of ['pt', 'en']) {
    scenario(`recrutadores (${name}, ${lang}): quem é, o que busca, provas e contato sem rolar, a um clique`, { ...options, permissions: ['clipboard-read', 'clipboard-write'] }, '', async page => {
      await setLanguage(page, lang);
      await settled(page);
      assert.deepEqual(await outOfSight(page, ['.identity h1', '.identity-role', '.identity-goal strong', '.identity .home-proof', '.identity .home-card', '.bar-cv', '.bar-link']), []);
      assert.equal(await page.innerText('.identity h1'), 'Davi Steil');
      assert.match(await page.innerText('.identity-role'), /Python, FastAPI, (SQL & APIs REST|REST APIs & SQL)/);
      assert.match(await page.innerText('.identity-goal strong'), lang === 'pt' ? /vagas de Back-end Júnior/ : /Junior Back-end roles/);
      assert.equal(await page.locator('.identity .home-proof').count(), 3);
      const cards = page.locator('.identity .home-card');
      assert.match((await cards.allInnerTexts()).join(' '), /RiseUp[\s\S]*TestBot/);

      // (a) o currículo do idioma e (e) os perfis já são links na primeira tela.
      const cv = page.locator('.bar-cv:visible');
      assert.match(await cv.getAttribute('href'), lang === 'pt' ? /Curriculo_Davi_Steil\.pdf$/ : /Curriculo_Davi_Steil_EN\.pdf$/);
      assert.equal((await page.request.get(await cv.evaluate(el => el.href))).status(), 200);
      assert.deepEqual(await page.$$eval('.bar-link', els => els.filter(el => el.checkVisibility()).map(el => el.href)), ['https://github.com/davisteildev', 'https://www.linkedin.com/in/davi-steil']);

      // (c) copiar o e-mail
      await page.locator('.identity').getByRole('button', { name: lang === 'pt' ? 'Copiar e-mail' : 'Copy e-mail' }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), EMAIL);

      // (d) os dois estudos de caso
      for (const [index, id, text] of [[0, 'riseup', /RiseUp/], [1, 'projetos', /TestBot/]]) {
        await cards.nth(index).click();
        assert.equal(await front(page), id);
        assert.match(await page.innerText(`#win-${id} .window-body`), text);
        await page.click(`#win-${id} [data-action="close"]`);
        await page.waitForFunction(() => !document.querySelector('.os-window'));
      }

      // (b) o modo leitura, pelo botão da apresentação e pelo endereço
      await page.locator('.identity').getByRole('button', { name: lang === 'pt' ? 'Modo leitura' : 'Reading mode' }).click();
      assert.equal(await front(page), 'recrutador');
      await page.goto(pageUrl('riseup.html'));
      await page.goto(pageUrl('#leitura'));
      assert.equal(await front(page), 'recrutador');
      assert.deepEqual(await outOfSight(page, ['#win-recrutador .lead', '#win-recrutador [data-copy-email]', '#win-recrutador a[href$=".pdf"]']), []);
    });
  }
}

/* ---- 5. Idosos: letra, contraste, alvo e nome de cada botão ---- */

/* Textos menores que o mínimo. No computador, conta o corpo da leitura: frases. */
const tooSmall = (page, minimum, sentences) => page.evaluate(([size, onlySentences]) => [...document.querySelectorAll('body *')].filter(el => {
  if (!el.checkVisibility() || el.closest('[inert], .sr-only')) return false;
  const text = [...el.childNodes].filter(node => node.nodeType === 3).map(node => node.data).join('').trim();
  if (!text || (onlySentences && (text.length < 60 || !el.closest('p, li, dd') || el.closest('.has-windows .identity, svg')))) return false;
  const scale = el.ownerSVGElement ? el.getScreenCTM().a : 1;
  return parseFloat(getComputedStyle(el).fontSize) * scale < size - 0.01;
}).map(el => `${getComputedStyle(el).fontSize} ${el.className?.baseVal ?? el.className}: ${el.textContent.trim().slice(0, 40)}`), [minimum, sentences]);

/* Controles sem nome ou desenhos que o leitor de tela anunciaria sem dizer o que são. */
const unnamed = page => page.evaluate(() => [
  ...[...document.querySelectorAll('a, button, input, select, [role="button"], [role="dialog"]')].filter(el => el.checkVisibility()).filter(el => {
    const labelled = [...(el.getAttribute('aria-labelledby')?.split(' ').map(id => document.getElementById(id)) ?? []), ...(el.labels ?? [])].map(label => label?.textContent ?? '').join('');
    const visibleText = [...el.childNodes].map(function read(node) {
      if (node.nodeType === 3) return node.data;
      return node.nodeType === 1 && node.getAttribute('aria-hidden') !== 'true' && node.nodeName !== 'svg' ? [...node.childNodes].map(read).join('') : '';
    }).join('');
    return !(el.getAttribute('aria-label') || labelled || visibleText).trim();
  }).map(el => `sem nome: ${el.outerHTML.slice(0, 80)}`),
  ...[...document.querySelectorAll('svg')].filter(el => el.checkVisibility() && !el.closest('[aria-hidden="true"]') && !(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.querySelector('title')))
    .map(el => `desenho anunciado: ${el.outerHTML.slice(0, 80)}`),
  ...[...document.querySelectorAll('.tech-marker')].filter(el => el.getAttribute('aria-hidden') !== 'true').map(() => 'o > é lido em voz alta')
]);

/* Alvos menores que o mínimo, em largura ou altura. */
const tiny = (page, selector, minimum) => page.$$eval(selector, (els, size) => els.filter(el => el.checkVisibility() && !el.closest('[inert]')).filter(el => {
  const { width, height } = el.getBoundingClientRect();
  return width < size - 0.5 || height < size - 0.5;
}).map(el => `${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)} ${el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30)}`), minimum);

const MAIN_ACTIONS = '.identity .btn, .switch input, .taskbar-search, .start-button, .mode-switch button, .bar-link, .lang-switch button, .bar-cv, .tray-clock, .task-item, .desktop-icon, .window-controls button, .recruiter button, .recruiter a, .tour .btn';

for (const [name, options, letter, target] of [['computador', DESKTOP, 14, 40], ['celular', PHONE, 12, 44]]) {
  scenario(`idosos (${name}): letra de ${letter} px, alvo de ${target} px e todo botão com nome`, options, '', async page => {
    const found = {};
    const inspect = async where => {
      await settled(page);
      const problems = [...await tooSmall(page, letter, options === DESKTOP), ...await unnamed(page), ...await tiny(page, MAIN_ACTIONS, target)];
      if (problems.length) found[where] = [...new Set(problems)];
    };
    await inspect('abertura');
    for (const app of APPS) {
      await goTo(page, app);
      await inspect(app);
      if (options === DESKTOP) await page.click('.os-window.is-focused [data-action="close"]');
    }
    await page.goto(pageUrl('riseup.html'));
    await inspect('riseup.html');
    assert.deepEqual(found, {});
  });
}

scenario('idosos: contraste de 4,5:1 nos cinco temas, incluindo o > e os botões do modo leitura', DESKTOP, '', async page => {
  const found = {};
  for (const theme of THEMES) {
    await page.goto(pageUrl('riseup.html'));
    await page.evaluate(id => { localStorage.clear(); localStorage.setItem('davios-theme', id); }, theme);
    await page.goto(pageUrl(''));
    await settled(page);
    const failures = await lowContrast(page);
    await goTo(page, 'leitura');
    await page.click('#win-recrutador [data-tech="Python"]');
    await settled(page);
    failures.push(...await lowContrast(page));
    if (failures.length) found[theme] = failures;
  }
  assert.deepEqual(found, {});
});

for (const [name, options] of [['computador', DESKTOP], ['celular', PHONE]]) {
  scenario(`idosos (${name}): entrar e sair da leitura usa um nome só, e a folha se lê de cima a baixo`, options, '', async page => {
    // Com o botão ainda entrando, o Playwright repete o clique e rola a página por conta própria.
    await settled(page);
    await page.locator('.identity').getByRole('button', { name: 'Modo leitura', exact: true }).click();
    await settled(page);
    assert.equal(await page.innerText('#win-recrutador .window-title'), 'Modo leitura', 'a janela tem o nome do botão');
    // Na ordem do código, cada parte começa abaixo da anterior, e nenhum título pula nível.
    const outline = await page.$$eval('#win-recrutador :is(h2, h3, h4)', els => els.filter(el => el.checkVisibility()).map(el => ({ level: Number(el.tagName[1]), top: el.getBoundingClientRect().top })));
    outline.slice(1).forEach(({ level }, index) => assert.ok(level - outline[index].level <= 1, `h${outline[index].level} seguido de h${level}`));
    const parts = outline.filter(({ level }) => level === 3).map(({ top }) => top);
    assert.equal(parts.length, 5);
    assert.deepEqual(parts, [...parts].sort((a, b) => a - b));
    const leave = page.locator('#win-recrutador').getByRole('button', { name: 'Voltar para a área de trabalho' }).first();
    assert.deepEqual(await outOfSight(page, ['#win-recrutador .sheet-bar [data-leave]']), []);
    await leave.click();
    await page.waitForFunction(() => !document.querySelector('.os-window'));
    assert.deepEqual(await outOfSight(page, ['.identity h1']), []);
  });
}

runScenarios('Personas');
