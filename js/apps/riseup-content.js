/* Conteúdo usado pela janela do RiseUp e pela página riseup.html. */
import { find, findAll } from '../core/dom.js';
import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { profile } from '../data/profile.js';
import { riseup } from '../data/riseup.js';
import { connectActions } from './actions.js';

/** @param {{ standalone: boolean }} options */
export function renderRiseUpContent({ standalone }) {
  const r = riseup;
  const hasScreens = r.screens.some(s => s.ready);

  const screensHtml = r.screens.map(s => `
    <figure class="gallery-card${s.wide ? ' gallery-card--wide' : ''}">
      ${s.ready ? `
      <div class="gallery-media" data-screen-title="${esc(t(s.title))}" data-screen-desc="${esc(t(s.desc))}">
        <button type="button" class="gallery-zoom" aria-label="${esc(t('Ampliar {title}', { title: t(s.title) }))}">
          <img src="${esc(s.file)}" alt="${esc(t(s.desc))}" loading="lazy">
        </button>
      </div>` : ''}
      <figcaption class="gallery-caption">
        <strong>${esc(t(s.title))}</strong>
        <p>${esc(t(s.desc))}</p>
      </figcaption>
    </figure>
  `).join('');

  return `
    <div class="case-content">
      <header>
        <div class="case-top-badges">
          <span class="tag">${esc(t(r.program))}</span>
          <span class="tag">${t('Código privado · sem demo online')}</span>
          <span class="tag">${esc(tName(r.period))}</span>
        </div>
        ${standalone
          ? `<h1 class="case-hero-title">${esc(tName(r.title))}</h1>`
          : `<h3 class="case-hero-title">${esc(tName(r.title))}</h3>`}
        <p class="case-subtitle">${esc(t(r.overview))}</p>
      </header>

      <div class="case-meta-grid">
        <div class="case-meta-card">
          <small>${t('Meu foco')}</small>
          <strong>${t('IA (Gemini) + back-end &amp; segurança')}</strong>
        </div>
        <div class="case-meta-card">
          <small>${t('Banco de dados')}</small>
          <strong>${esc(r.database)}</strong>
        </div>
        <div class="case-meta-card">
          <small>Stack</small>
          <strong>Python · FastAPI · React/TS</strong>
        </div>
        <div class="case-meta-card">
          <small>${t('Formato')}</small>
          <strong>${t('Projeto em equipe')}</strong>
        </div>
      </div>

      <section class="case-block">
        <p class="meta">${t('Problema')}</p>
        <h2>${t('Organizar a operação real em um único lugar')}</h2>
        <p>${esc(t(r.problem))}</p>
      </section>

      <section class="case-block">
        <p class="meta">${t('Minha atuação')}</p>
        <h2>${t('O que eu construí e revisei na equipe')}</h2>
        <ul class="case-bullets">
          ${r.contributions.map(item => `<li>${esc(t(item))}</li>`).join('')}
        </ul>
      </section>

      <section class="case-block">
        <p class="meta">${t('Arquitetura')}</p>
        <h2>${t('Fluxo entre interface, API, banco e IA')}</h2>
        <div class="arch-diagram" role="img" aria-label="${t('Diagrama conceitual: React e TypeScript enviam requisições para FastAPI em Python, que conversa com MySQL e Google Gemini')}">
          <div class="arch-node">
            <strong>${t('Interface Web')}</strong>
            <span>React · TypeScript</span>
          </div>
          <div class="arch-arrow" aria-hidden="true">→</div>
          <div class="arch-node">
            <strong>${t('API Back-end')}</strong>
            <span>${t('Python · FastAPI · Segurança')}</span>
          </div>
          <div class="arch-arrow" aria-hidden="true">→</div>
          <div class="arch-node">
            <strong>${t('Dados &amp; IA')}</strong>
            <span>MySQL + Google Gemini</span>
          </div>
        </div>
        <p class="hint">${t('Diagrama conceitual sem endpoints, credenciais nem trechos de código privado.')}</p>
      </section>

      <section class="case-block">
        <p class="meta">${t('Verificação')}</p>
        <h2>${t('Evidência do estado testado localmente')}</h2>
        <div class="qa-strip">
          ${r.qaHighlights.map(q => `
            <div class="qa-card">
              <strong>${esc(t(q.value))}</strong>
              <span>${esc(t(q.label))}</span>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="case-block">
        <p class="meta">${t('Módulos')}</p>
        <h2>${t(hasScreens ? 'Telas com dados fictícios' : 'O que a plataforma cobre')}</h2>
        <div class="case-callout">${esc(t(r.privacyNote))}${hasScreens ? ` ${esc(t(r.screensNote))}` : ''}</div>
        <div class="gallery-grid">${screensHtml}</div>
      </section>

      <section class="case-block">
        <h2>${t('Principais aprendizados')}</h2>
        <ul class="case-bullets">
          ${r.learnings.map(item => `<li>${esc(t(item))}</li>`).join('')}
        </ul>
      </section>

      <footer class="case-actions-footer">
        ${standalone
          ? `<a class="btn btn-primary" href="index.html">← ${t('Voltar para a Área de Trabalho')}</a>`
          : externalLink('riseup.html', t('Abrir link compartilhável'), 'btn')}
        <button type="button" class="btn${standalone ? '' : ' btn-primary'}" data-copy-email>${t('Copiar e-mail para conversar')}</button>
        ${externalLink(profile.linkedin, 'LinkedIn', 'btn')}
      </footer>
    </div>
  `;
}

/**
 * Liga os botões e o zoom das capturas; se um arquivo falhar, fica só a descrição do módulo.
 * @param {HTMLElement} container
 * @param {Pick<import('../types').System, 'copyEmail' | 'openLightbox'>} system
 */
export function connectRiseUpContent(container, system) {
  findAll('.gallery-media', container).forEach(box => {
    const img = /** @type {HTMLImageElement} */ (find('img', box));
    img.addEventListener('error', () => box.remove(), { once: true });
    find('.gallery-zoom', box).addEventListener('click', () => {
      system.openLightbox(img.currentSrc || img.src, box.dataset.screenTitle ?? '', box.dataset.screenDesc ?? '');
    });
  });
  connectActions(container, system);
}
