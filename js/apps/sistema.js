import { find } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { mountThemePicker } from '../core/theme-picker.js';
import { monogram } from '../data/icons.js';
import { OS_VERSION } from '../data/profile.js';
import { connectActions } from './actions.js';

/** @type {import('../types').App} */
export default {
  id: 'sistema',
  hash: 'sistema',
  icon: 'sistema',
  tone: 'grafite',
  title: 'Temas e sistema',
  shortTitle: 'Sistema',
  description: 'Temas, janelas e atalhos',
  keywords: 'configuracoes preferencias aparencia atalhos teclado sobre este computador',
  desktopIcon: 'Temas e sistema',
  width: 540,
  height: 580,
  render(container, system) {
    container.innerHTML = `
      <div class="stack">
        <div class="system-head">
          ${monogram}
          <div>
            <h3>DaviOS ${OS_VERSION}</h3>
            <p class="text">${t('HTML, CSS e JavaScript, sem framework.')}</p>
          </div>
        </div>
        <section>
          <h3 class="heading">${t('Tema')}</h3>
          <div class="theme-swatches" data-theme-picker></div>
        </section>
        <section class="desktop-only">
          <h3 class="heading">${t('Janelas')}</h3>
          <p class="text">${t('Posição e tamanho ficam salvos neste navegador. Arraste uma janela até a borda para encaixá-la.')}</p>
          <button type="button" class="btn btn-sm" data-reset-layout>${t('Restaurar layout padrão')}</button>
        </section>
        <section class="desktop-only">
          <h3 class="heading">${t('Atalhos')}</h3>
          <ul class="rows shortcuts">
            <li><kbd>Ctrl K</kbd><span>${t('Buscar em tudo')}</span></li>
            <li><kbd>F6</kbd><span>${t('Alternar entre janelas')}</span></li>
            <li><kbd>Esc</kbd><span>${t('Fechar a janela em uso')}</span></li>
            <li><kbd>${t('Setas')}</kbd><span>${t('Mover a janela, com o foco no ícone da barra de título. Com Shift, redimensionam.')}</span></li>
          </ul>
        </section>
      </div>
    `;
    mountThemePicker(find('[data-theme-picker]', container));
    connectActions(container, system);
  }
};
