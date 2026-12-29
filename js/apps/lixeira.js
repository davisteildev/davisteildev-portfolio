import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { experiments } from '../data/experiments.js';

const REPO = 'https://github.com/davisteildev/davisteildev-portfolio';

/** @type {import('../types').App} */
export default {
  id: 'lixeira',
  hash: 'lixeira',
  icon: 'lixeira',
  tone: 'grafite',
  title: 'Lixeira — Experimentos e aprendizados',
  shortTitle: 'Lixeira',
  description: 'Experimentos e aprendizados',
  keywords: 'erros bugs historico versoes antigas',
  desktopIcon: 'Lixeira',
  width: 640,
  height: 520,
  flush: true,
  render(container) {
    container.innerHTML = `
      <div class="toolbar">
        <span class="path">${t('Lixeira')}</span>
        <span>${t('{n} itens', { n: experiments.length })}</span>
      </div>
      <div class="window-body">
        <div class="stack">
          ${experiments.map(item => `
            <article class="trash-item">
              <header><h3>${esc(item.name)}</h3><span class="meta">${esc(tName(item.period))}</span></header>
              <dl>
                <div><dt>${t('Tentativa')}</dt><dd>${esc(t(item.tried))}</dd></div>
                <div><dt>${t('O que aconteceu')}</dt><dd>${esc(t(item.happened))}</dd></div>
                <div><dt>${t('Aprendizado')}</dt><dd>${esc(t(item.learned))}</dd></div>
              </dl>
              ${item.commit ? externalLink(`${REPO}/tree/${item.commit}`, t('Ver o código dessa versão'), 'text-link') : ''}
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }
};
