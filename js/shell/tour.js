/* Tour guiado. O cartão não bloqueia a página: dá para rolar, clicar e seguir
   de onde parou. Só avança quando a pessoa pede. */
/** @import { AppId } from '../types' */
import { closest, find, findAll, play } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { tourSteps } from '../data/tour.js';

/**
 * - visit(app, first): mostra o aplicativo da parada, sem levar o foco
 * - onClose(): o cartão saiu da tela
 * - returnFocus(): devolve o foco à janela que ficou aberta
 * @param {{ visit(app: AppId, first: boolean): void, onClose(): void, returnFocus(): void }} options
 */
export function createTour({ visit, onClose, returnFocus }) {
  const card = find('#tour');
  const back = find('[data-tour="back"]', card);
  const next = find('[data-tour="next"]', card);
  const resume = find('[data-tour-resume]', card);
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
    const { title, text, resume: showResume } = tourSteps[step];
    const isLast = step === tourSteps.length - 1;
    find('#tourCount', card).textContent = t('{n} de {total}', { n: step + 1, total: tourSteps.length });
    find('#tourTitle', card).textContent = t(title);
    find('#tourText', card).textContent = t(text);
    findAll('.tour-track i', card).forEach((mark, index) => mark.classList.toggle('is-done', index <= step));
    back.hidden = step === 0;
    resume.hidden = !showResume;
    next.textContent = t(isLast ? 'Concluir' : 'Próxima');
  }

  /** @type {(index: number, first?: boolean) => void} */
  function go(index, first = false) {
    const side = index < step ? -1 : 1;
    step = index;
    visit(tourSteps[step].app, first);
    render();
    slide(side);
    next.focus({ preventScroll: true });
  }

  function start() {
    card.hidden = false;
    document.documentElement.classList.add('is-touring');
    go(0, true);
  }

  /** Encerra e diz se havia um tour em andamento. @param {{ moveFocus?: boolean }} [options] */
  function close({ moveFocus = true } = {}) {
    if (card.hidden) return false;
    card.hidden = true;
    document.documentElement.classList.remove('is-touring');
    onClose();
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
  });
  card.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' && step < tourSteps.length - 1) forward();
    else if (event.key === 'ArrowLeft') backward();
  });
  onLanguageChange(() => { if (!card.hidden) render(); });

  return { start, close, isOpen: () => !card.hidden };
}
