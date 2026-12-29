/* Conteúdo usado pela janela do RiseUp e pela página riseup.html. */
import { find, findAll } from '../core/dom.js';
import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { diagrams } from '../data/diagrams.js';
import { profile } from '../data/profile.js';
import { riseup } from '../data/riseup.js';
import { connectActions } from './actions.js';
import { renderBrief } from './brief.js';
import { renderCover } from './project-cover.js';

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
      <header class="case-hero">
        <div>
          <p class="meta">${t('Em equipe')} · ${esc(tName(r.period))} · ${esc(t(r.program))}</p>
          ${standalone
            ? `<h1 class="case-hero-title">${esc(tName(r.title))}</h1>`
            : `<h3 class="case-hero-title">${esc(tName(r.title))}</h3>`}
          ${renderBrief(r.brief)}
        </div>
        <figure>
          ${renderCover({ id: 'riseup', shortTitle: 'RiseUp', diagram: diagrams.riseup })}
          <figcaption>${t('Diagrama conceitual sem endpoints, credenciais nem trechos de código privado.')}</figcaption>
        </figure>
      </header>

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
