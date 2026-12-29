/* Apresentação da área de trabalho: as provas e os projetos em destaque, abaixo do
   nome (index.html). Tudo vem de js/data; nenhuma janela abre por cima dela. */
/** @import { AppId, Project, Proof } from '../types' */
import { closest, find } from '../core/dom.js';
import { esc } from '../core/html.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { renderCover } from '../apps/project-cover.js';
import { proofs } from '../data/profile.js';
import { projects } from '../data/projects.js';

/** @param {Proof} proof */
function renderProof({ value, label, open, project, href }) {
  const text = `<strong>${esc(t(value))}</strong><span>${esc(t(label))}</span>`;
  if (href) return `<li><a class="home-proof" href="${esc(href)}" target="_blank" rel="noreferrer">${text}</a></li>`;
  return `<li><button type="button" class="home-proof" ${project ? `data-project="${esc(project)}"` : `data-open="${open}"`}>${text}</button></li>`;
}

/* O botão cobre o cartão inteiro (css/desktop.css) e leva o nome do projeto: um clique
   em qualquer ponto abre o caso, e o leitor de tela ainda encontra o diagrama descrito. */
/** @param {Project} project */
const renderHighlight = project => `
  <article class="home-card" data-home-project="${esc(project.id)}">
    ${renderCover(project)}
    <div class="home-card-text">
      <h2 id="home-${esc(project.id)}">${esc(project.shortTitle)}</h2>
      <span class="meta">${t(project.kind === 'equipe' ? 'Em equipe' : 'Individual')}</span>
      <p>${esc(t(project.highlight ?? project.summary))}</p>
    </div>
    <button type="button" class="home-card-open" data-project="${esc(project.id)}" aria-labelledby="home-${esc(project.id)}"></button>
  </article>
`;

/** @param {{ openApp(id: AppId): void, openProject(id: string): void }} system */
export function createHome({ openApp, openProject }) {
  const root = find('#homeMore');
  function render() {
    root.innerHTML = `
      <ul class="home-proofs" aria-label="${t('Provas rápidas')}">${proofs.map(renderProof).join('')}</ul>
      <div class="home-cards">${projects.filter(project => project.highlight).map(renderHighlight).join('')}</div>
    `;
  }
  render();
  onLanguageChange(render);
  root.addEventListener('click', event => {
    const { open, project } = closest(event, '[data-open], [data-project]')?.dataset ?? {};
    if (project) openProject(project);
    else if (open) openApp(/** @type {AppId} */ (open));
  });
}
