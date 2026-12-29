/* Conteúdo de uma janela cujo aplicativo falhou: o visitante ainda tem saída. */
import { profile } from '../data/profile.js';
import { externalLink } from '../core/html.js';
import { t } from '../core/i18n.js';
import { connectActions } from './actions.js';

/** @type {(container: HTMLElement, system: import('../types').System) => void} */
export function renderAppError(container, system) {
  container.innerHTML = `
    <div class="stack app-error" role="alert">
      <h3 class="lead">${t('Este aplicativo não abriu.')}</h3>
      <p class="text">${t('Recarregue a página para tentar de novo. O contato e o currículo continuam disponíveis.')}</p>
      <div class="actions">
        <button type="button" class="btn btn-primary" data-copy-email>${t('Copiar e-mail')}</button>
        ${externalLink(profile.resumePdfPath, t('Currículo (PDF)'), 'btn')}
      </div>
    </div>
  `;
  connectActions(container, system);
}
