/* Endereços como #projetos ou #projetos/weather. Cada tela aberta vira uma
   entrada no histórico, para o botão Voltar funcionar, principalmente no celular. */
/** @import { App, AppId, Route } from '../types' */

/**
 * @param {App[]} apps
 * @param {(route: Route | null) => void} onNavigate
 */
export function createRouter(apps, onNavigate) {
  const cleanUrl = () => location.pathname + location.search;

  /** @returns {Route | null} */
  function current() {
    const [hash, param = ''] = location.hash.slice(1).toLowerCase().split('/');
    const app = apps.find(item => item.hash === hash || item.alias === hash);
    return app ? { app, param } : null;
  }

  /* O que cada entrada do histórico guarda:
     - depth: quantas telas seguidas deste aplicativo há até aqui
     - landed: a primeira delas é o endereço de chegada, sem nada nosso antes
     - fromMain: a entrada anterior é a tela principal do mesmo aplicativo */
  const depthOf = /** @param {AppId} id */ id => {
    if (history.state) return history.state.app === id ? Number(history.state.depth) || 1 : 0;
    return current()?.app.id === id ? 1 : 0;
  };
  const isLanded = () => (history.state ? Boolean(history.state.landed) : current() !== null);

  const cleanCurrent = () => history.replaceState(null, '', cleanUrl());

  /** Fechando um aplicativo aberto pelo endereço de chegada, que perde o #. */
  let leavingLanded = false;

  addEventListener('popstate', () => {
    if (leavingLanded) cleanCurrent();
    leavingLanded = false;
    onNavigate(current());
  });

  return {
    current,
    /**
     * replace troca a entrada atual em vez de criar outra: Voltar pula as duas.
     * @param {Route} route
     * @param {{ replace?: boolean }} [options]
     */
    record({ app, param }, { replace = false } = {}) {
      const target = `#${app.hash}${param ? `/${param}` : ''}`;
      const before = current();
      if (before?.app === app && before.param === param) return; // também pelo outro endereço dele (alias)
      if (replace) {
        history.replaceState({ app: app.id, depth: 1, landed: isLanded() }, '', target);
        return;
      }
      const depth = depthOf(app.id);
      history.pushState({
        app: app.id,
        depth: depth + 1,
        landed: depth > 0 && isLanded(),
        fromMain: before?.app === app && !before.param
      }, '', target);
    },
    /** Verdadeiro quando há uma tela nossa antes da abertura deste aplicativo, ou o endereço de chegada. @param {AppId} id */
    canGoBackFrom: id => depthOf(id) > (isLanded() ? 1 : 0),
    /** Volta ao ponto anterior à abertura do aplicativo. @param {AppId} id */
    leave(id) {
      leavingLanded = isLanded();
      history.go((leavingLanded ? 1 : 0) - depthOf(id));
    },
    /** Verdadeiro quando a tela anterior é a principal do mesmo aplicativo. @param {AppId} id */
    canGoUpIn: id => depthOf(id) > 1 && Boolean(history.state?.fromMain),
    back: () => history.back(),
    /** @param {App} app */
    forget(app) {
      if (current()?.app === app) cleanCurrent();
    }
  };
}
