import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { monogram } from '../data/icons.js';
import { courses, experiences, profile } from '../data/profile.js';
import { connectActions } from './actions.js';

/** @type {import('../types').AppModule} */
export default {
  render(container, system) {
    container.innerHTML = `
      <div class="about">
        <aside class="badge">
          <div class="badge-mark">${monogram}</div>
          <h3>${esc(profile.fullName)}</h3>
          <p>${esc(t(profile.role))}</p>
          <dl>
            <div><dt>${t('Curso')}</dt><dd>${t('Ciência da Computação, UCB')}</dd></div>
            <div><dt>${t('Cidade')}</dt><dd>${esc(profile.location)}</dd></div>
            <div><dt>${t('Idioma')}</dt><dd>${esc(t(profile.english))}</dd></div>
            <div><dt>${t('Busco')}</dt><dd>${t('Vaga de Back-end Júnior')}</dd></div>
          </dl>
        </aside>

        <div class="stack">
          <section>
            <h3 class="lead">${t('Gosto de entender como as coisas funcionam por trás da tela.')}</h3>
            <p class="text">
              ${t('Meu foco é <strong>back-end</strong>: APIs, banco de dados, integração com IA e segurança.')}
              ${t('Também construo interfaces, para entregar o projeto completo.')}
            </p>
            <div class="actions">
              <button type="button" class="btn btn-sm" data-open="competencias">${t('Ver competências')}</button>
              <button type="button" class="btn btn-sm" data-open="curriculo">${t('Currículo')}</button>
            </div>
          </section>

          <section>
            <h3 class="heading">${t('Formação e experiências')}</h3>
            <ol class="timeline">
              <li>
                <p class="meta">${t('Em andamento')}</p>
                <h4>${esc(t(profile.education))}</h4>
                <p class="text">${t('Base em lógica de programação (C), estruturação de software, projetos em equipe e inclusão digital.')}</p>
              </li>
              ${experiences.map(({ title, period, desc }) => `
                <li>
                  <p class="meta">${esc(tName(period))}</p>
                  <h4>${esc(t(title))}</h4>
                  <p class="text">${esc(t(desc))}</p>
                </li>
              `).join('')}
            </ol>
          </section>

          <section>
            <h3 class="heading">${t('Cursos e idiomas')}</h3>
            <ul class="rows course-rows">
              ${courses.map(({ name, org, status, link }) => `
                <li><strong>${link ? externalLink(link, tName(name), 'text-link') : esc(tName(name))}</strong><span>${esc(tName(org))}</span><em>${esc(t(status))}</em></li>
              `).join('')}
            </ul>
          </section>
        </div>
      </div>
    `;
    connectActions(container, system);
  }
};
