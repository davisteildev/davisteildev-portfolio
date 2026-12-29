/* Atalhos de teclado do computador. "Temas e sistema" e o terminal leem esta lista. */
/** @type {{ keys: string, action: string }[]} */
export const shortcuts = [
  { keys: 'Ctrl K', action: 'Buscar em tudo' },
  { keys: 'F6', action: 'Alternar entre janelas' },
  { keys: 'Esc', action: 'Fechar a janela em uso' },
  { keys: 'Setas', action: 'Mover a janela, com o foco no ícone da barra de título. Com Shift, redimensionam.' }
];
