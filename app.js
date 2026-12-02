(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main section[id]')];
  const fileNames = { introduction: 'présentation.md', projets: 'projets.md', approche: 'profil.md', contact: 'contact.md' };
  const explorer = document.querySelector('#explorer');
  const menuButton = document.querySelector('.mobile-menu');
  const dialog = document.querySelector('#command-dialog');
  const search = document.querySelector('#command-input');
  const results = document.querySelector('#command-results');
  const themeButton = document.querySelector('.theme-toggle');
  const isApple = /Mac|iPhone|iPad/.test(navigator.platform);
  let currentSection = null;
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
    themeButton.textContent = dark ? 'Thème clair' : 'Thème sombre';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#202b23' : '#193d2d';
    try { localStorage.setItem('billworou-theme', theme); } catch {}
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
    explorer.inert = mobileQuery.matches && !explorer.classList.contains('is-open');
  }
  new MutationObserver(syncExplorer).observe(explorer, { attributes: true, attributeFilter: ['class'] });
  mobileQuery.addEventListener('change', () => { closeExplorer(); syncExplorer(); });
  syncExplorer();

  function markSection(id) {
    if (currentSection === id) return;
    currentSection = id;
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
    const height = document.documentElement.scrollHeight - innerHeight;
    if (height > 0 && scrollY >= height - 2) active = sections.at(-1).id;
    markSection(active);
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
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    markSection(id);
  }
  const commands = [
    { label: 'Introduction', words: 'accueil présentation bill worou', key: '1', action: () => navigate('introduction') },
    { label: 'Explorer les projets', words: 'projets code filesystem calendrier calendar', key: '2', action: () => navigate('projets') },
    { label: 'Profil', words: 'profil parcours à propos', key: '3', action: () => navigate('approche') },
    { label: 'Entrer en contact', words: 'contact email adresse hello', key: '4', action: () => navigate('contact') },
    { label: 'GitHub · elzemcorem', words: 'github dépôts repositories', key: 'web', action: () => { window.open('https://github.com/elzemcorem', '_blank', 'noopener,noreferrer'); } },
    { label: 'LinkedIn · Bill Worou', words: 'linkedin carrière formation', key: 'web', action: () => { window.open('https://www.linkedin.com/in/bill-worou', '_blank', 'noopener,noreferrer'); } },
    { label: 'Changer de thème', words: 'thème apparence sombre clair dark light', key: 'UI', action: toggleTheme }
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
      const name = document.createElement('span'); name.textContent = command.label;
      const hint = document.createElement('kbd'); hint.textContent = command.key; hint.setAttribute('aria-hidden', 'true');
      button.append(name, hint);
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
    search.value = '';
    renderCommands();
    dialog.showModal();
    search.focus();
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(dialog, { scale: 0.985 }, { scale: 1, duration: 0.14, ease: 'power2.out', overwrite: true, clearProps: 'transform' });
    }
  }
  document.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', openCommands));
  search.addEventListener('input', renderCommands);
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (window.gsap) gsap.killTweensOf(dialog);
    dialog.style.removeProperty('transform');
    if (restoreFocus?.isConnected) restoreFocus.focus({ preventScroll: true });
  });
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

})();
