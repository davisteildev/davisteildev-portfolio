import { t } from '../core/i18n.js';
import { connectRiseUpContent, renderRiseUpContent } from './riseup-content.js';

/** @type {import('../types').AppModule} */
export default {
  render(container, system) {
    container.innerHTML = `
      <div class="toolbar">
        <span class="path">${t('Projetos')} / RiseUp</span>
        <span>${t('Código privado')}</span>
      </div>
      <div class="window-body">${renderRiseUpContent({ standalone: false })}</div>
    `;
    connectRiseUpContent(container, system);
  }
};
