/* As três provas, na abertura (js/shell/home.js) e no Modo Recrutador. */
/** @import { Proof } from '../types' */
import { esc } from '../core/html.js';
import { t } from '../core/i18n.js';
import { proofs } from '../data/profile.js';

/** @param {Proof} proof */
function renderProof({ value, label, open, project, href }) {
  const text = `<strong>${esc(t(value))}</strong><span>${esc(t(label))}</span>`;
  if (href) return `<li><a class="home-proof" href="${esc(href)}" target="_blank" rel="noreferrer">${text}</a></li>`;
  return `<li><button type="button" class="home-proof" ${project ? `data-project="${esc(project)}"` : `data-open="${open}"`}>${text}</button></li>`;
}

export const renderProofs = () => `<ul class="home-proofs" aria-label="${t('Provas rápidas')}">${proofs.map(renderProof).join('')}</ul>`;
