/* O currículo no idioma em uso: página e PDF. */
import { profile } from '../data/profile.js';
import { findAll } from './dom.js';
import { getLanguage, onLanguageChange } from './i18n.js';

export const resume = () => (getLanguage() === 'en'
  ? { page: profile.resumePathEn, pdf: profile.resumePdfPathEn }
  : { page: profile.resumePath, pdf: profile.resumePdfPath });

/** Links fixos do HTML (data-resume-pdf) acompanham o idioma. Chame depois de startLanguage(). */
export function connectResumeLinks() {
  const update = () => findAll('[data-resume-pdf]').forEach(link => link.setAttribute('href', resume().pdf));
  update();
  onLanguageChange(update);
}
