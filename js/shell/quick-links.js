/* Atalhos da barra fixa: GitHub, LinkedIn e currículo. Um só lugar para o
   computador, o celular e a página do RiseUp (elementos com data-quick-links). */
import { findAll } from '../core/dom.js';
import { esc } from '../core/html.js';
import { icons } from '../data/icons.js';
import { profile } from '../data/profile.js';

const NETWORKS = [
  { icon: 'github', label: 'GitHub', url: profile.github },
  { icon: 'linkedin', label: 'LinkedIn', url: profile.linkedin }
];

export function mountQuickLinks() {
  for (const root of findAll('[data-quick-links]')) {
    root.innerHTML = `
      ${NETWORKS.map(({ icon, label, url }) => `
        <a class="bar-link" href="${esc(url)}" target="_blank" rel="noreferrer" aria-label="${label} (nova aba)" title="${label}">${icons[icon]}</a>
      `).join('')}
      <a class="bar-cv" href="${esc(profile.resumePdfPath)}" download aria-label="Baixar currículo em PDF" title="Baixar currículo em PDF">
        ${icons.baixar}<span><span class="bar-cv-verb">Baixar </span>CV</span>
      </a>
    `;
  }
}
