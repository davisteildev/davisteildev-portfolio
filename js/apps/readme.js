import { connectTilt } from '../core/dom.js';
import { esc } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { projects } from '../data/projects.js';
import { connectActions } from './actions.js';
import { renderCover } from './project-cover.js';

/** @type {import('../types').App} */
export default {
  id: 'readme',
  hash: 'inicio',
  icon: 'readme',
  tone: 'cobalt',
  title: 'LEIA-ME',
  shortTitle: 'LEIA-ME',
  description: 'Resumo em 30 segundos',
  keywords: 'inicio apresentacao resumo comece',
  desktopIcon: 'LEIA-ME',
  width: 680,
  height: 540,
  position: (w, h, width, height) => ({
    left: Math.min(Math.max(216, Math.round((w - width) * 0.3)), Math.max(216, w - 480 - width)),
    top: Math.round((h - height) * 0.42)
  }),
  render(container, system) {
    container.innerHTML = `
      <div class="stack readme">
        <div>
          <h3 class="lead">${t('Construo o que roda por trás da tela.')}</h3>
          <p class="text">
            ${t('Sou <strong>Davi Steil</strong>, estudante de Ciência da Computação na UCB, com foco em back-end.')}
            ${t('No RiseUp, projeto em equipe, integrei o Google Gemini com FastAPI e MySQL e apoiei a segurança do back-end.')}
          </p>
        </div>

        <dl class="facts">
          <div class="fact"><dt>${t('Projeto Access')}</dt><dd>${t('2º lugar / 10 finalistas')}</dd></div>
          <div class="fact"><dt>${t('Residência')}</dt><dd>UCB + Porto Digital</dd></div>
          <div class="fact"><dt>${t('Idioma')}</dt><dd>${t('Inglês B2 (Cambridge)')}</dd></div>
        </dl>

        <section>
          <h3 class="heading">${t('Projetos para ver agora')}</h3>
          <div class="shelf">
            ${projects.map(project => `
              <button type="button" class="shelf-item" data-project="${esc(project.id)}">
                <span class="tilt">${renderCover(project, { decorative: true })}</span>
                <strong>${esc(project.shortTitle)}</strong>
                <small>${esc(project.tags.slice(0, 2).map(tName).join(' · '))}</small>
              </button>
            `).join('')}
          </div>
        </section>

        <div class="actions">
          <button type="button" class="btn btn-primary" data-open="projetos">${t('Ver projetos')}</button>
          <button type="button" class="btn" data-start-tour>${t('Tour rápido')}</button>
          <button type="button" class="btn" data-open="mapa">${t('Abrir o mapa')}</button>
          <button type="button" class="btn" data-open="contato">${t('Falar comigo')}</button>
        </div>
      </div>
    `;
    connectActions(container, system);
    connectTilt(container);
  }
};
