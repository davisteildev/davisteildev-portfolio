import { themes } from '../data/themes.js';
import { closest } from './dom.js';
import { t } from './i18n.js';
import { getTheme, setTheme } from './preferences.js';

/**
 * Botões de tema, usados no painel do relógio e em "Temas e sistema".
 * A amostra usa as cores do próprio tema (data-theme em css/tokens.css).
 * @param {HTMLElement} container
 * @param {(label: string) => void} [onPick]
 */
export function mountThemePicker(container, onPick) {
  const render = () => {
    container.innerHTML = themes.map(({ id, label }) => `
    <button type="button" class="theme-swatch" data-theme-btn="${id}" aria-pressed="${id === getTheme()}">
      <i class="theme-preview" data-theme="${id}" aria-hidden="true"></i><span>${t(label)}</span>
    </button>
  `).join('');
  };
  render();
  container.addEventListener('click', event => {
    const button = closest(event, '[data-theme-btn]');
    if (!button?.dataset.themeBtn) return;
    const { themeBtn } = button.dataset;
    const { left, top, width, height } = button.getBoundingClientRect();
    // Pelo teclado, o clique não tem posição: vale o centro do botão.
    const byPointer = event.detail > 0;
    setTheme(themeBtn, { x: byPointer ? event.clientX : left + width / 2, y: byPointer ? event.clientY : top + height / 2 });
    onPick?.(t(themes.find(theme => theme.id === themeBtn)?.label ?? ''));
  });
  return render; // para quem continua na tela depois de trocar o idioma
}
