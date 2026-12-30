import { find } from '../core/dom.js';
import { t, tName } from '../core/i18n.js';
import { mountThemePicker } from '../core/theme-picker.js';
import { monogram } from '../data/icons.js';
import { OS_VERSION } from '../data/profile.js';
import { shortcuts } from '../data/shortcuts.js';
import { connectActions } from './actions.js';

/** @type {import('../types').AppModule} */
export default {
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
        <section>
          <h3 class="heading">${t('Papel de parede')}</h3>
          <label class="switch">
            <input type="checkbox" role="switch" data-live-wallpaper aria-describedby="wallpaperHint"${system.isWallpaperLive() ? ' checked' : ''}>
            <span>${t('Papel de parede interativo')}</span>
          </label>
          <p class="hint" id="wallpaperHint">${t('Os azulejos respondem ao clique e ao cursor. Com movimento reduzido, ficam parados.')}</p>
        </section>
        <section class="desktop-only">
          <h3 class="heading">${t('Janelas')}</h3>
          <p class="text">${t('Posição e tamanho ficam salvos neste navegador. Arraste uma janela até a borda para encaixá-la.')}</p>
          <button type="button" class="btn btn-sm" data-reset-layout>${t('Restaurar layout padrão')}</button>
        </section>
        <section class="desktop-only">
          <h3 class="heading">${t('Atalhos')}</h3>
          <ul class="rows shortcuts">
            ${shortcuts.map(({ keys, action }) => `<li><kbd>${tName(keys)}</kbd><span>${t(action)}</span></li>`).join('')}
          </ul>
        </section>
      </div>
    `;
    mountThemePicker(find('[data-theme-picker]', container));
    const live = /** @type {HTMLInputElement} */ (find('[data-live-wallpaper]', container));
    live.addEventListener('change', () => system.setWallpaperLive(live.checked));
    connectActions(container, system);
  }
};
