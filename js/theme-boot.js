/* Script clássico, carregado no <head>, antes da primeira pintura.
   1. Aplica o tema salvo; sem escolha, segue o sistema. A chave é a de core/preferences.js.
   2. Marca o idioma salvo (chave de core/i18n.js); sem escolha, português.
   3. Mostra o resumo estático (#staticProfile) se a interface não puder iniciar:
      sem JavaScript, a classe "js" não existe; com falha, ela é retirada. */
(function () {
  const root = document.documentElement;
  let saved = null;
  let language = null;
  try {
    saved = localStorage.getItem('davios-theme');
    language = localStorage.getItem('davios-lang');
  } catch { /* armazenamento bloqueado */ }
  root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'obsidian');

  // Quem já escolheu inglês recebe o dicionário junto com o resto, e não depois.
  if (language === 'en') {
    root.lang = 'en';
    const english = document.createElement('link');
    english.rel = 'modulepreload';
    english.href = 'js/data/en.js';
    document.head.append(english);
  }

  root.classList.add('js');
  // Erro de rede em qualquer módulo chega ao <script>; erro de execução chega à janela.
  addEventListener('error', event => {
    const failed = event.target === window || event.target instanceof HTMLScriptElement;
    if (failed && !root.dataset.ready) root.classList.remove('js');
  }, true);
})();
