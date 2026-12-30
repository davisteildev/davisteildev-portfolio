/* Português e inglês. O texto em português é a própria chave da tradução, em
   data/en.js: quem lê o código lê o que aparece na tela, e uma chave sem
   tradução mostra o português em vez de quebrar. tests/idioma.test.cjs acusa
   a falta. O dicionário só é baixado por quem pede inglês ou usa a busca. */
/** @import { Language } from '../types' */
import { findAll } from './dom.js';
import { write } from './preferences.js';

const LANGUAGE_KEY = 'davios-lang'; // também lida por theme-boot.js
/** @type {Record<string, string>} */
let translations = {};
/** @type {Promise<void> | undefined} */
let loading;

/** Baixa o dicionário, uma vez só. Depois de uma falha, tenta de novo. */
export const loadEnglish = () => loading ??= import('../data/en.js').then(({ en }) => { translations = en; }).catch(error => {
  loading = undefined;
  throw error;
});

/** @type {Language} */
let language = 'pt';
/** O último idioma pedido, enquanto o dicionário não chega. @type {Language} */
let wanted = 'pt';
/** @type {Set<(language: Language) => void>} */
const listeners = new Set();

/** Textos pedidos em inglês e ainda sem tradução. @type {Set<string>} */
export const missingTranslations = new Set();

export const getLanguage = () => language;

/** Para datas e horas: dia antes do mês nos dois idiomas. */
export const getLocale = () => (language === 'en' ? 'en-GB' : 'pt-BR');

/**
 * Traduz um texto do site. Lacunas como {n} recebem os valores.
 * @param {string} text
 * @param {Record<string, string | number>} [values]
 */
export function t(text, values = {}) {
  if (text && language === 'en' && !Object.hasOwn(translations, text)) missingTranslations.add(text);
  return tName(text).replace(/\{(\w+)\}/g, (gap, name) => String(values[name] ?? gap));
}

/** Nomes próprios, tecnologias e datas: só alguns têm tradução. @param {string} text */
export const tName = text => (language === 'en' ? translations[text] ?? text : text);

/** O texto nos dois idiomas, para a busca. @param {string} text */
export const inBothLanguages = text => `${text} ${translations[text] ?? ''}`;

/* ---- Textos fixos do HTML ----
   data-i18n traduz o conteúdo; data-i18n-attrs="aria-label title", os atributos. */

/** @type {WeakMap<Element, Map<string, string>>} */
const originals = new WeakMap();

/** @type {(el: Element, name: string, current: string) => string} */
function original(el, name, current) {
  const saved = originals.get(el) ?? new Map();
  originals.set(el, saved);
  if (!saved.has(name)) saved.set(name, current.replace(/\s+/g, ' ').trim());
  return saved.get(name) ?? '';
}

function translatePage() {
  for (const el of findAll('[data-i18n]')) {
    // Com marcação dentro (um <strong>), a chave é o HTML do próprio site.
    if (el.childElementCount) el.innerHTML = t(original(el, '', el.innerHTML));
    else el.textContent = t(original(el, '', el.textContent ?? ''));
  }
  for (const el of findAll('[data-i18n-attrs]')) {
    for (const name of (el.dataset.i18nAttrs ?? '').split(' ')) el.setAttribute(name, t(original(el, name, el.getAttribute(name) ?? '')));
  }
  findAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
}

/* ---- Troca ---- */

/** @param {Language} next */
function apply(next) {
  language = next;
  wanted = next;
  document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  translatePage();
}

/** Idioma da visita, já escolhido por theme-boot.js. Chame com o HTML fixo pronto.
    Sem o dicionário, a visita segue em português. */
export async function startLanguage() {
  const next = document.documentElement.lang === 'en' && await loadEnglish().then(() => true, () => false);
  apply(next ? 'en' : 'pt');
}

/**
 * Troca o idioma. Se outro for pedido antes de o dicionário chegar, vale o último.
 * Devolve false quando o dicionário não chegou, e nada muda.
 * @param {string} next
 */
export async function setLanguage(next) {
  const target = next === 'en' ? 'en' : 'pt';
  wanted = target;
  if (target === 'en' && language !== 'en') {
    const buttons = findAll('[data-lang="en"]');
    buttons.forEach(button => button.setAttribute('aria-busy', 'true'));
    try {
      await loadEnglish();
    } catch {
      if (wanted === target) wanted = language;
      return false;
    } finally {
      buttons.forEach(button => button.removeAttribute('aria-busy'));
    }
  }
  if (wanted !== target || language === target) return true;
  apply(target);
  write(LANGUAGE_KEY, language);
  listeners.forEach(listener => listener(language));
  return true;
}

/** Avisa quem monta textos por conta própria. @param {(language: Language) => void} listener */
export const onLanguageChange = listener => { listeners.add(listener); };
