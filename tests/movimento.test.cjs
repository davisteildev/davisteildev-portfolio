/* Versão 4.2: papel de parede vivo, trajeto das janelas, cartões, luz do mapa,
   inicialização, comandos novos e troca de tema. Cada efeito é conferido ligado,
   terminado (sem deixar resto) e desligado com movimento reduzido. */
const assert = require('node:assert/strict');
const { DESKTOP, PHONE, PHONE_LANDSCAPE, scenario, runScenarios, settled } = require('./helpers.cjs');

/* Sem escolha salva, o tema segue o sistema: aqui, sempre o escuro. */
const DARK = { ...DESKTOP, colorScheme: 'dark' };
const REDUCED = { ...DARK, reducedMotion: 'reduce' };
const FREE = { x: 640, y: 660 }; // entre os ícones, o LEIA-ME e a apresentação
const box = (page, selector) => page.locator(selector).boundingBox();
const turned = page => page.$$eval('.tiles:not(.tiles--mark) .tile', els => els.filter(el => el.style.rotate).length);
const moving = page => page.evaluate(() => document.getAnimations().length);
const openWindows = page => page.$$eval('.os-window:not(.is-minimized, .is-leaving)', els => els.map(el => el.dataset.appId).sort());
const bootHidden = page => page.evaluate(() => document.querySelector('#rebootOverlay').hidden);
const bootEnds = page => page.waitForFunction(() => document.querySelector('#rebootOverlay').hidden);
const toEnglish = page => page.click('.taskbar [data-lang="en"]');
async function type(page, command) {
  await page.fill('.terminal-input', command);
  await page.press('.terminal-input', 'Enter');
}

/* ---- Papel de parede ---- */

scenario('papel de parede: clicar na área livre gira os azulejos em onda, sem mexer no resto', DESKTOP, '', async page => {
  await settled(page);
  const before = [await openWindows(page), page.url()];
  await page.mouse.click(FREE.x, FREE.y);
  const count = await turned(page);
  assert.ok(count > 40 && count < 200, `a onda tem alcance: ${count}`);
  assert.ok(await moving(page) >= count);
  // Durante a onda, a interface continua recebendo cliques.
  await page.click('.desktop-icon[data-app-id="contato"]');
  assert.deepEqual(await openWindows(page), ['contato', 'readme']);
  await page.click('#win-contato [data-action="close"]');
  await page.locator('#win-contato').waitFor({ state: 'detached' });
  await settled(page);
  assert.deepEqual([await openWindows(page), page.url()], before);
  // Um quarto de volta exato: o painel continua encaixado.
  assert.deepEqual(await page.$$eval('.tile', els => [...new Set(els.map(el => el.style.rotate))].sort()), ['', '90deg']);
});

scenario('papel de parede: ícones, textos e janelas não disparam a onda, e ele não recebe foco', DESKTOP, '', async page => {
  await settled(page);
  for (const selector of ['.identity h1', '#win-readme .lead', '.desktop-icon[data-app-id="contato"]', '#clockBtn']) await page.click(selector);
  assert.equal(await turned(page), 0);
  assert.deepEqual(await page.$eval('.wallpaper', el => [el.getAttribute('aria-hidden'), getComputedStyle(el).pointerEvents, el.querySelectorAll('[tabindex], a, button').length]), ['true', 'none', 0]);
});

scenario('papel de parede: os azulejos sob o cursor se destacam e voltam', DESKTOP, '', async page => {
  await settled(page);
  const near = () => page.locator('.tiles:not(.tiles--mark) .tile.is-near').count();
  await page.mouse.move(FREE.x - 5, FREE.y);
  await page.mouse.move(FREE.x, FREE.y);
  await page.waitForFunction(() => document.querySelector('.tile.is-under'));
  assert.equal(await near(), 5);
  await page.mouse.move(400, 300); // sobre o LEIA-ME
  await page.waitForFunction(() => !document.querySelector('.tile.is-near'));
});

/* ---- Janelas ---- */

scenario('janelas: minimizar vai até o botão da barra e voltar preserva posição e conteúdo', DESKTOP, '#projetos', async page => {
  await settled(page);
  await page.selectOption('#win-projetos select', 'JavaScript');
  const before = await box(page, '#win-projetos');
  await page.click('#win-projetos [data-action="min"]');
  const miss = await page.evaluate(({ x, y, width, height }) => {
    const style = getComputedStyle(document.querySelector('#win-projetos'));
    const read = name => parseFloat(style.getPropertyValue(name));
    const button = document.querySelector('.task-item[data-task-id="projetos"] .app-icon').getBoundingClientRect();
    return Math.hypot(x + width / 2 + read('--dock-x') - button.x - button.width / 2, y + height / 2 + read('--dock-y') - button.y - button.height / 2);
  }, before);
  assert.ok(miss < 50, `termina a ${miss.toFixed(0)} px do ícone`);
  await settled(page);
  assert.equal(await page.locator('#win-projetos').isVisible(), false);
  await page.click('.task-item[data-task-id="projetos"]');
  await settled(page);
  assert.deepEqual(await box(page, '#win-projetos'), before);
  assert.equal(await page.inputValue('#win-projetos select'), 'JavaScript');
  assert.deepEqual(await page.$eval('#win-projetos', el => {
    const { transform, translate, scale, opacity } = getComputedStyle(el);
    return [transform, translate, scale, opacity];
  }), ['none', 'none', 'none', '1']);
});

scenario('janelas: o clarão do encaixe some e a janela fica no lugar', DESKTOP, '#contato', async page => {
  await settled(page);
  const { x, y } = await box(page, '#win-contato');
  await page.mouse.move(x + 200, y + 20);
  await page.mouse.down();
  await page.mouse.move(400, 300, { steps: 3 });
  await page.mouse.move(2, 300, { steps: 4 });
  const target = await page.$eval('.snap-preview', el => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]);
  await page.mouse.up();
  assert.equal(await page.locator('.snap-flash').count(), 1);
  await settled(page);
  await page.waitForFunction(() => !document.querySelector('.snap-flash'));
  const snapped = await box(page, '#win-contato');
  assert.deepEqual([snapped.x, snapped.y, snapped.width, snapped.height], target);
});

/* ---- Cartões e mapa ---- */

for (const [hash, selector] of [['inicio', '#win-readme .tilt'], ['projetos', '#win-projetos .tilt'], ['mapa', '#win-mapa .map-project']]) {
  scenario(`cartões (${hash}): inclinam até 6 graus com o mouse e voltam sem resto`, DESKTOP, `#${hash}`, async page => {
    await settled(page);
    const { x, y, width, height } = await box(page, `${selector} >> nth=0`);
    for (const [px, py] of [[0.05, 0.05], [0.95, 0.9]]) {
      await page.mouse.move(x + width / 2, y + height / 2);
      await page.mouse.move(x + width * px, y + height * py);
      await page.waitForFunction(target => document.querySelector(target).matches('.is-tilting'), selector);
      await settled(page);
      const angles = await page.$eval(selector, el => ['--tilt-x', '--tilt-y'].map(name => Math.abs(parseFloat(el.style.getPropertyValue(name)))));
      assert.ok(angles.every(angle => angle > 1 && angle <= 6), String(angles));
    }
    await page.mouse.move(2, 2);
    await settled(page);
    assert.deepEqual(await page.$eval(selector, el => [el.matches('.is-tilting'), el.style.length, getComputedStyle(el).transform]), [false, 0, 'none']);
  });
}

scenario('cartões: no toque, não inclinam', PHONE, '#inicio', async page => {
  await page.tap('#win-readme .shelf-item');
  assert.equal(await page.locator('.is-tilting').count(), 0);
});

scenario('mapa: escolher uma área solta uma luz em cada ramal dela, que some ao chegar', DESKTOP, '#mapa', async page => {
  await settled(page);
  assert.equal(await page.locator('.route-pulse').count(), 0, 'nada ao abrir');
  for (const id of ['frontend', 'qualidade', 'backend']) {
    await page.click(`#win-mapa [data-domain-pick="${id}"]`);
    const { lights, branches, lit, from } = await page.evaluate(() => ({
      lights: document.querySelectorAll('.route-pulse').length,
      branches: document.querySelectorAll('.route-branch.is-active').length,
      from: [...document.querySelectorAll('.route-branch.is-active')].map(el => el.dataset.from).sort(),
      lit: [...document.querySelectorAll('.map-project.is-lit')].map(el => el.dataset.item).sort()
    }));
    assert.ok(branches > 0);
    assert.equal(lights, branches, id);
    assert.deepEqual(lit, from, id);
  }
  assert.equal(await page.locator('.map-project[data-item="riseup"].is-lit').count(), 1);
  await settled(page);
  await page.waitForFunction(() => !document.querySelector('.route-pulse'));
});

/* ---- Inicialização ---- */

for (const [language, steps] of [
  ['pt', ['Conferindo os azulejos', 'Montando as janelas', 'Carregando 3 projetos reais', 'Iniciando o DaviOS 4.2']],
  ['en', ['Checking the tiles', 'Assembling the windows', 'Loading 3 real projects', 'Starting DaviOS 4.2']]]) {
  scenario(`inicialização (${language}): não roda ao carregar e, a pedido, mostra as etapas e devolve a tela inicial`, DESKTOP, '#contato', async page => {
    assert.equal(await bootHidden(page), true);
    await page.click(`.taskbar [data-lang="${language}"]`);
    await page.evaluate(() => {
      window.seen = [];
      new MutationObserver(() => {
        const lines = [...document.querySelectorAll('.boot-steps span')].map(el => el.textContent);
        if (lines.length > window.seen.length) window.seen = lines;
      }).observe(document.querySelector('#rebootOverlay'), { childList: true, subtree: true });
    });
    await page.click('#startBtn');
    await page.click('#rebootBtn');
    assert.equal(await bootHidden(page), false);
    assert.equal(await page.evaluate(() => document.activeElement.matches('.boot-skip') && document.querySelector('.os-shell').inert), true);
    await bootEnds(page);
    assert.deepEqual(await page.evaluate(() => window.seen), steps);
    assert.deepEqual(await openWindows(page), ['readme']);
    assert.deepEqual(await page.evaluate(() => [document.querySelector('.os-shell').inert, document.activeElement.id]), [false, 'win-readme']);
  });
}

for (const [name, skip] of [['Esc', page => page.keyboard.press('Escape')], ['clique', page => page.mouse.click(40, 40)], ['o botão', page => page.keyboard.press('Enter')]]) {
  scenario(`inicialização: ${name} pula a sequência uma vez só`, DESKTOP, '#contato', async page => {
    await page.click('#startBtn');
    await page.click('#rebootBtn');
    await skip(page);
    assert.equal(await bootHidden(page), true);
    // Esc não atravessa: a janela da tela inicial continua aberta.
    assert.deepEqual(await openWindows(page), ['readme']);
    await page.click('.desktop-icon[data-app-id="sobre"]');
    await page.waitForTimeout(1700); // o fim que foi pulado não pode reiniciar de novo
    assert.deepEqual(await openWindows(page), ['readme', 'sobre']);
  });
}

/* ---- Terminal ---- */

scenario('terminal: davifetch mostra os dados em uso, nos dois idiomas e pelos três nomes', DARK, '#terminal', async page => {
  const real = await page.evaluate(async () => {
    const [{ apps }, { projects }] = await Promise.all(['js/apps/index.js', 'js/data/projects.js'].map(file => import(new URL(file, location.href).href)));
    return { apps: apps.length, projects: projects.length };
  });
  const facts = async command => {
    await type(page, command);
    return page.locator('.term-facts').last().innerText();
  };
  const first = await facts('davifetch');
  for (const expected of [/DaviOS 4\.2/, /Tema: +Obsidiana/, /Idioma: +Português/, new RegExp(`Apps: +${real.apps}\\b`), new RegExp(`Projetos: +${real.projects}\\b`), /Python · FastAPI · MySQL · JS/]) assert.match(first, expected);
  assert.equal(await facts('neofetch'), first);
  assert.equal(await facts('sysinfo'), first);
  await type(page, 'tema claro');
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'claro');
  await toEnglish(page);
  const english = await facts('davifetch');
  for (const expected of [/Theme: +Light/, /Language: +English/, /Projects: +3/]) assert.match(english, expected);
});

for (const [language, names] of [['pt', ['azulejos', 'festa', 'reiniciar']], ['en', ['tiles', 'party', 'reboot']]]) {
  scenario(`terminal (${language}): ${names.join(', ')} estão na ajuda, completam com Tab e funcionam`, DESKTOP, '#terminal', async page => {
    await page.click(`.taskbar [data-lang="${language}"]`);
    await type(page, 'help');
    const help = await page.innerText('.terminal-output');
    for (const name of ['davifetch', ...names]) {
      assert.match(help, new RegExp(`^ *${name} +—`, 'm'), name);
      await page.fill('.terminal-input', name.slice(0, -2));
      await page.press('.terminal-input', 'Tab');
      assert.equal(await page.inputValue('.terminal-input'), name);
    }
    const [tiles, party, reboot] = names;
    await type(page, tiles);
    assert.equal(await turned(page), 240, 'o painel inteiro');
    await type(page, party);
    assert.ok(await page.locator('.confetti-piece').count() > 20);
    await type(page, reboot);
    assert.equal(await bootHidden(page), false);
    await page.keyboard.press('Escape');
    assert.deepEqual(await openWindows(page), ['readme']);
  });
}

scenario('terminal: no celular, reiniciar volta à tela inicial e limpa o endereço', PHONE, '', async page => {
  await page.tap('.desktop-icon[data-app-id="terminal"]');
  await type(page, 'reiniciar');
  await bootEnds(page);
  await page.waitForFunction(() => !document.querySelector('.os-window'));
  assert.equal(new URL(page.url()).hash, '');
  assert.equal(await page.$eval('.identity', el => el.inert), false);
});

/* ---- Tema, e-mail e tour ---- */

scenario('tema: o novo se abre em círculo a partir do clique e fica salvo', DARK, '#sistema', async page => {
  await settled(page);
  const { x, y, width, height } = await box(page, '#win-sistema [data-theme-btn="claro"]');
  await page.click('#win-sistema [data-theme-btn="claro"]');
  const clip = await page.waitForFunction(() => document.getAnimations()
    .find(item => item.effect.pseudoElement === '::view-transition-new(root)')?.effect.getKeyframes()[0].clipPath);
  const [cx, cy] = (await clip.jsonValue()).match(/at ([\d.]+)px ([\d.]+)px/).slice(1).map(Number);
  assert.ok(Math.abs(cx - x - width / 2) < 2 && Math.abs(cy - y - height / 2) < 2, `${cx}, ${cy}`);
  await settled(page);
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('davios-theme')]), ['claro', 'claro']);
  // Várias trocas seguidas: vale a última.
  await page.evaluate(() => ['crt', 'midnight', 'paper-dark'].forEach(id => document.querySelector(`#win-sistema [data-theme-btn="${id}"]`).click()));
  await settled(page);
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('davios-theme')]), ['paper-dark', 'paper-dark']);
});

const instantTheme = page => page.evaluate(() => {
  if (document.documentElement.dataset.theme === 'claro') return ['já era claro'];
  document.querySelector('#win-sistema [data-theme-btn="claro"]').click();
  return [document.documentElement.dataset.theme, document.getAnimations().filter(item => item.effect.pseudoElement?.startsWith('::view-transition')).length];
});
scenario('tema: sem startViewTransition, a troca é imediata', DARK, '#sistema', async page => {
  await page.evaluate(() => { delete Document.prototype.startViewTransition; });
  assert.deepEqual(await instantTheme(page), ['claro', 0]);
});
scenario('tema: com movimento reduzido, a troca é imediata', REDUCED, '#sistema', async page => {
  assert.deepEqual(await instantTheme(page), ['claro', 0]);
});

scenario('e-mail: o botão clicado confirma sem mudar de tamanho e volta ao normal', { ...DESKTOP, permissions: ['clipboard-read', 'clipboard-write'] }, '#contato', async page => {
  await settled(page);
  const button = '#win-contato [data-copy-email]';
  const before = await box(page, button);
  await page.click(button);
  await page.locator(`${button} .btn-check svg`).waitFor();
  assert.equal(await page.locator('.btn-check').count(), 1);
  assert.match(await page.innerText('.toast'), /E-mail copiado/);
  await settled(page);
  assert.deepEqual(await box(page, button), before);
  await page.waitForFunction(() => !document.querySelector('.btn-check'));
  assert.equal(await page.innerText(button), 'Copiar e-mail');
});

scenario('tour: o convite do botão para no primeiro gesto', DESKTOP, '', async page => {
  const inviting = () => page.evaluate(() => document.getAnimations().filter(item => item.animationName === 'invite').length);
  assert.equal(await inviting(), 1);
  await page.keyboard.press('Shift');
  assert.equal(await inviting(), 0);
});

/* ---- Movimento reduzido e tamanhos de tela ---- */

scenario('movimento reduzido: nenhum efeito da versão 4.2 anima, e tudo funciona na hora', REDUCED, '#terminal', async page => {
  const still = async name => assert.equal(await moving(page), 0, name);
  await still('chegada');
  assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y).id, FREE), 'desktop');
  await page.mouse.click(FREE.x, FREE.y);
  await page.mouse.move(FREE.x + 60, FREE.y);
  assert.equal(await turned(page), 0, 'sem onda');
  assert.equal(await page.locator('.is-near').count(), 0);
  await type(page, 'azulejos');
  assert.equal(await turned(page), 240, 'embaralha de uma vez');
  await still('azulejos');
  await type(page, 'festa');
  assert.equal(await page.locator('.confetti-piece').count(), 0);
  await still('festa');
  await page.click('#win-terminal [data-action="min"]');
  assert.equal(await page.locator('#win-terminal').isVisible(), false);
  await page.click('.task-item[data-task-id="terminal"]');
  await still('minimizar e voltar');
  await page.click('.task-item[data-task-id="mapa"]');
  await page.click('#win-mapa [data-domain-pick="qualidade"]');
  await page.hover('#win-mapa .map-project[data-item="riseup"]');
  assert.equal(await page.locator('.route-pulse, .is-tilting').count(), 0);
  await still('mapa');
  // No mesmo instante do pedido, sem passar pela tela de inicialização.
  assert.deepEqual(await page.evaluate(() => {
    document.querySelector('#rebootBtn').click();
    return [document.querySelector('#rebootOverlay').hidden, [...document.querySelectorAll('.os-window')].map(el => el.dataset.appId)];
  }), [true, ['readme']]);
  await still('reiniciar');
});

for (const [name, options] of [['1366x768', DESKTOP], ['1024x768', { viewport: { width: 1024, height: 768 } }], ['390x844', PHONE], ['844x390', PHONE_LANDSCAPE]]) {
  scenario(`tamanhos (${name}): davifetch, inicialização e onda não criam rolagem lateral`, options, '#terminal', async page => {
    const overflow = () => page.evaluate(() => {
      const output = document.querySelector('.terminal-output');
      return [document.documentElement.scrollWidth - innerWidth, output ? output.scrollWidth - output.clientWidth : 0];
    });
    await type(page, 'davifetch');
    await type(page, 'azulejos');
    assert.deepEqual(await overflow(), [0, 0]);
    await type(page, 'reiniciar');
    const boot = await page.evaluate(() => {
      const { left, right, top, bottom } = document.querySelector('.boot').getBoundingClientRect();
      return left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight;
    });
    assert.equal(boot, true, 'a inicialização cabe na tela');
    assert.deepEqual(await overflow(), [0, 0]);
    await bootEnds(page);
  });
}

runScenarios('Movimento');
