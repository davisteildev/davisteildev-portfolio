/* Resumo do estudo de caso, para ler em dez segundos: fica no topo do TestBot
   (apps/projetos.js) e do RiseUp (apps/riseup-content.js). */
/** @import { Brief } from '../types' */
import { esc } from '../core/html.js';
import { t } from '../core/i18n.js';

/** @param {Brief} brief */
export const renderBrief = ({ what, role, stack, result, limit }) => `
  <dl class="brief">
    <div><dt>${t('O que é')}</dt><dd>${esc(t(what))}</dd></div>
    <div><dt>${t('Minha fatia')}</dt><dd>${esc(t(role))}</dd></div>
    <div><dt>Stack</dt><dd>${esc(t(stack))}</dd></div>
    <div><dt>${t('Resultado')}</dt><dd>${esc(t(result))}</dd></div>
    <div><dt>${t('Limite')}</dt><dd>${esc(t(limit))}</dd></div>
  </dl>
`;
