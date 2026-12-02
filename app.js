(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main section[id]')];
  const fileNames = { introduction: 'introduction.md', projets: 'projets.ts', approche: 'approche.lua', contact: 'contact.json' };
  const explorer = document.querySelector('#explorer');
  const menuButton = document.querySelector('.mobile-menu');
  const dialog = document.querySelector('#command-dialog');
  const search = document.querySelector('#command-input');
  const results = document.querySelector('#command-results');
  const themeButton = document.querySelector('.theme-toggle');
  const isApple = /Mac|iPhone|iPad/.test(navigator.platform);
  let currentSection = 'introduction';
  let selectedIndex = 0;
  let visibleCommands = [];
  let restoreFocus = null;

  document.querySelector('#year').textContent = new Date().getFullYear();
  if (!isApple) document.querySelectorAll('[data-command] kbd').forEach(el => { el.textContent = 'Ctrl K'; });

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === 'dark';
    themeButton.setAttribute('aria-label', dark ? 'Activer le thème clair' : 'Activer le thème sombre');
    themeButton.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name="theme-color"]').content = dark ? '#1d2923' : '#183c32';
    try { localStorage.setItem('billworou-theme', theme); } catch { /* Storage may be disabled. */ }
  }
  try { setTheme(localStorage.getItem('billworou-theme') === 'dark' ? 'dark' : 'paper'); } catch { setTheme('paper'); }
  function toggleTheme() { setTheme(document.documentElement.dataset.theme === 'dark' ? 'paper' : 'dark'); }
  themeButton.addEventListener('click', toggleTheme);

  function closeExplorer() {
    explorer.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir l’explorateur');
  }
  menuButton.addEventListener('click', () => {
    const open = explorer.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fermer l’explorateur' : 'Ouvrir l’explorateur');
  });
  document.addEventListener('click', event => {
    if (!explorer.contains(event.target) && !menuButton.contains(event.target)) closeExplorer();
  });
  explorer.querySelectorAll('a').forEach(link => link.addEventListener('click', closeExplorer));
  const mobileQuery = matchMedia('(max-width: 800px)');
  function syncExplorer() {
    // Hidden mobile navigation must also be absent from the keyboard tab order.
    explorer.inert = mobileQuery.matches && !explorer.classList.contains('is-open');
  }
  new MutationObserver(syncExplorer).observe(explorer, { attributes: true, attributeFilter: ['class'] });
  mobileQuery.addEventListener('change', () => { closeExplorer(); syncExplorer(); });
  syncExplorer();

  function markSection(id) {
    if (currentSection !== id) currentSection = id;
    document.querySelectorAll('[data-section]').forEach(link => {
      const active = link.dataset.section === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-tab]').forEach(tab => {
      const active = tab.dataset.tab === id;
      tab.classList.toggle('active', active);
      if (active) tab.setAttribute('aria-current', 'location'); else tab.removeAttribute('aria-current');
    });
    document.querySelector('#current-file').textContent = fileNames[id];
    document.querySelector('#status-file').textContent = fileNames[id];
  }
  function updateScroll() {
    const threshold = Math.min(innerHeight * 0.35, 280);
    let active = sections[0].id;
    for (const section of sections) if (section.getBoundingClientRect().top <= threshold) active = section.id;
    markSection(active);
    const height = document.documentElement.scrollHeight - innerHeight;
    const progress = height > 0 ? Math.min(100, Math.max(0, Math.round(scrollY / height * 100))) : 0;
    document.querySelector('#scroll-position').textContent = progress === 0 ? 'Haut' : progress === 100 ? 'Fin' : `${progress}%`;
  }
  let scrollPending = false;
  window.addEventListener('scroll', () => {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => { updateScroll(); scrollPending = false; });
  }, { passive: true });
  window.addEventListener('resize', updateScroll);
  updateScroll();

  function navigate(id) {
    closeExplorer();
    location.hash = id;
    const heading = document.querySelector(`#${id} h1, #${id} h2`);
    // Focus without interrupting the native anchor scroll.
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    markSection(id);
  }
  const commands = [
    { label: 'Introduction', words: 'accueil présentation bill worou', icon: 'M↓', key: '1', action: () => navigate('introduction') },
    { label: 'Explorer les projets', words: 'projets code filesystem calendar miss aude', icon: 'TS', key: '2', action: () => navigate('projets') },
    { label: 'Mon approche', words: 'approche profil parcours philosophie à propos', icon: '◒', key: '3', action: () => navigate('approche') },
    { label: 'Entrer en contact', words: 'contact email adresse hello', icon: '{}', key: '4', action: () => navigate('contact') },
    { label: 'GitHub · elzemcorem', words: 'github dépôts repositories', icon: 'git', key: 'web', action: () => { window.open('https://github.com/elzemcorem', '_blank', 'noopener,noreferrer'); } },
    { label: 'LinkedIn · Bill Worou', words: 'linkedin carrière formation', icon: 'in', key: 'web', action: () => { window.open('https://www.linkedin.com/in/bill-worou', '_blank', 'noopener,noreferrer'); } },
    { label: 'Changer de thème', words: 'thème apparence sombre clair dark light', icon: '◐', key: 'UI', action: toggleTheme }
  ];
  function normalize(value) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function highlightCommand(index, scroll = false) {
    const buttons = [...results.querySelectorAll('button')];
    if (!buttons.length) return;
    selectedIndex = (index + buttons.length) % buttons.length;
    buttons.forEach((button, i) => button.classList.toggle('selected', i === selectedIndex));
    if (scroll) buttons[selectedIndex].scrollIntoView({ block: 'nearest' });
  }
  function executeCommand(command) {
    const trigger = restoreFocus;
    restoreFocus = null;
    dialog.close();
    trigger?.focus({ preventScroll: true });
    command.action();
  }
  function renderCommands() {
    const query = normalize(search.value.trim());
    visibleCommands = commands.filter(command => normalize(`${command.label} ${command.words}`).includes(query));
    results.replaceChildren();
    visibleCommands.forEach((command, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'command-result';
      const icon = document.createElement('span'); icon.className = 'result-icon'; icon.textContent = command.icon; icon.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span'); name.textContent = command.label;
      const hint = document.createElement('kbd'); hint.textContent = command.key; hint.setAttribute('aria-hidden', 'true');
      button.append(icon, name, hint);
      button.addEventListener('click', () => executeCommand(command));
      button.addEventListener('pointerenter', () => highlightCommand(index));
      button.addEventListener('focus', () => highlightCommand(index));
      results.append(button);
    });
    document.querySelector('.command-empty').hidden = visibleCommands.length > 0;
    highlightCommand(0);
  }
  function openCommands() {
    if (dialog.open) { dialog.close(); return; }
    restoreFocus = document.activeElement;
    search.value = ''; renderCommands(); dialog.showModal(); search.focus();
  }
  document.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', openCommands));
  search.addEventListener('input', renderCommands);
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { if (restoreFocus?.isConnected) restoreFocus.focus({ preventScroll: true }); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      highlightCommand(selectedIndex + (event.key === 'ArrowDown' ? 1 : -1), true);
      if (document.activeElement !== search) results.querySelectorAll('button')[selectedIndex]?.focus();
    }
    if (event.key === 'Enter' && document.activeElement === search && visibleCommands.length) {
      event.preventDefault(); executeCommand(visibleCommands[selectedIndex]);
    }
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openCommands(); return; }
    if (event.key === 'Escape' && explorer.classList.contains('is-open')) { closeExplorer(); menuButton.focus(); }
    if (dialog.open || event.metaKey || event.ctrlKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable) return;
    if (event.key === '?') { event.preventDefault(); openCommands(); }
    if (/^[1-4]$/.test(event.key)) { event.preventDefault(); navigate(sections[Number(event.key) - 1].id); }
  });
  document.querySelector('#copy-email').addEventListener('click', async () => {
    const feedback = document.querySelector('#copy-feedback');
    try { await navigator.clipboard.writeText('hello@billworou.com'); feedback.textContent = 'Adresse copiée.'; }
    catch { feedback.textContent = 'Adresse à copier : hello@billworou.com'; }
  });

  // GSAP is vendored locally; the page stays fully usable if animation fails.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
      timeline.from('.title-line', { y: 65, opacity: 0, duration: 1.15, stagger: 0.13 })
        .from('.hero-kicker', { y: 10, opacity: 0, duration: 0.6 }, 0.1)
        .from('.hero-art', { y: 24, opacity: 0, rotation: 2, duration: 1.2 }, 0.15)
        .from('.hero-thesis, .hero-description, .hero-actions', { y: 18, opacity: 0, duration: 0.75, stagger: 0.1 }, 0.45)
        .from('.hero-bottom', { y: 10, opacity: 0, duration: 0.65 }, 0.8);
      gsap.utils.toArray('.reveal:not(.hero .reveal)').forEach(element => {
        gsap.from(element, { y: 28, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 94%', once: true } });
      });
      gsap.to('.orbit-one', { rotation: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      gsap.to('.orbit-two', { rotation: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      gsap.utils.toArray('.project-visual').forEach(visual => {
        const art = visual.querySelector('.mini-terminal, .calendar-demo, .bottle-scene');
        if (art) gsap.fromTo(art, { y: 9 }, { y: -9, ease: 'none', scrollTrigger: { trigger: visual, start: 'top bottom', end: 'bottom top', scrub: 1 } });
      });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }
})();
