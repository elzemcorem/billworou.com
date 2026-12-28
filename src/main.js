import './themes.css';
import './styles.css';
import { openThemes } from './themes.js';

const sections = [...document.querySelectorAll('main section')];
const tabs = [...document.querySelectorAll('.tabs a')];

function updateStatus() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = max > 0 ? Math.round(scrollY / max * 100) : 0;
  const active = progress >= 99 ? sections.at(-1)
    : sections.findLast(section => section.getBoundingClientRect().top < innerHeight * 0.35) ?? sections[0];
  for (const tab of tabs) {
    if (tab.hash === `#${active.id}`) {
      tab.setAttribute('aria-current', 'location');
      document.querySelector('#file').textContent = tab.textContent;
    } else tab.removeAttribute('aria-current');
  }
  document.querySelector('#position').textContent = progress <= 0 ? 'Haut' : progress >= 99 ? 'Fin' : `${progress}%`;
}
addEventListener('scroll', updateStatus, { passive: true });
addEventListener('resize', updateStatus);
updateStatus();

const clock = document.querySelector('#clock');
function tick() { clock.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
tick();
setInterval(tick, 10000);

document.querySelector('#open-themes').addEventListener('click', openThemes);

let lastT = 0;
addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === 'h' && event.timeStamp - lastT < 1000) { event.preventDefault(); lastT = 0; openThemes(); return; }
  lastT = event.key === 't' ? event.timeStamp : 0;
  if (event.key === 'j' || event.key === 'k') scrollBy(0, event.key === 'j' ? 88 : -88);
  else if (/^[1-4]$/.test(event.key)) tabs[event.key - 1].click();
});

document.querySelector('#copy-email').addEventListener('click', async () => {
  const feedback = document.querySelector('#copy-feedback');
  try { await navigator.clipboard.writeText('hello@billworou.com'); feedback.textContent = 'Adresse copiée.'; }
  catch { feedback.textContent = 'Copie impossible, sélectionne l’adresse.'; }
});

// three.js est chargé à part ; sans WebGL, l'ASCII statique du HTML reste affiché.
import('./ascii.js').catch(error => console.warn('ASCII 3D indisponible', error));
