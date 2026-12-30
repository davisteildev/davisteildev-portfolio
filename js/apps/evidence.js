/* A prova de uma tecnologia: os projetos que a usam ou, sem nenhum, a nota de onde ela
   foi estudada. Os botões são ligados por connectActions(). */
import { esc } from '../core/html.js';
import { t } from '../core/i18n.js';
import { projectsWith } from '../data/projects.js';

/** @param {{ name: string, note?: string }} skill */
export function renderEvidence({ name, note }) {
  const used = projectsWith(name);
  return used.length
    ? used.map(({ id, shortTitle }) => `<button type="button" class="proof" data-project="${esc(id)}">${esc(shortTitle)}</button>`).join('')
    : `<span class="proof-note">${note ? esc(t(note)) : ''}</span>`;
}
