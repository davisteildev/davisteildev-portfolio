/* Laboratório: protótipos, iniciativas e ideias, com o que cada um ensinou.
   Tudo vem de data/lab.js. */
/** @import { LabItem } from '../types' */
import { esc, externalLink } from '../core/html.js';
import { t, tName } from '../core/i18n.js';
import { domains } from '../data/domains.js';
import { icons } from '../data/icons.js';
import { lab } from '../data/lab.js';
import { profile } from '../data/profile.js';
import { connectActions } from './actions.js';

const KIND = { prototipo: 'Protótipo', iniciativa: 'Iniciativa', ideia: 'Ideia' };
const STATUS = { concluido: 'Concluído', pausado: 'Pausado', substituido: 'Substituído', ideia: 'A desenvolver' };

/** @type {(label: string, text: string | undefined) => string} */
const row = (label, text) => (text ? `<div><dt>${t(label)}</dt><dd>${esc(t(text))}</dd></div>` : '');

/** @param {LabItem} item */
function renderItem(item) {
  const areas = domains.filter(domain => item.domains.includes(domain.id));
  const links = [
    item.links?.demo && externalLink(item.links.demo, t('Ver demo'), 'text-link'),
    item.links?.repo && externalLink(item.links.repo, t('Código'), 'text-link'),
    item.commit && externalLink(`${profile.github}/davisteildev-portfolio/tree/${item.commit}`, t('Ver o código dessa versão'), 'text-link')
  ].filter(Boolean).join('');
  return `
    <article class="lab-item" data-lab="${esc(item.id)}">
      <header>
        <span class="app-icon" data-tone="${areas[0].tone}" aria-hidden="true">${icons[areas[0].icon]}</span>
        <div>
          <h3>${esc(t(item.title))}</h3>
          <p class="meta">${t(KIND[item.kind])} · ${t(STATUS[item.status])} · ${esc(tName(item.period))}</p>
        </div>
        <p class="meta lab-area">${areas.map(area => esc(t(area.title))).join(' · ')}</p>
      </header>
      <dl>
        ${row('Objetivo', item.goal)}
        ${row('O que foi construído', item.built)}
        <div><dt>${t('Habilidades aplicadas')}</dt><dd><ul class="tags">${item.skills.map(skill => `<li class="tag">${esc(tName(skill))}</li>`).join('')}</ul></dd></div>
        ${row('Resultado', item.result)}
        ${row('Por que parou', item.stoppedBecause)}
        ${row('Como se aplica', item.application)}
      </dl>
      ${links ? `<div class="actions">${links}</div>` : ''}
    </article>
  `;
}

/** @type {import('../types').App} */
export default {
  id: 'laboratorio',
  hash: 'laboratorio',
  icon: 'laboratorio',
  tone: 'terra',
  title: 'Laboratório — Protótipos e impacto',
  shortTitle: 'Laboratório',
  description: 'Protótipos, iniciativas e ideias',
  keywords: 'lab prototipos ideias impacto social educacao access monitoria inclusao pausados',
  desktopIcon: 'Laboratório',
  width: 760,
  height: 580,
  render(container, system) {
    container.innerHTML = `
      <div class="stack">
        <div>
          <h3 class="lead">${t('Nem tudo vira produto. Tudo ensina algo.')}</h3>
          <p class="text">${t('Protótipos e iniciativas, com o que foi feito e onde isso serve hoje.')}</p>
        </div>
        ${lab.map(renderItem).join('')}
        <p class="lab-more">
          <span>${t('Os erros e as correções deste site ficam na Lixeira.')}</span>
          <button type="button" class="btn btn-sm" data-open="lixeira">${t('Abrir a Lixeira')}</button>
        </p>
      </div>
    `;
    connectActions(container, system);
  }
};
