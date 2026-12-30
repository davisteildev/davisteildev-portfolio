/** @import { Project, Proof } from '../types' */
import { closest } from '../core/dom.js';
import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { resume } from '../core/resume.js';
import { experiences, profile, proofs, skills } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { connectActions } from './actions.js';

/** @param {Proof} proof */
function renderProof({ value, label, open, project, href }) {
  const text = `<strong>${esc(t(value))}</strong><span>${esc(t(label))}</span>`;
  if (href) return `<li><a class="home-proof" href="${esc(href)}" target="_blank" rel="noreferrer">${text}</a></li>`;
  return `<li><button type="button" class="home-proof" ${project ? `data-project="${esc(project)}"` : `data-open="${open}"`}>${text}</button></li>`;
}

/** As três provas, aqui e na abertura (js/shell/home.js). */
export const renderProofs = () => `<ul class="home-proofs" aria-label="${t('Provas rápidas')}">${proofs.map(renderProof).join('')}</ul>`;

/* Os principais, com `highlight`, têm selo e superfície própria: não ter link público
   não os deixa parecer menores que os outros. */
/** @param {Project} project */
const renderProject = project => `
  <article${project.highlight ? ' class="is-featured"' : ''}>
    <header>
      <h4>${esc(tName(project.title))}</h4>
      ${project.highlight ? `<span class="featured-mark">${t('Destaque')}</span>` : ''}
    </header>
    <p class="meta">${t(project.kind === 'equipe' ? 'Em equipe' : 'Individual')} · ${esc(t(project.status))}</p>
    <p class="text">${esc(t(project.summary))}</p>
    <ul class="tags" aria-label="${t('Tecnologias')}">${project.tags.slice(0, project.highlight ? 6 : 5).map(tag => `<li class="tag">${esc(tName(tag))}</li>`).join('')}</ul>
    <div class="actions">
      <button type="button" class="btn btn-sm" data-project="${esc(project.id)}">${t(project.highlight ? 'Estudo de caso completo' : 'Estudo de caso')}</button>
      ${project.links.demo ? externalLink(project.links.demo, 'Demo') : ''}
      ${project.links.repo ? externalLink(project.links.repo, t('Código')) : ''}
      ${project.links.page ? externalLink(project.links.page, t('Abrir página')) : ''}
    </div>
  </article>
`;

/** @type {import('../types').App} */
export default {
  id: 'recrutador',
  hash: 'lista',
  icon: 'lista',
  tone: 'ipe',
  title: 'Modo Recrutador',
  shortTitle: 'Modo Recrutador',
  description: 'Tudo em uma página, para leitura rápida',
  keywords: 'resumo lista rh recrutamento',
  width: 820,
  height: 580,
  startMaximized: true,
  render(container, system) {
    container.innerHTML = `
      <div class="recruiter">
        <header>
          <div>
            <h3 class="lead">${esc(profile.fullName)}</h3>
            <p class="text"><strong>${esc(t(profile.role))}</strong> · ${t('Estágio ou vaga júnior')}</p>
            <p class="text">${esc(t(profile.education))} · ${esc(profile.location)} · ${esc(t(profile.english))}</p>
          </div>
          <div class="actions">
            <button type="button" class="btn btn-primary" data-copy-email>${t('Copiar e-mail')}</button>
            ${externalLink(resume().pdf, t('Currículo (PDF)'), 'btn')}
            ${externalLink(profile.sourceUrl, t('Código do DaviOS'), 'btn')}
            ${externalLink(profile.linkedin, 'LinkedIn', 'btn')}
          </div>
        </header>

        ${renderProofs()}

        <section>
          <h3 class="heading">${t('Projetos')}</h3>
          <div class="recruiter-projects">
            ${projects.map(renderProject).join('')}
          </div>
        </section>

        <div class="recruiter-columns">
          <section>
            <h3 class="heading">${t('Experiências')}</h3>
            <ol class="timeline">
              ${experiences.map(({ title, period, desc }) => `
                <li><p class="meta">${esc(tName(period))}</p><h4>${esc(t(title))}</h4><p class="text">${esc(t(desc))}</p></li>
              `).join('')}
            </ol>
          </section>
          <section>
            <h3 class="heading">${t('Tecnologias')}</h3>
            <dl class="stack-list">
              ${skills.map(({ group, items }) => `<div><dt>${esc(t(group))}</dt><dd>${esc(items.map(item => tName(item.name)).join(', '))}</dd></div>`).join('')}
            </dl>
          </section>
        </div>

        <button type="button" class="btn btn-sm" data-leave>${t('Ir para a área de trabalho')}</button>
      </div>
    `;
    connectActions(container, system);
    container.addEventListener('click', event => {
      if (closest(event, '[data-leave]')) system.closeApp('recrutador');
    });
  }
};
