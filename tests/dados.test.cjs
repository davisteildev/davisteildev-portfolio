/* Conteúdo: contrato dos dados, promessas do site e lógica pura, sem navegador. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const load = name => import(pathToFileURL(path.join(ROOT, 'js', name)).href);
const filled = value => typeof value === 'string' && value.trim() !== '';

/* Largura e altura no cabeçalho de um .webp (formato VP8). */
const webpSize = name => {
  const file = fs.readFileSync(path.join(ROOT, name));
  assert.equal(file.toString('latin1', 8, 16), 'WEBPVP8 ', name);
  return [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff];
};

test('projetos: todo item cumpre o contrato e leva a algum lugar', async () => {
  const { projects } = await load('data/projects.js');
  assert.deepEqual(projects.map(project => project.id), ['riseup', 'testbot', 'weather', 'retrosound']);
  for (const project of projects) {
    for (const field of ['title', 'shortTitle', 'status', 'period', 'summary']) assert.ok(filled(project[field]), `${project.id}.${field}`);
    assert.match(project.id, /^[a-z0-9-]+$/);
    assert.equal(new Set(project.tags).size, project.tags.length, `${project.id}: tecnologia repetida`);
    assert.ok(project.tags.length);
    assert.ok(project.app || project.study, `${project.id}: sem estudo de caso`);
    // Sem link público, a situação precisa dizer que o código é privado e o diagrama entra no lugar da captura.
    if (!project.app) assert.ok(Object.values(project.links).some(Boolean) || (/privado/i.test(project.status) && project.diagram), `${project.id}: sem link`);
    for (const link of [project.links.demo, project.links.repo].filter(Boolean)) assert.equal(new URL(link).protocol, 'https:');
    if (project.cover) {
      assert.ok(filled(project.cover.alt));
      assert.deepEqual(webpSize(project.cover.src), [project.cover.width, project.cover.height]);
    }
  }
});

test('competências: toda tecnologia tem um projeto ou uma explicação', async () => {
  const { projectsWith } = await load('data/projects.js');
  const { skills } = await load('data/profile.js');
  for (const { name, note } of skills.flatMap(group => group.items)) assert.ok(projectsWith(name).length || filled(note), `${name}: sem projeto nem explicação`);
});

test('laboratório: todo item cumpre o contrato e diz por que parou', async () => {
  const { lab } = await load('data/lab.js');
  const { domains } = await load('data/domains.js');
  const ids = lab.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length, 'id repetido');
  assert.ok(ids.includes('access') && ids.includes('monitoria'));
  for (const item of lab) {
    for (const field of ['title', 'period', 'goal', 'application']) assert.ok(filled(item[field]), `${item.id}.${field}`);
    assert.match(item.id, /^[a-z0-9-]+$/);
    assert.ok(['prototipo', 'iniciativa', 'ideia'].includes(item.kind), `${item.id}: tipo`);
    assert.ok(['concluido', 'pausado', 'substituido', 'ideia'].includes(item.status), `${item.id}: situação`);
    // Uma ideia ainda não tem nada pronto; o resto precisa dizer o que foi feito.
    assert.ok(item.status === 'ideia' || filled(item.built), `${item.id}: o que foi construído`);
    assert.equal(['pausado', 'substituido'].includes(item.status), filled(item.stoppedBecause), `${item.id}: por que parou`);
    assert.ok(item.skills.length && item.skills.every(filled), `${item.id}: habilidades`);
    assert.ok(item.domains.length && item.domains.every(id => domains.some(domain => domain.id === id)), `${item.id}: área`);
    for (const link of Object.values(item.links ?? {})) assert.equal(new URL(link).protocol, 'https:');
  }
});

test('áreas: projetos, experiências e competências apontam para áreas que existem', async () => {
  const { domains } = await load('data/domains.js');
  const { projects } = await load('data/projects.js');
  const { experiences, skills } = await load('data/profile.js');
  assert.deepEqual(domains.map(domain => domain.title), ['Back-end & IA', 'Front-end & Web', 'Qualidade & Engenharia', 'Impacto Social & Educação']);
  const ids = domains.map(domain => domain.id);
  for (const item of [...projects, ...experiences]) assert.ok(item.domains.length && item.domains.every(id => ids.includes(id)), item.title);
  const known = skills.flatMap(group => group.items.map(item => item.name));
  for (const { id, summary, skills: names } of domains) {
    assert.ok(filled(summary), id);
    assert.deepEqual(names.filter(name => !known.includes(name)), [], id);
    assert.ok([...projects, ...experiences].some(item => item.domains.includes(id)), `${id}: área sem nada para mostrar`);
  }
  // Nenhuma competência fica fora do mapa, salvo a que só tem nota de estudo.
  const mapped = domains.flatMap(domain => domain.skills);
  assert.deepEqual(known.filter(name => !mapped.includes(name)), ['C']);
});

test('o resumo estático acompanha os dados', async () => {
  const { projects } = await load('data/projects.js');
  const { profile } = await load('data/profile.js');
  const page = read('index.html');
  const summary = page.slice(page.indexOf('id="staticProfile"'));
  for (const text of [profile.name, profile.email, profile.linkedin, profile.github, profile.sourceUrl, profile.resumePdfPath, profile.resumePdfPathEn]) assert.ok(summary.includes(text), text);
  for (const { title, links } of projects) {
    for (const text of [title, ...Object.values(links).filter(Boolean)]) assert.ok(summary.includes(text), text);
  }
});

/* Tudo o que é publicado ou descreve o site. */
const written = () => ['index.html', 'riseup.html', 'README.md', 'curriculo/Curriculo_Davi_Steil.html', 'curriculo/Curriculo_Davi_Steil_EN.html',
    ...['js', 'docs'].flatMap(folder => fs.readdirSync(path.join(ROOT, folder), { recursive: true }).map(name => path.join(folder, name)))]
    .filter(name => fs.statSync(path.join(ROOT, name)).isFile());

test('o site não afirma experiência em tecnologias que o Davi não usa', () => {
  const forbidden = new RegExp(['C#', '\\.NET\\b', 'dotnet', 'csharp', 'docker', 'pytorch', 'langgraph', 'fine-?tun'].join('|'), 'i');
  assert.deepEqual(written().filter(name => forbidden.test(read(name))), []);
});

test('nenhum telefone aparece no site nem nos currículos', () => {
  const phone = /tel:|wa\.me|whatsapp|\+55|\(\d{2}\)\s?9?\d{4}|\b9\d{4}[-\s.]\d{4}\b/i;
  assert.deepEqual(written().filter(name => phone.test(read(name))), []);
});

test('o objetivo é um só, vaga de Back-end Júnior, em tudo o que é publicado', () => {
  const old = /est[aá]gi|\bintern(?:s|ship|ships)?\b/i;
  const files = written().filter(name => !name.startsWith('docs') || name.endsWith('publicacao-raiz.md')); // docs/validacao.md guarda a história
  assert.ok(files.length > 60 && files.some(name => name.endsWith('publicacao-raiz.md')));
  assert.deepEqual(files.flatMap(name => read(name).split('\n').flatMap((line, index) => (old.test(line) ? [`${name}:${index + 1}`] : []))), []);
});

test('TestBot: números, limites e tecnologias como medidos, sem prometer demais', async () => {
  const { projects } = await load('data/projects.js');
  const testbot = projects.find(project => project.id === 'testbot');
  const metrics = testbot.study.metrics.map(({ value, label }) => `${value} ${label}`).join('\n');
  for (const number of ['402', '0 alarmes falsos', '1,74×', '1,07×', '72,5× e 8,1×', '1.620', '810 de 810', '4 de 4', '2 de 4']) assert.ok(metrics.includes(number), number);
  const limits = testbot.study.limits.join('\n');
  for (const limit of [/Nenhum bug real em produção/, /plantados/, /0,83× e 0,28×/, /Não corrige código/]) assert.match(limits, limit);
  assert.match(testbot.summary, /Não corrige código/);
  assert.deepEqual(testbot.links, {}, 'o repositório é privado');
  // A leitura das explicações foi uma só, de quem desenvolveu: não foi às cegas.
  assert.doesNotMatch(JSON.stringify(testbot), /às cegas/);
});

test('TestBot: o apoio de IA que o repositório declara aparece no site e no README', async () => {
  const { projects } = await load('data/projects.js');
  assert.match(projects.find(project => project.id === 'testbot').study.brief.role, /com apoio de IA/);
  assert.match(read('README.md'), /TestBot \(Cobaia\)\*\* \*\(individual, com apoio de IA/);
});

test('o cargo é o mesmo no site e nos dois currículos', async () => {
  const { profile } = await load('data/profile.js');
  const { en } = await load('data/en.js');
  const headline = name => read(name).match(/<p class="headline">([^<]*)</)[1].replace('&amp;', '&');
  const job = role => role.split(' · ')[0];
  assert.ok(headline('curriculo/Curriculo_Davi_Steil.html').split(' | ').includes(job(profile.role)));
  assert.ok(headline('curriculo/Curriculo_Davi_Steil_EN.html').split(' | ').includes(job(en[profile.role])));
});

test('provas da abertura: o total de testes do DaviOS é o do README, e cada uma leva a algum lugar', async () => {
  const { proofs, profile } = await load('data/profile.js');
  const { projects } = await load('data/projects.js');
  const { apps } = await load('apps/index.js');
  assert.equal(proofs.length, 3);
  for (const { open, project, href } of proofs) {
    assert.ok(apps.some(app => app.id === open) || projects.some(item => item.id === project) || href === profile.sourceUrl);
  }
  const [, total] = read('README.md').match(/São (\d+) testes/);
  assert.equal(proofs.find(proof => proof.href)?.value, `${total} testes`);
});

test('formação: os cursos, os certificados e as tecnologias do título são os mesmos no site e nos dois currículos', async () => {
  const { courses, profile } = await load('data/profile.js');
  const { projects } = await load('data/projects.js');
  const { en } = await load('data/en.js');
  assert.ok(courses.length >= 5);
  const stack = text => text.match(/Python.*/)[0].split(/[,&•]/).map(name => name.trim());
  for (const [file, say] of [['Curriculo_Davi_Steil', text => text], ['Curriculo_Davi_Steil_EN', text => en[text] ?? text]]) {
    const page = read(`curriculo/${file}.html`);
    assert.deepEqual(stack(page.match(/class="headline">([^<]+)</)[1]), stack(say(profile.role)), file);
    const lines = [...page.slice(page.lastIndexOf('<section>')).matchAll(/<li>(.*)<\/li>/g)].map(match => match[1]);
    assert.equal(lines.length, courses.length, file);
    for (const [index, { name, org, link }] of courses.slice(0, -1).entries()) {
      for (const part of [say(name), ...say(org).split(' · ')]) assert.ok(lines[index].includes(part), `${file}: ${part}`);
      assert.equal(lines[index].match(/href="([^"]+)"/)?.[1], link, `${file}: ${name}`);
    }
  }
  assert.doesNotMatch(JSON.stringify({ courses, projects }), /DP-600|figma|lean canvas|font awesome/i);
});

test('nenhuma página pede arquivos a outros sites', () => {
  for (const name of ['index.html', 'riseup.html', 'curriculo/Curriculo_Davi_Steil.html', 'curriculo/Curriculo_Davi_Steil_EN.html']) {
    const loaded = [...read(name).matchAll(/<(?:script|img|link)[^>]*?(?:src|href)="(https?:[^"]+)"/g)].map(match => match[0])
      .filter(tag => !tag.includes('rel="canonical"'));
    assert.deepEqual(loaded, [], name);
  }
});

test('metadados: cada página tem título, descrição, endereço e imagem de compartilhamento coerentes', async () => {
  const { proofs } = await load('data/profile.js');
  const site = 'https://davisteildev.github.io/davisteildev-portfolio/';
  const preview = fs.readFileSync(path.join(ROOT, 'assets/og-preview.png'));
  for (const [name, address] of [['index.html', site], ['riseup.html', `${site}riseup.html`]]) {
    const page = read(name);
    const meta = key => page.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];
    assert.match(page, /<title[^>]*>[^<]{20,}<\/title>/, name);
    for (const key of ['description', 'og:title', 'og:description', 'og:site_name', 'og:locale', 'og:image:alt']) assert.ok(filled(meta(key)), `${name}: ${key}`);
    assert.equal(page.match(/<link rel="canonical" href="([^"]+)"/)?.[1], address);
    assert.equal(meta('og:url'), address);
    assert.equal(meta('twitter:card'), 'summary_large_image');
    assert.equal(meta('og:image'), `${site}assets/og-preview.png`);
    // A descrição diz o que a imagem mostra, com a contagem atual de testes.
    for (const signal of ['RiseUp', 'TestBot', `402 + ${proofs.at(-1).value.split(' ')[0]} testes`, 'Back-end Júnior']) assert.ok(meta('og:image:alt').includes(signal), `${name}: ${signal}`);
    // Largura e altura no cabeçalho do PNG.
    assert.deepEqual([meta('og:image:width'), meta('og:image:height')], [16, 20].map(at => String(preview.readUInt32BE(at))), name);
  }
});

test('busca: ignora acentos e maiúsculas e encontra pelas tecnologias', async () => {
  const { buildSearchIndex } = await load('shell/search-index.js');
  const { createSearch } = await load('core/search.js');
  const { apps } = await load('apps/index.js');
  const search = createSearch(buildSearchIndex({ apps }));
  const labels = text => search(text).map(entry => entry.label);
  for (const [text, expected] of [['python', /RiseUp/], ['FASTAPI', /RiseUp/], ['mysql', /RiseUp/], ['ollama', /TestBot/], ['cobaia', /TestBot/], ['codigo do davios', /Código do DaviOS/], ['vinil', /RetroSound/],
    ['clima', /Weather/], ['curriculo', /Currículo|Curriculo/], ['CURRÍCULO', /Currículo|Curriculo/], ['competencias', /Competências/],
    ['ingles', /./], ['email', /mail/i], ['tema claro', /Claro/i]]) {
    assert.ok(labels(text).some(label => expected.test(label)), `${text}: ${labels(text)}`);
  }
  assert.deepEqual(labels('xyzxyz'), []);
});

test('encaixe: bordas e cantos escolhem a área certa', async () => {
  const { snapZone, snapRect } = await load('core/geometry.js');
  const area = { width: 1200, height: 700 };
  assert.equal(snapZone(600, 300, area), null);
  assert.equal(snapZone(600, 0, area), 'max');
  const left = snapZone(0, 350, area);
  const right = snapZone(1200, 350, area);
  assert.deepEqual([left, right], ['left', 'right']);
  const [a, b] = [snapRect(left, area), snapRect(right, area)];
  assert.equal(a.width, b.width);
  assert.ok(a.left >= 0 && a.left + a.width <= b.left && b.left + b.width <= area.width, 'lado a lado, sem sobrepor');
});

test('áreas: toda tecnologia usada em um projeto tem esse projeto na área', async () => {
  const [{ domains, inDomain }, { projects, projectsWith }] = await Promise.all([load('data/domains.js'), load('data/projects.js')]);
  for (const { id, skills } of domains) {
    for (const skill of skills.filter(name => projectsWith(name).length)) {
      const shown = inDomain(projects, id);
      assert.ok(projectsWith(skill).some(project => shown.includes(project)), `${id}: ${skill} sem projeto`);
    }
  }
});
