import { findAll } from '../core/dom.js';
import { getLocale } from '../core/i18n.js';

/** @type {(moment: Date, options: Intl.DateTimeFormatOptions) => string} */
const format = (moment, options) => new Intl.DateTimeFormat(getLocale(), { ...options, timeZone: 'America/Sao_Paulo' }).format(moment);

/* Relógio de Brasília. */
export function startClock() {
  const update = () => {
    const now = new Date();
    const time = format(now, { hour: '2-digit', minute: '2-digit' });
    const date = format(now, { day: '2-digit', month: '2-digit', year: 'numeric' });
    findAll('[data-clock-time]').forEach(el => { el.textContent = time; });
    findAll('[data-clock-date]').forEach(el => { el.textContent = date; });
  };
  update();
  setInterval(update, 20000);
}
