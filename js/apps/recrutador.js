/* Modo leitura: tudo em uma folha, na ordem em que um recrutador procura. */
/** @import { Project } from '../types' */
import { closest, find, findAll } from '../core/dom.js';
import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { resume } from '../core/resume.js';
import { experiences, profile, skills } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { connectActions } from './actions.js';
import { renderEvidence } from './evidence.js';
import { renderProofs } from './proofs.js';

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

/* As partes da folha. São botões, e não links: o # do endereço é das janelas. */
const PARTS = [['resumo', 'Resumo'], ['projetos', 'Projetos'], ['tecnologias', 'Tecnologias'], ['experiencia', 'Experiência'], ['contato', 'Contato']];

/** @param {string} [className] */
const leaveButton = (className = '') => `<button type="button" class="btn btn-sm${className}" data-leave><span aria-hidden="true">←</span>${t('Voltar para a área de trabalho')}</button>`;

/** @param {string} name */
const renderTech = name => `
  <li><button type="button" class="tech" data-tech="${esc(name)}" aria-pressed="false"><span class="tech-marker" aria-hidden="true">&gt;</span><span>${esc(tName(name))}</span></button></li>
`;

/** @type {(label: string, href: string, text: string, external?: boolean) => string} */
const renderContact = (label, href, text, external = true) => `
  <div><dt>${esc(label)}</dt><dd><a class="text-link" href="${esc(href)}"${external ? ' target="_blank" rel="noreferrer"' : ''}>${esc(text)}</a></dd></div>
`;

/** @type {import('../types').AppModule} */
export default {
  render(container, system, kept = '') {
    container.innerHTML = `
      <div class="recruiter">
        <div class="sheet-bar">
          ${leaveButton()}
          <nav class="sheet-jumps" aria-label="${t('Nesta página')}">
            ${PARTS.map(([id, label]) => `<button type="button" data-jump="${id}">${t(label)}</button>`).join('')}
          </nav>
        </div>

        <header data-part="resumo">
          <div>
            <h3 class="lead" tabindex="-1">${esc(profile.fullName)}</h3>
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

        <section data-part="projetos">
          <h3 class="heading" tabindex="-1">${t('Projetos')}</h3>
          <div class="recruiter-projects">
            ${projects.map(renderProject).join('')}
          </div>
        </section>

        <section data-part="tecnologias">
          <h3 class="heading" tabindex="-1">${t('Tecnologias')}</h3>
          <div class="tech-groups">
            ${skills.map(({ group, items }) => `
              <div class="tech-group"><h4>${esc(t(group))}</h4><ul>${items.map(item => renderTech(item.name)).join('')}</ul></div>
            `).join('')}
          </div>
          <p class="tech-result" role="status"></p>
        </section>

        <section data-part="experiencia">
          <h3 class="heading" tabindex="-1">${t('Experiência')}</h3>
          <ol class="timeline">
            ${experiences.map(({ title, period, desc }) => `
              <li><p class="meta">${esc(tName(period))}</p><h4>${esc(t(title))}</h4><p class="text">${esc(t(desc))}</p></li>
            `).join('')}
          </ol>
        </section>

        <section data-part="contato">
          <h3 class="heading" tabindex="-1">${t('Contato')}</h3>
          <dl class="sheet-contact">
            ${renderContact('E-mail', `mailto:${profile.email}`, profile.email, false)}
            ${renderContact('LinkedIn', profile.linkedin, profile.linkedin.replace('https://www.', ''))}
            ${renderContact('GitHub', profile.github, profile.github.replace('https://', ''))}
          </dl>
        </section>

        ${leaveButton(' mobile-only')}
      </div>
    `;
    connectActions(container, system);

    /* Uma tecnologia por vez; escolher de novo a mesma desfaz. */
    let chosen = '';
    const result = find('.tech-result', container);
    /** @param {string} name */
    function choose(name) {
      chosen = name;
      findAll('.tech', container).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tech === name)));
      const skill = skills.flatMap(({ items }) => items).find(item => item.name === name);
      result.innerHTML = skill
        ? `<strong>${esc(tName(name))}</strong><span class="proofs">${renderEvidence(skill)}</span>`
        : t('Escolha uma tecnologia para ver onde usei.');
    }
    choose(kept);

    container.addEventListener('click', event => {
      const { tech, jump, leave } = closest(event, '[data-tech], [data-jump], [data-leave]')?.dataset ?? {};
      if (leave !== undefined) system.closeApp('recrutador');
      else if (tech) choose(tech === chosen ? '' : tech);
      else if (jump) {
        const heading = find(`[data-part="${jump}"] h3`, container);
        heading.scrollIntoView();
        heading.focus({ preventScroll: true });
      }
    });
    return { keep: () => chosen };
  }
};
