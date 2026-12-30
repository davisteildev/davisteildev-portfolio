/* Ícones em uma única grade de 24 px e um único traço. */
/** @param {string} paths */
const line = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

/** @param {string} paths */
const brand = paths => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${paths}</svg>`;

/** @type {Record<string, string>} */
export const icons = {
  readme: line('<path d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'),
  mapa: line('<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M7.2 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7.8"/>'),
  tour: line('<path d="M6 21V4"/><path d="M6 5h11l-2.5 4L17 13H6"/>'),
  projetos: line('<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 11h18"/>'),
  riseup: line('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12v9"/><path d="M20 7.5L12 12 4 7.5"/>'),
  testbot: line('<path d="M9 3h6M10 3v3M14 3v3"/><rect x="6" y="6" width="12" height="14" rx="5"/><path d="M6 11H3M6 16H3.5M18 11h3M18 16h2.5"/><path d="M9.5 13l2 2 3.5-4"/>'),
  weather: line('<path d="M7 18a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 9.6 4.2 4.2 0 0 1 17 18z"/>'),
  retrosound: line('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 6a6 6 0 0 1 6 6"/>'),
  sobre: line('<circle cx="12" cy="8" r="4"/><path d="M4 20c1.4-4 4.7-6 8-6s6.6 2 8 6"/>'),
  competencias: line('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/>'),
  curriculo: line('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="9" cy="9" r="1.8"/><path d="M14 8h3M14 11h3M7 15h10M7 18h6"/>'),
  terminal: line('<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M7 9l3 3-3 3"/><path d="M13 15h4"/>'),
  contato: line('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7.5L12 13l8.5-5.5"/>'),
  lixeira: line('<path d="M4 6h16"/><path d="M9 6V4h6v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 10.5v5.5M14 10.5v5.5"/>'),
  laboratorio: line('<path d="M9.5 3h5"/><path d="M10.5 3v6L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L13.5 9V3"/><path d="M7.5 15h9"/>'),
  servidor: line('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>'),
  navegador: line('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M10 12.5L7.5 15l2.5 2.5M14 12.5l2.5 2.5-2.5 2.5"/>'),
  escudo: line('<path d="M12 3l8 3v5.5c0 4.5-3.200 8-8 9.5-4.800-1.5-8-5-8-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  pessoas: line('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.600 3.400-5.5 6.5-5.5s5.7 1.900 6.5 5.5"/><path d="M16 4.800a3.5 3.5 0 0 1 0 6.400M18.5 15c1.600.9 2.600 2.600 3 5"/>'),
  lista: line('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>'),
  sistema: line('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  busca: line('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  copiar: line('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  link: line('<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
  baixar: line('<path d="M12 4v11"/><path d="M7 10.5l5 5 5-5"/><path d="M5 20h14"/>'),
  // Marcas de terceiros, desenhadas aqui para não depender de outro site
  github: brand('<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>'),
  linkedin: brand('<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.128 2.062 2.062 0 0 1 0 4.128zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"/>'),
  idioma: line('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/>'),
  tema: line('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>'),
  curso: line('<path d="M12 5L2.5 9.5 12 14l9.5-4.5z"/><path d="M6.5 11.5V16c1.5 1.6 3.4 2.4 5.5 2.4s4-.8 5.5-2.4v-4.5"/>'),
  voltar: line('<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>'),
  min: line('<path d="M6 12h12"/>'),
  max: line('<rect x="6" y="6" width="12" height="12" rx="1.5"/>'),
  restore: line('<path d="M9 9V7a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-2"/><rect x="6" y="9" width="9" height="9" rx="1"/>'),
  close: line('<path d="M7 7l10 10M17 7L7 17"/>'),
  check: line('<path d="M5 12.5l4.5 4.5L19 7.5"/>')
};

/**
 * Ícone de aplicativo: o desenho sobre o ladrilho da sua cor (css/desktop.css).
 * @param {{ icon: string, tone: import('../types').Tone }} item
 */
export const appIcon = ({ icon, tone }) => `<span class="app-icon" data-tone="${tone}" aria-hidden="true">${icons[icon]}</span>`;

/* Marca DS: um D, um S e um ponto, só com retas e quartos de círculo.
   É a mesma forma do papel de parede (js/shell/wallpaper.js) e do favicon. */
export const DS_PATHS = {
  d: 'M30 30H110A120 120 0 0 1 110 270H30Z',
  s: 'M500 30H380A60 60 0 0 0 380 150H440A60 60 0 0 1 440 270H320'
};

export const monogram = `<svg class="ds-mark" viewBox="0 0 640 300" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="60"><path d="${DS_PATHS.d}"/><path d="${DS_PATHS.s}"/></g><circle class="ds-dot" cx="590" cy="268" r="32"/></svg>`;
