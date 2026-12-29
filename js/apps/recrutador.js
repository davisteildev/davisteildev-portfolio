import { closest } from '../core/dom.js';
import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { resume } from '../core/resume.js';
import { experiences, profile, skills } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { connectActions } from './actions.js';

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

        <section>
          <h3 class="heading">${t('Projetos')}</h3>
          <div class="recruiter-projects">
            ${projects.map(project => `
              <article>
                <h4>${esc(tName(project.title))}</h4>
                <p class="meta">${t(project.kind === 'equipe' ? 'Em equipe' : 'Individual')} · ${esc(t(project.status))}</p>
                <p class="text">${esc(t(project.summary))}</p>
                <div class="actions">
                  <button type="button" class="btn btn-sm" data-project="${esc(project.id)}">${t('Estudo de caso')}</button>
                  ${project.links.demo ? externalLink(project.links.demo, 'Demo') : ''}
                  ${project.links.repo ? externalLink(project.links.repo, t('Código')) : ''}
                </div>
              </article>
            `).join('')}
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
