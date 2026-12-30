/* Atalhos da barra fixa: GitHub, LinkedIn, idioma e currículo. Um só lugar para o
   computador, o celular e a página do RiseUp (elementos com data-quick-links). */
import { closest, findAll } from '../core/dom.js';
import { esc } from '../core/html.js';
import { icons } from '../data/icons.js';
import { profile } from '../data/profile.js';
import { switchLanguage } from './feedback.js';

const NETWORKS = [
  { icon: 'github', name: 'GitHub', label: 'GitHub (nova aba)', url: profile.github },
  { icon: 'linkedin', name: 'LinkedIn', label: 'LinkedIn (nova aba)', url: profile.linkedin }
];

/* Textos em português: startLanguage() os traduz, e connectResumeLinks() troca o PDF. */
export function mountQuickLinks() {
  for (const root of findAll('[data-quick-links]')) {
    root.innerHTML = `
      ${NETWORKS.map(({ icon, name, label, url }) => `
        <a class="bar-link" href="${esc(url)}" target="_blank" rel="noreferrer" aria-label="${label}" data-i18n-attrs="aria-label" title="${name}">${icons[icon]}</a>
      `).join('')}
      <div class="lang-switch" role="group" aria-label="Idioma" data-i18n-attrs="aria-label">
        <button type="button" data-lang="pt" lang="pt-BR" aria-label="PT, português" title="Português">PT</button>
        <button type="button" data-lang="en" lang="en" aria-label="EN, English" title="English">EN</button>
      </div>
      <a class="bar-cv" href="${esc(profile.resumePdfPath)}" download data-resume-pdf aria-label="Baixar currículo em PDF" title="Baixar currículo em PDF" data-i18n-attrs="aria-label title">
        ${icons.baixar}<span><span class="bar-cv-verb"><span data-i18n>Baixar</span> </span>CV</span>
      </a>
    `;
    root.addEventListener('click', event => {
      const language = closest(event, '[data-lang]')?.dataset.lang;
      if (language) switchLanguage(language);
    });
  }
}
