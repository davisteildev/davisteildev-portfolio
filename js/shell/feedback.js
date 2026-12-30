/* Avisos rápidos, troca de idioma, cópia do e-mail e confete. */
import { closest, play, reducedMotion } from '../core/dom.js';
import { setLanguage, t } from '../core/i18n.js';
import { icons } from '../data/icons.js';
import { profile } from '../data/profile.js';

/** @type {(className: string, attributes: Record<string, string>) => Element} */
function getLayer(className, attributes) {
  let layer = document.querySelector(`.${className}`);
  if (!layer) {
    layer = document.createElement('div');
    layer.className = className;
    for (const [name, value] of Object.entries(attributes)) layer.setAttribute(name, value);
    document.body.append(layer);
  }
  return layer;
}

/** @param {string} message */
export function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  getLayer('toast-container', { role: 'status' }).append(toast);
  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 260);
  }, 2800);
}

/** Troca o idioma e avisa quando não dá. @param {string} language */
export async function switchLanguage(language) {
  if (!await setLanguage(language)) showToast(t('O inglês não carregou. Tente de novo.'));
}

/* Navegadores internos de aplicativos nem sempre oferecem a API de cópia. */
/** @param {string} text */
function legacyCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.className = 'sr-only';
  const previous = document.activeElement;
  document.body.append(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
  return copied;
}

/* O botão que pediu a cópia: os aplicativos só chamam copyEmail(), sem dizer de
   onde, mas ainda dentro do clique. Pelo terminal e pela busca não há botão. */
const copyButton = () => (window.event ? closest(window.event, '[data-copy-email], [data-quick-copy]') : null);

/** Confirma no próprio botão. O texto continua lá, atrás, e a largura não muda. @param {HTMLElement} button */
function confirmOn(button) {
  button.querySelector('.btn-check')?.remove();
  const check = document.createElement('span');
  check.className = 'btn-check';
  check.setAttribute('aria-hidden', 'true'); // quem ouve a tela recebe o aviso
  check.innerHTML = icons.check;
  button.append(check);
  play(button, [{ scale: 1 }, { scale: 0.94, offset: 0.2 }, { scale: 1.06, offset: 0.55 }, { scale: 1 }], { duration: 480, easing: 'ease-out' });
  setTimeout(() => check.remove(), 1700);
}

export async function copyEmail() {
  const button = copyButton(); // antes de qualquer espera
  let copied = true;
  try {
    await navigator.clipboard.writeText(profile.email);
  } catch {
    copied = legacyCopy(profile.email);
  }
  if (copied && button) confirmOn(button);
  showToast(t(copied ? 'E-mail copiado: {email}' : 'E-mail: {email}', { email: profile.email }));
}

export function celebrate() {
  if (reducedMotion()) return;
  const layer = getLayer('confetti-layer', { 'aria-hidden': 'true' });
  for (let i = 0; i < 42; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.dataset.tone = ['cobalt', 'ipe', 'terra', 'mata', 'ceu'][i % 5];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 180}px`);
    piece.style.animationDuration = `${1.4 + Math.random() * 1.4}s`;
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    layer.append(piece);
    setTimeout(() => piece.remove(), 3200);
  }
}
