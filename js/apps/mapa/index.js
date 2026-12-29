/* Mapa do Sistema: uma linha liga perfil, projetos, áreas, trajetória,
   competências, laboratório e contato. Escolher uma área acende tudo o que
   pertence a ela. O conteúdo vem de js/data; aqui só há a ligação entre eles. */
/** @import { App, Domain, Project } from '../../types' */
import { closest, connectTilt, find, findAll, play } from '../../core/dom.js';
import { esc, externalLink } from '../../core/html.js';
import { t, tName } from '../../core/i18n.js';
import { domains, inDomain } from '../../data/domains.js';
import { icons, monogram } from '../../data/icons.js';
import { lab } from '../../data/lab.js';
import { experiences, profile, skills } from '../../data/profile.js';
import { projects, projectsWith } from '../../data/projects.js';
import { connectActions } from '../actions.js';
import { renderCover } from '../project-cover.js';
import { branchRoute, mainRoute } from './routes.js';

const CURVE = 16;
const COLUMN = 860; // abaixo disso, uma parada embaixo da outra (também em css/map.css)

/* As paradas, na ordem da linha. */
const STATIONS = [
  { id: 'nucleo', title: 'Núcleo', body: renderCore },
  { id: 'projetos', title: 'Projetos', body: renderProjects },
  { id: 'areas', title: 'Áreas', body: renderDomains },
  { id: 'trajetoria', title: 'Trajetória', body: renderPath },
  { id: 'competencias', title: 'Competências', body: renderSkills },
  { id: 'laboratorio', title: 'Laboratório', body: renderLab },
  { id: 'contato', title: 'Contato', body: renderContact }
];

/** @type {(id: string, label: string) => string} */
const openButton = (id, label) => `<button type="button" class="text-link" data-open="${id}">${t(label)}</button>`;

function renderCore() {
  return `
    <div class="map-core">
      ${monogram}
      <p class="map-core-name">${esc(profile.name)}</p>
      <p>${esc(t(profile.role))}</p>
      <p>${t('Busco estágio ou vaga júnior.')}</p>
      <div class="actions">
        <button type="button" class="btn btn-sm btn-primary" data-start-tour>${t('Tour rápido')}</button>
        <button type="button" class="btn btn-sm" data-open="sobre">${t('Sobre mim')}</button>
      </div>
    </div>
  `;
}

/** @param {Project} project */
const renderProject = project => `
  <button type="button" class="map-project tilt" data-project="${esc(project.id)}" data-item="${esc(project.id)}">
    ${renderCover(project, { decorative: true })}
    <span class="map-project-text">
      <strong>${esc(project.shortTitle)}</strong>
      <small>${t(project.kind === 'equipe' ? 'Em equipe' : 'Individual')} · ${esc(tName(project.period))}</small>
    </span>
  </button>
`;

function renderProjects() {
  return `<div class="map-projects">${projects.map(renderProject).join('')}</div>`;
}

function renderDomains() {
  return `
    <div class="map-domains">
      ${domains.map(domain => `
        <button type="button" class="domain" data-domain-pick="${domain.id}" aria-pressed="false">
          ${icons[domain.icon]}<strong>${esc(t(domain.title))}</strong>
        </button>
      `).join('')}
    </div>
    <div class="domain-panel" aria-live="polite"></div>
  `;
}

/* Competências da área e onde ela aparece. Sem tecnologias próprias, valem as
   habilidades aplicadas nos itens do Laboratório. */
/** @param {Domain} domain */
function renderDomainPanel({ id, summary, skills: own }) {
  const labItems = inDomain(lab, id);
  const names = own.length ? own : [...new Set(labItems.flatMap(item => item.skills))];
  return `
    <p>${esc(t(summary))}</p>
    <ul class="tags">${names.map(name => `<li class="tag">${esc(tName(name))}</li>`).join('')}</ul>
    <p class="domain-where">
      <span>${t('Aparece em')}</span>
      ${inDomain(projects, id).map(project => `<button type="button" class="proof" data-project="${esc(project.id)}">${esc(project.shortTitle)}</button>`).join('')}
      ${labItems.map(item => `<button type="button" class="proof" data-open="laboratorio">${esc(t(item.title))}</button>`).join('')}
    </p>
  `;
}

function renderPath() {
  return `
    <ol class="timeline">
      <li><p class="meta">${t('Em andamento')}</p><h4>${esc(t(profile.education))}</h4></li>
      ${experiences.map(({ title, period, domains: areas }) => `
        <li data-domains="${areas.join(' ')}" data-item="trajetoria-${areas[0]}"><p class="meta">${esc(tName(period))}</p><h4>${esc(t(title))}</h4></li>
      `).join('')}
    </ol>
    ${openButton('sobre', 'Ver a trajetória completa')}
  `;
}

function renderSkills() {
  const proven = skills.flatMap(group => group.items).filter(({ name }) => projectsWith(name).length).slice(0, 6);
  return `
    <ul class="map-skills">
      ${proven.map(({ name }) => `
        <li data-domains="${domains.filter(domain => domain.skills.includes(name)).map(domain => domain.id).join(' ')}" data-item="${esc(name)}">
          <strong>${esc(tName(name))}</strong><span>${esc(projectsWith(name).map(project => project.shortTitle).join(' · '))}</span>
        </li>
      `).join('')}
    </ul>
    ${openButton('competencias', 'Ver todas, com as provas')}
  `;
}

function renderLab() {
  return `
    <ul class="map-lab">
      ${lab.map(item => `<li data-domains="${item.domains.join(' ')}" data-item="${esc(item.id)}"><strong>${esc(t(item.title))}</strong><span>${esc(t(item.goal))}</span></li>`).join('')}
    </ul>
    ${openButton('laboratorio', 'Abrir o Laboratório')}
  `;
}

function renderContact() {
  return `
    <div class="map-contact">
      <p>${esc(profile.email)}</p>
      <div class="actions">
        <button type="button" class="btn btn-primary" data-copy-email>${t('Copiar e-mail')}</button>
        ${externalLink(profile.linkedin, 'LinkedIn', 'btn')}
        ${externalLink(profile.github, 'GitHub', 'btn')}
        <button type="button" class="btn" data-open="contato">${t('Escrever uma mensagem')}</button>
      </div>
    </div>
  `;
}

/** Centro de um elemento em relação ao mapa, sem o efeito das animações. @type {(el: HTMLElement, stage: HTMLElement) => { x: number, y: number, bottom: number, top: number }} */
function placeOf(el, stage) {
  let left = 0;
  let top = 0;
  for (let node = /** @type {HTMLElement | null} */ (el); node && node !== stage; node = /** @type {HTMLElement | null} */ (node.offsetParent)) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { x: Math.round(left + el.offsetWidth / 2), y: Math.round(top + el.offsetHeight / 2), top, bottom: top + el.offsetHeight };
}

/** Desenha a linha e os ramais a partir de onde as paradas ficaram. @param {HTMLElement} stage */
function drawRoutes(stage) {
  const svg = find('.map-routes', stage);
  const column = stage.clientWidth < COLUMN;
  stage.dataset.shape = column ? 'coluna' : 'grade';
  svg.setAttribute('viewBox', `0 0 ${stage.clientWidth} ${stage.clientHeight}`);

  const stops = findAll('.stop', stage).map(el => placeOf(el, stage));
  const line = mainRoute(stops, { left: 3, right: stage.clientWidth - 3 }, CURVE);
  findAll('.route-line, .route-packets', svg).forEach(path => path.setAttribute('d', line));

  if (column) return;
  // Cada ramal atravessa em uma altura própria, para não correr sobre outro.
  const heading = placeOf(find('[data-station="areas"] h3', stage), stage);
  findAll('.route-branch', svg).forEach((path, index) => {
    const from = placeOf(find(`.map-project[data-item="${path.dataset.from}"]`, stage), stage);
    const to = placeOf(find(`[data-domain-pick="${path.dataset.to}"]`, stage), stage);
    path.setAttribute('d', branchRoute({ x: from.x + (index % 2 ? 8 : -8), y: from.bottom }, { x: to.x + (index % 2 ? 8 : -8), y: to.top }, heading.top - 8 - index * 6, 10));
  });
}

/* Uma luz sai da área e percorre cada ramal aceso; ao chegar, o projeto responde.
   Em coluna não há ramais: os projetos respondem na hora. */
/** @param {HTMLElement} stage */
function pulseRoutes(stage) {
  const svg = find('.map-routes', stage);
  findAll('.route-pulse', svg).forEach(path => path.remove());
  const travel = stage.dataset.shape === 'grade' ? 760 : 0;

  findAll('.route-branch.is-active', svg).forEach((branch, index) => {
    const delay = index * 130;
    if (travel) {
      const light = /** @type {SVGPathElement} */ (/** @type {unknown} */ (branch.cloneNode()));
      light.setAttribute('class', 'route-pulse');
      light.setAttribute('pathLength', '100');
      // O ramal é desenhado do projeto para a área: a luz corre no sentido contrário.
      const run = play(light, [{ strokeDashoffset: -100 }, { strokeDashoffset: 22 }], { duration: travel, delay, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'backwards' });
      if (run) {
        svg.append(light);
        run.onfinish = () => light.remove();
      }
    }
    const project = find(`.map-project[data-item="${branch.dataset.from}"]`, stage);
    const peak = projects.find(({ id }) => id === branch.dataset.from)?.highlight ? 1.05 : 1.035; // os principais respondem mais
    play(project, [{ scale: 1 }, { scale: peak, offset: 0.35 }, { scale: 0.99, offset: 0.7 }, { scale: 1 }], { duration: 560, delay: delay + travel * 0.72, easing: 'ease-out' });
  });
  findAll('li.is-lit', stage).forEach((item, index) => {
    play(item, [{ transform: 'none' }, { transform: 'translateX(7px)', offset: 0.4 }, { transform: 'none' }], { duration: 460, delay: travel + index * 45, easing: 'ease-out' });
  });
}

/** @type {App} */
export default {
  id: 'mapa',
  hash: 'mapa',
  icon: 'mapa',
  tone: 'cobalt',
  title: 'Mapa do Sistema',
  shortTitle: 'Mapa',
  description: 'Perfil, projetos e áreas em uma linha só',
  keywords: 'visao geral mapa ecossistema inicio areas dominios navegar',
  desktopIcon: 'Mapa',
  pinned: true,
  width: 1180,
  height: 720,
  flush: true,
  render(container, system, kept = domains[0].id) {
    container.innerHTML = `
      <div class="map-layout">
        <nav class="map-index" aria-label="${t('Paradas do mapa')}">
          <ol>
            ${STATIONS.map(({ id, title }, index) => `
              <li><button type="button" data-goto="${id}" aria-label="${index + 1}, ${t(title)}"><i aria-hidden="true">${index + 1}</i><span>${t(title)}</span></button></li>
            `).join('')}
          </ol>
        </nav>
        <div class="map-scroll" data-scroller>
          <div class="map-stage">
            <svg class="map-routes" aria-hidden="true">
              ${projects.flatMap(project => project.domains.map(domain => `<path class="route-branch" data-from="${esc(project.id)}" data-to="${domain}" data-domains="${domain}"/>`)).join('')}
              <path class="route-line" pathLength="100"/>
              <path class="route-packets" pathLength="100"/>
            </svg>
            ${STATIONS.map(({ id, title, body }, index) => `
              <section class="station" data-station="${id}" aria-labelledby="map-${id}">
                <h3 id="map-${id}" tabindex="-1"><i class="stop" aria-hidden="true">${index + 1}</i><span>${t(title)}</span></h3>
                ${body()}
              </section>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    const stage = find('.map-stage', container);
    const scroller = find('.map-scroll', container);
    connectActions(container, system);
    connectTilt(container);
    findAll('.map-project', stage).forEach(el => {
      el.dataset.domains = projects.find(project => project.id === el.dataset.item)?.domains.join(' ');
    });

    /* ---- Áreas: a escolhida acende o que pertence a ela ---- */

    /** @param {string} id */
    function pick(id) {
      const domain = domains.find(item => item.id === id) ?? domains[0];
      stage.dataset.domain = domain.id;
      findAll('[data-domain-pick]', stage).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.domainPick === domain.id)));
      findAll('[data-domains]', stage).forEach(el => el.classList.toggle(el.matches('path') ? 'is-active' : 'is-lit', (el.dataset.domains ?? '').split(' ').includes(domain.id)));
      find('.domain-panel', stage).innerHTML = renderDomainPanel(domain);
    }
    pick(kept);

    /* ---- Índice: leva à parada e acompanha a rolagem ---- */

    let current = '';
    /** @param {string} id */
    function mark(id) {
      if (id === current) return;
      current = id;
      findAll('[data-goto]', container).forEach(button => button.setAttribute('aria-current', String(button.dataset.goto === id)));
    }
    const stations = findAll('.station', stage);
    // Indo a uma parada, as do caminho não contam: vale chegar ou a pessoa rolar.
    let destination = -1;
    const letGo = () => { destination = -1; };
    function followScroll() {
      if (destination >= 0 && Math.abs(scroller.scrollTop - destination) > 1) return;
      letGo();
      const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
      const reached = stations.filter(el => el.offsetTop <= scroller.scrollTop + 90);
      const row = (atEnd ? stations.at(-1) : reached.at(-1))?.offsetTop ?? 0;
      const visible = stations.filter(el => el.offsetTop === row);
      // Paradas lado a lado: fica a que já estava marcada.
      const chosen = stations.find(el => el.dataset.station === current);
      const chosenShown = chosen && atEnd && chosen.offsetTop >= scroller.scrollTop;
      if (!chosenShown && !visible.some(el => el.dataset.station === current)) mark(visible[0]?.dataset.station ?? STATIONS[0].id);
    }
    mark(STATIONS[0].id);
    scroller.addEventListener('scroll', followScroll, { passive: true });
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) scroller.addEventListener(type, letGo, { passive: true });

    container.addEventListener('click', event => {
      const domain = closest(event, '[data-domain-pick]')?.dataset.domainPick;
      if (domain) {
        pick(domain);
        pulseRoutes(stage);
      }
      const target = closest(event, '[data-goto]')?.dataset.goto;
      if (!target) return;
      const station = find(`[data-station="${target}"]`, stage);
      mark(target);
      const top = Math.min(station.offsetTop - 8, scroller.scrollHeight - scroller.clientHeight);
      destination = top;
      scroller.scrollTo({ top });
      find('h3', station).focus({ preventScroll: true });
    });

    new ResizeObserver(() => drawRoutes(stage)).observe(stage);
    return { keep: () => stage.dataset.domain ?? '' };
  }
};
