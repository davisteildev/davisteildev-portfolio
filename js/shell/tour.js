/* Tour guiado. O cartão não bloqueia a página: dá para rolar, clicar e seguir
   de onde parou. Só avança quando a pessoa pede. Ele tem o próprio lugar: a área das
   janelas encolhe para não ficar embaixo dele (css/map.css, com a altura em --tour-h). */
/** @import { AppId, TourStep } from '../types' */
import { closest, find, findAll, play } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { tourSteps } from '../data/tour.js';

/**
 * - visit(step, first): mostra a janela da parada, sem levar o foco
 * - leaveTo(app): a pessoa trocou o tour por este aplicativo
 * - onResize(): o cartão mudou de tamanho ou saiu da tela
 * - returnFocus(): devolve o foco à janela que ficou aberta
 * @param {{ visit(step: TourStep, first: boolean): void, leaveTo(app: AppId): void, onResize(): void, returnFocus(): void }} options
 */
export function createTour({ visit, leaveTo, onResize, returnFocus }) {
  const card = find('#tour');
  const back = find('[data-tour="back"]', card);
  const next = find('[data-tour="next"]', card);
  const onlyLast = findAll('[data-tour-resume], [data-tour="map"]', card);
  find('.tour-track', card).innerHTML = tourSteps.map(() => '<i></i>').join('');
  let step = 0;

  // O convite do botão "Tour rápido" dura até o primeiro gesto de quem visita.
  const page = document.documentElement;
  const invited = new AbortController();
  page.classList.add('is-inviting');
  for (const type of ['pointerdown', 'keydown']) {
    addEventListener(type, () => {
      page.classList.remove('is-inviting');
      invited.abort();
    }, { capture: true, signal: invited.signal });
  }

  /** O texto entra pelo lado para onde o tour anda. @param {number} side */
  function slide(side) {
    [find('#tourTitle', card), find('#tourText', card)].forEach((el, index) => {
      play(el, [{ opacity: 0, transform: `translateX(${side * 28}px)` }, { opacity: 1, transform: 'none' }], {
        duration: 380, delay: index * 60, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards'
      });
    });
    const mark = findAll('.tour-track i', card)[step];
    play(mark, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }

  function render() {
    const { title, text, last = false } = tourSteps[step];
    find('#tourCount', card).textContent = t('{n} de {total}', { n: step + 1, total: tourSteps.length });
    find('#tourTitle', card).textContent = t(title);
    find('#tourText', card).textContent = t(text);
    findAll('.tour-track i', card).forEach((mark, index) => mark.classList.toggle('is-done', index <= step));
    back.hidden = step === 0;
    onlyLast.forEach(el => { el.hidden = !last; });
    next.textContent = t(last ? 'Concluir' : 'Próxima');
    page.style.setProperty('--tour-h', `${card.offsetHeight}px`);
  }

  /** @type {(index: number, first?: boolean) => void} */
  function go(index, first = false) {
    const side = index < step ? -1 : 1;
    step = index;
    render(); // antes da visita: a janela já abre no espaço que sobra
    visit(tourSteps[step], first);
    slide(side);
    next.focus({ preventScroll: true });
  }

  function start() {
    card.hidden = false;
    page.classList.add('is-touring');
    go(0, true);
  }

  /** Encerra e diz se havia um tour em andamento. @param {{ moveFocus?: boolean }} [options] */
  function close({ moveFocus = true } = {}) {
    if (card.hidden) return false;
    card.hidden = true;
    page.classList.remove('is-touring');
    onResize();
    if (moveFocus) returnFocus();
    return true;
  }

  const forward = () => { if (step < tourSteps.length - 1) go(step + 1); else close(); };
  const backward = () => { if (step > 0) go(step - 1); };

  card.addEventListener('click', event => {
    const action = closest(event, '[data-tour]')?.dataset.tour;
    if (action === 'next') forward();
    else if (action === 'back') backward();
    else if (action === 'close') close();
    else if (action) leaveTo(action === 'map' ? 'mapa' : 'recrutador');
  });
  card.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' && step < tourSteps.length - 1) forward();
    else if (event.key === 'ArrowLeft') backward();
  });
  // Outro idioma, outra largura de tela ou a fonte que chegou: outra altura.
  new ResizeObserver(() => {
    if (card.hidden) return;
    page.style.setProperty('--tour-h', `${card.offsetHeight}px`);
    onResize();
  }).observe(card);
  onLanguageChange(() => { if (!card.hidden) render(); });

  return { start, close, isOpen: () => !card.hidden };
}
