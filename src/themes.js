// Les couleurs vivent dans themes.css, reprises de NvChad/base46.
export const themes = [
  { id: 'catppuccin', label: 'Catppuccin', type: 'Sombre' },
  { id: 'catppuccin-latte', label: 'Catppuccin Latte', type: 'Clair' },
  { id: 'monekai', label: 'Monekai', type: 'Sombre' },
  { id: 'tokyonight', label: 'Tokyo Night', type: 'Sombre' },
  { id: 'gruvbox', label: 'Gruvbox', type: 'Sombre' },
];

const KEY = 'billworou-theme';
const root = document.documentElement;
const dialog = document.querySelector('#themes');
const list = dialog.querySelector('ul');
const mode = document.querySelector('#mode');
let current = themes.find(theme => theme.id === root.dataset.theme) ?? themes[0];

function paint(theme) {
  root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  document.querySelector('#theme-label').textContent = theme.label;
}

const buttons = themes.map(theme => {
  const item = document.createElement('li');
  // data-theme local : les pastilles lisent directement les variables du thème.
  item.innerHTML = `<button type="button"><span>${theme.label}<small>${theme.type}</small></span><span class="swatches" data-theme="${theme.id}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></button>`;
  const button = item.firstChild;
  button.addEventListener('focus', () => paint(theme));
  button.addEventListener('click', () => {
    current = theme;
    try { localStorage.setItem(KEY, theme.id); } catch {}
    dialog.close();
  });
  list.append(item);
  return button;
});

export function openThemes() {
  const index = themes.indexOf(current);
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  dialog.showModal();
  mode.textContent = 'THEMES';
  buttons[index].focus();
}

dialog.addEventListener('keydown', event => {
  const step = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const index = buttons.indexOf(document.activeElement);
  buttons[(index + step + buttons.length) % buttons.length].focus();
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
// Échap ou clic extérieur : retour au dernier thème validé.
dialog.addEventListener('close', () => { paint(current); mode.textContent = 'NORMAL'; });

paint(current);
