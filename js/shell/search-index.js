/* Tudo o que a busca encontra, montado a partir dos dados do site.
   Aparece no idioma atual, mas os termos valem nos dois. */
/** @import { App, AppId, SearchEntry } from '../types' */
import { getLanguage, inBothLanguages, t, tName } from '../core/i18n.js';
import { setTheme } from '../core/preferences.js';
import { resume } from '../core/resume.js';
import { lab } from '../data/lab.js';
import { courses, experiences, profile, skills } from '../data/profile.js';
import { projects, projectsWith } from '../data/projects.js';
import { themes } from '../data/themes.js';
import { copyEmail, showToast, switchLanguage } from './feedback.js';

/** @param {string[]} texts */
const both = (...texts) => texts.map(inBothLanguages).join(' ');

/**
 * @param {{ apps: App[], openApp(id: AppId, param?: string): void, openProject(id: string): void, startTour(): void }} options
 * @returns {SearchEntry[]}
 */
export function buildSearchIndex({ apps, openApp, openProject, startTour }) {
  const visit = /** @param {string} url */ url => { window.open(url, '_blank', 'noreferrer'); };

  return [
    ...projects.map(project => /** @type {SearchEntry} */ ({
      group: 'Projetos',
      label: tName(project.title),
      detail: t(project.summary),
      keywords: `${both(...project.tags, project.status)} projeto project ${project.kind}`,
      alt: both(project.title, project.summary),
      icon: project.id,
      tone: 'ipe',
      run: () => openProject(project.id)
    })),
    ...lab.map(item => /** @type {SearchEntry} */ ({
      group: 'Laboratório',
      label: t(item.title),
      detail: t(item.goal),
      keywords: `${both(...item.skills)} prototipo prototype`,
      alt: both(item.title, item.goal),
      icon: 'laboratorio',
      tone: 'terra',
      run: () => openApp('laboratorio')
    })),
    ...apps.map(app => ({
      group: 'Aplicativos',
      label: t(app.shortTitle),
      detail: t(app.description),
      keywords: both(app.keywords ?? ''),
      alt: both(app.shortTitle, app.description),
      icon: app.icon,
      tone: app.tone,
      run: () => openApp(app.id)
    })),
    ...skills.flatMap(({ group, items }) => items.map(({ name, note }) => /** @type {SearchEntry} */ ({
      group: 'Competências',
      label: tName(name),
      detail: projectsWith(name).map(project => project.shortTitle).join(' · ') || (note ? t(note) : ''),
      keywords: both(group),
      alt: both(name),
      icon: 'competencias',
      tone: 'mata',
      run: () => openApp('competencias')
    }))),
    ...[...experiences.map(({ title, period, desc }) => ({ label: t(title), detail: tName(period), keywords: both(desc), alt: both(title) })),
      ...courses.map(({ name, org, status }) => ({ label: tName(name), detail: `${tName(org)} · ${t(status)}`, keywords: 'curso certificado course certificate', alt: both(name) }))
    ].map(item => /** @type {SearchEntry} */ ({ ...item, group: 'Formação e experiência', icon: 'curso', tone: 'ceu', run: () => openApp('sobre') })),
    ...[
      { label: 'Fazer o tour rápido', detail: t('Quatro paradas, cerca de 30 segundos'), keywords: 'tour guia guide show around', icon: 'tour', run: startTour },
      { label: 'Copiar e-mail', detail: profile.email, keywords: 'email mail', icon: 'copiar', run: copyEmail },
      { label: 'Abrir currículo', detail: t('PDF de uma página'), keywords: 'cv curriculum resume baixar download', icon: 'curriculo', run: () => visit(resume().pdf) },
      { label: 'Abrir LinkedIn', detail: t('Perfil em nova aba'), icon: 'linkedin', run: () => visit(profile.linkedin) },
      { label: 'Código do DaviOS', detail: t('Repositório deste site, em nova aba'), keywords: 'github repositorio source code portfolio', icon: 'github', run: () => visit(profile.sourceUrl) },
      { label: 'Abrir GitHub', detail: t('Repositórios em nova aba'), keywords: 'codigo code', icon: 'github', run: () => visit(profile.github) },
      getLanguage() === 'en'
        ? { label: 'Ver em português', detail: 'Português', keywords: 'idioma lingua language portuguese', icon: 'idioma', run: () => switchLanguage('pt') }
        : { label: 'Ver em inglês', detail: 'English', keywords: 'idioma lingua language ingles english', icon: 'idioma', run: () => switchLanguage('en') }
    ].map(item => /** @type {SearchEntry} */ ({ ...item, label: t(item.label), alt: both(item.label), group: 'Ações', tone: 'grafite' })),
    ...themes.map(({ id, label }) => /** @type {SearchEntry} */ ({
      group: 'Temas',
      label: t('Tema {label}', { label: t(label) }),
      detail: t('Troca as cores do sistema'),
      keywords: `tema theme aparencia cor color ${id === 'claro' ? 'light' : 'escuro dark'}`,
      alt: both(label),
      icon: 'tema',
      tone: 'grafite',
      run() {
        setTheme(id);
        showToast(t('Tema alterado: {label}', { label: t(label) }));
      }
    }))
  ];
}
