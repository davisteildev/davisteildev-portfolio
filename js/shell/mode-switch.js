/* Interativo ou Leitura: a leitura é o Modo Recrutador, tudo em uma página. */
/** @import { AppId } from '../types' */
import { find, findAll } from '../core/dom.js';

const READING = 'recrutador';

/**
 * @param {{
 *   windowManager: ReturnType<typeof import('../core/window-manager.js').createWindowManager>,
 *   openApp(id: AppId): void,
 *   closeApp(id: AppId): void
 * }} options
 */
export function createModeSwitch({ windowManager, openApp, closeApp }) {
  const root = find('.mode-switch');
  const isReading = () => windowManager.getState().focusedId === READING;

  find('[data-mode="leitura"]', root).addEventListener('click', () => { if (!isReading()) openApp(READING); });
  find('[data-mode="interativo"]', root).addEventListener('click', () => { if (isReading()) closeApp(READING); });

  windowManager.subscribe(() => {
    findAll('[data-mode]', root).forEach(button => {
      button.setAttribute('aria-pressed', String((button.dataset.mode === 'leitura') === isReading()));
    });
  });
}
