/* Explorador de projetos: a pasta, com filtro por tecnologia, e o estudo de
   caso de cada um em #projetos/<id>. Tudo vem de data/projects.js. */
/** @import { Project } from '../types' */
import { connectTilt, find } from '../core/dom.js';
import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { icons } from '../data/icons.js';
import { findProject, projects, projectsWith, projectTags } from '../data/projects.js';
import { connectActions } from './actions.js';
import { renderBrief } from './brief.js';
import { renderCover } from './project-cover.js';

const KIND = { equipe: 'Em equipe', individual: 'Individual' };

/** @param {Project} project */
const renderLinks = ({ links }) => [
  links.demo && externalLink(links.demo, t('Ver demo'), 'btn btn-primary btn-sm'),
  links.repo && externalLink(links.repo, t('Código')),
  links.page && externalLink(links.page, t('Abrir página'))
].filter(Boolean).join('');

/** @param {string[]} tags */
const renderTags = tags => `<ul class="tags" aria-label="${t('Tecnologias')}">${tags.map(tag => `<li class="tag">${esc(tName(tag))}</li>`).join('')}</ul>`;

/** @param {Project} project */
const renderCard = project => `
  <article class="project-card" data-identity="${esc(project.id)}">
    <div class="tilt">${renderCover(project)}</div>
    <div class="project-info">
      <p class="meta">${t(KIND[project.kind])} · ${esc(t(project.status))} · ${esc(tName(project.period))}</p>
      <h3>${esc(tName(project.title))}</h3>
      <p class="text">${esc(t(project.summary))}</p>
      ${renderTags(project.tags)}
      <div class="actions">
        <button type="button" class="btn btn-sm" data-project="${esc(project.id)}">${t('Ler estudo de caso')}</button>
        ${renderLinks(project)}
      </div>
    </div>
  </article>
`;

/** @param {string} tag */
const renderFolder = tag => `
  <div class="toolbar">
    <span class="path">${t('Projetos')}</span>
    <label class="filter">${t('Tecnologia')}
      <select data-filter>
        <option value="">${t('Todas')}</option>
        ${projectTags.map(item => `<option value="${esc(item)}"${item === tag ? ' selected' : ''}>${esc(tName(item))}</option>`).join('')}
      </select>
    </label>
  </div>
  <div class="window-body">
    <p class="sr-only" role="status" data-count></p>
    <div class="projects-grid"></div>
  </div>
`;

/** @param {Project & { study: NonNullable<Project['study']> }} project */
const renderStudy = project => `
  <div class="toolbar">
    <button type="button" class="btn btn-sm btn-ghost" data-up>${icons.voltar} ${t('Projetos')}</button>
    <span class="path">${esc(project.shortTitle)}</span>
  </div>
  <div class="window-body study" data-identity="${esc(project.id)}">
    <header class="study-hero${project.study.brief ? ' has-brief' : ''}">
      <div>
        <p class="meta">${t(KIND[project.kind])} · ${esc(t(project.status))} · ${esc(tName(project.period))}</p>
        <h3 tabindex="-1">${esc(tName(project.title))}</h3>
        ${project.study.brief ? renderBrief(project.study.brief) : `<p>${esc(t(project.summary))}</p>`}
        ${renderLinks(project) && `<div class="actions">${renderLinks(project)}</div>`}
      </div>
      <figure>
        ${renderCover(project)}
        ${project.cover?.note ? `<figcaption>${esc(t(project.cover.note))}</figcaption>` : ''}
      </figure>
    </header>
    <div class="study-content">
      <section><h4>${t('Contexto')}</h4><p>${esc(t(project.study.problem))}</p></section>
      <section><h4>${t('O que faz')}</h4><ul>${project.study.features.map(item => `<li>${esc(t(item))}</li>`).join('')}</ul></section>
      <section>
        <h4>${t('Decisões no código')}</h4>
        <div class="decisions">
          ${project.study.decisions.map(({ title, text }) => `<article><h5>${esc(t(title))}</h5><p>${esc(t(text))}</p></article>`).join('')}
        </div>
      </section>
      ${project.study.metrics ? `
        <section>
          <h4>${t('Números medidos')}</h4>
          <dl class="metrics">
            ${project.study.metrics.map(({ value, label }) => `<div><dt>${esc(tName(value))}</dt><dd>${esc(t(label))}</dd></div>`).join('')}
          </dl>
        </section>` : ''}
      ${project.study.limits ? `
        <section class="limits">
          <h4>${t('Limites honestos')}</h4>
          <ul>${project.study.limits.map(item => `<li>${esc(t(item))}</li>`).join('')}</ul>
        </section>` : ''}
      <section><h4>${t('Tecnologias')}</h4>${renderTags(project.tags)}</section>
    </div>
  </div>
`;

/** @type {import('../types').App} */
export default {
  id: 'projetos',
  hash: 'projetos',
  icon: 'projetos',
  tone: 'ipe',
  title: 'Projetos',
  shortTitle: 'Projetos',
  description: 'RiseUp, TestBot, Weather App e RetroSound',
  keywords: 'pasta portfolio trabalhos cases estudos demo codigo',
  desktopIcon: 'Projetos',
  pinned: true,
  width: 860,
  height: 580,
  flush: true,
  render(container, system, kept = '') {
    let tag = kept;

    function showCards() {
      const list = tag ? projectsWith(tag) : projects;
      find('.projects-grid', container).innerHTML = list.map(renderCard).join('');
      find('[data-count]', container).textContent = t(list.length === 1 ? '{n} projeto' : '{n} projetos', { n: list.length });
    }

    connectActions(container, system);
    connectTilt(container);
    container.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('[data-up]')) system.goUp('projetos');
    });
    container.addEventListener('change', event => {
      if (!(event.target instanceof HTMLSelectElement)) return;
      tag = event.target.value;
      showCards();
    });

    /** @param {string} param */
    function show(param) {
      const project = findProject(param);
      if (project?.study) {
        const hadFocus = container.contains(document.activeElement);
        container.innerHTML = renderStudy({ ...project, study: project.study });
        if (hadFocus) find('h3', container).focus({ preventScroll: true });
        return;
      }
      container.innerHTML = renderFolder(tag);
      showCards();
    }

    show('');
    return { show, keep: () => tag };
  }
};
