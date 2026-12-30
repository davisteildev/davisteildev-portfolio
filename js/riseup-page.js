/* Página independente do estudo de caso (riseup.html). */
import { connectRiseUpContent, renderRiseUpContent } from './apps/riseup-content.js';
import { onLanguageChange, startLanguage } from './core/i18n.js';
import { applyTheme, getTheme } from './core/preferences.js';
import { connectResumeLinks } from './core/resume.js';
import { startClock } from './shell/clock.js';
import { copyEmail } from './shell/feedback.js';
import { createLightbox } from './shell/lightbox.js';
import { mountQuickLinks } from './shell/quick-links.js';
import { paintWallpaper } from './shell/wallpaper.js';
import { find } from './core/dom.js';

applyTheme(getTheme());
paintWallpaper(find('.wallpaper'));
mountQuickLinks();
await startLanguage();
connectResumeLinks();
startClock();

const lightbox = createLightbox();
function showCase() {
  // Um corpo novo a cada idioma: o anterior leva junto os seus ouvintes.
  const host = document.createElement('div');
  host.innerHTML = renderRiseUpContent({ standalone: true });
  connectRiseUpContent(host, { copyEmail, openLightbox: lightbox.open });
  find('#riseupStandalone').replaceChildren(host);
}
showCase();
onLanguageChange(showCase);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') lightbox.close();
});

document.documentElement.dataset.ready = 'true';
