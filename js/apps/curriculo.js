import { esc, externalLink } from '../core/html.js';
import { t } from '../core/i18n.js';
import { resume } from '../core/resume.js';
import { profile } from '../data/profile.js';
import { connectActions } from './actions.js';

/** @type {import('../types').App} */
export default {
  id: 'curriculo',
  hash: 'curriculo',
  icon: 'curriculo',
  tone: 'cobalt',
  title: 'Curriculo_Davi_Steil.pdf',
  shortTitle: 'Currículo',
  description: 'PDF de uma página',
  keywords: 'cv resume curriculum baixar download',
  desktopIcon: 'Curriculo.pdf',
  width: 640,
  height: 540,
  render(container, system) {
    const { page, pdf } = resume();
    container.innerHTML = `
      <div class="stack">
        <div>
          <h3 class="lead">${t('Currículo em uma página A4')}</h3>
          <p class="text">${t('PDF com texto selecionável, pronto para enviar ou imprimir.')}</p>
          <div class="actions">
            ${externalLink(pdf, t('Abrir PDF'), 'btn btn-primary')}
            ${externalLink(page, t('Versão web'), 'btn')}
            <button type="button" class="btn" data-copy-email>${t('Copiar e-mail')}</button>
          </div>
        </div>
        <section>
          <h3 class="heading">${t('O que está nele')}</h3>
          <ul class="rows">
            <li><strong>${t('Objetivo')}</strong><span>${t('Estágio ou vaga júnior, com foco em back-end (Python, FastAPI, MySQL e integração com IA).')}</span></li>
            <li><strong>${t('Destaque')}</strong><span>${esc(t(profile.award))}.</span></li>
            <li><strong>${t('Testes')}</strong><span>${t('RiseUp com 8 testes aprovados, checagem de tipos e build limpo em ambiente local.')}</span></li>
            <li><strong>${t('Formação')}</strong><span>${esc(t(profile.education))}.</span></li>
            <li><strong>${t('Idiomas')}</strong><span>${esc(t(profile.english))}.</span></li>
          </ul>
        </section>
        <p class="hint">${t('O telefone não aparece na versão pública.')}</p>
      </div>
    `;
    connectActions(container, system);
  }
};
