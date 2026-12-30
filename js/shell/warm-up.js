/* O conteúdo de um aplicativo só é baixado quando alguém o abre. Aqui o pedido sai um
   pouco antes, na intenção: mouse por cima, foco do teclado ou início do toque. */
/** @import { App } from '../types' */
import { closest } from '../core/dom.js';
import { loadEnglish } from '../core/i18n.js';
import { findProject } from '../data/projects.js';

const TARGETS = '[data-app-id], [data-task-id], [data-open-app], [data-quick-open], [data-open], [data-project], [data-mode="leitura"], [data-lang="en"]';

/** @param {App[]} apps */
export function connectWarmUp(apps) {
  /** @param {Event} event */
  function warm(event) {
    const data = closest(event, TARGETS)?.dataset;
    if (!data) return;
    const id = data.appId ?? data.taskId ?? data.openApp ?? data.quickOpen ?? data.open
      ?? (data.project ? findProject(data.project)?.app ?? 'projetos' : data.mode && 'recrutador');
    // Se falhar, quem avisa é a janela, quando for aberta.
    if (data.lang) loadEnglish().catch(() => {});
    else apps.find(app => app.id === id)?.load().catch(() => {});
  }
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('focusin', warm);
}
