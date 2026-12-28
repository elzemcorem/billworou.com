(() => {
  'use strict';
  const themes = window.PORTFOLIO_THEMES;
  const sections = [...document.querySelectorAll('main section[id]')];
  const filenames = { experience: 'expérience.md', projets: 'projets.md', parcours: 'parcours.md', contact: 'contact.md' };
  const explorer = document.querySelector('#explorer');
  const menuButton = document.querySelector('.mobile-menu');
  const dialog = document.querySelector('#command-dialog');
  const search = document.querySelector('#command-input');
  const results = document.querySelector('#command-results');
  const credit = document.querySelector('#theme-credit');
  const themeSource = document.querySelector('#theme-source');
  const curtain = document.querySelector('#theme-curtain');
  const indicator = document.querySelector('#tab-indicator');
  const announcement = document.querySelector('#app-announcement');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQuery = matchMedia('(max-width: 800px)');
  const canAnimate = () => window.gsap && !motionQuery.matches;
  let committedTheme = document.documentElement.dataset.theme;
  let currentSection = null;
  let paletteMode = 'commands';
  let visibleItems = [];
  let selectedIndex = 0;
  let returnFocus = null;
  let themeTransition = null;
  let keySequence = '';
  let sequenceTimeout;
  let scrollPending = false;

  function themeById(id) { return themes.find(theme => theme.id === id); }
  function applyTheme(id, persist = false) {
    const theme = themeById(id);
    if (!theme) return;
    document.documentElement.dataset.theme = id;
    document.querySelector('meta[name="theme-color"]').content = theme.base30.black;
    document.querySelectorAll('[data-theme-label]').forEach(label => { label.textContent = theme.label; });
    document.querySelector('#palette-source').href = theme.source;
    themeSource.href = theme.source;
    if (persist) {
      committedTheme = id;
      try { localStorage.setItem('billworou-theme', id); } catch {}
      announcement.textContent = `Thème ${theme.label} appliqué.`;
    }
  }
  if (!themeById(committedTheme)) committedTheme = 'catppuccin';
  applyTheme(committedTheme);
  document.querySelector('#year').textContent = new Date().getFullYear();
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
    document.querySelectorAll('[data-command] kbd').forEach(key => { key.textContent = 'Ctrl K'; });
  }

  function changeTheme(id) {
    if (themeTransition) themeTransition.progress(1).kill();
    applyTheme(committedTheme);
    if (!canAnimate() || id === committedTheme) { applyTheme(id, true); return; }
    curtain.hidden = false;
    gsap.set(curtain, { backgroundColor: themeById(id).base30.black, clipPath: 'inset(0 100% 0 0)' });
    themeTransition = gsap.timeline({ onComplete: () => { curtain.hidden = true; themeTransition = null; } })
      .to(curtain, { clipPath: 'inset(0 0% 0 0)', duration: 0.3, ease: 'expo.inOut' })
      .call(() => applyTheme(id, true))
      .to(curtain, { clipPath: 'inset(0 0 0 100%)', duration: 0.45, ease: 'expo.inOut' });
  }

  function syncExplorer() {
    explorer.inert = mobileQuery.matches && !explorer.classList.contains('is-open');
  }
  function closeExplorer() {
    explorer.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir l’explorateur');
    syncExplorer();
  }
  menuButton.addEventListener('click', () => {
    const open = explorer.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fermer l’explorateur' : 'Ouvrir l’explorateur');
    syncExplorer();
    if (open && canAnimate()) gsap.fromTo(explorer, { x: -18 }, { x: 0, duration: 0.25, ease: 'power3.out', clearProps: 'transform' });
  });
  document.querySelector('#close-explorer').addEventListener('click', () => { closeExplorer(); menuButton.focus(); });
  document.addEventListener('click', event => {
    if (!explorer.contains(event.target) && !menuButton.contains(event.target)) closeExplorer();
  });
  explorer.querySelectorAll('a').forEach(link => link.addEventListener('click', closeExplorer));
  mobileQuery.addEventListener('change', closeExplorer);
  syncExplorer();

  function moveIndicator(animate = true) {
    const active = document.querySelector('.editor-tab.active');
    if (!active) return;
    const position = { x: active.offsetLeft, width: active.offsetWidth };
    if (canAnimate() && animate) gsap.to(indicator, { ...position, duration: 0.35, ease: 'expo.out', overwrite: true });
    else if (window.gsap) gsap.set(indicator, position);
    else { indicator.style.transform = `translateX(${position.x}px)`; indicator.style.width = `${position.width}px`; }
  }
  function markSection(id) {
    if (currentSection === id) return;
    currentSection = id;
    document.querySelectorAll('[data-section], [data-tab], [data-window]').forEach(link => {
      const active = (link.dataset.section || link.dataset.tab || link.dataset.window) === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    document.querySelector('#current-file').textContent = filenames[id];
    document.querySelector('#status-file').textContent = filenames[id];
    moveIndicator();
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
  window.addEventListener('scroll', () => {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => { updateScroll(); scrollPending = false; });
  }, { passive: true });
  window.addEventListener('resize', () => { updateScroll(); moveIndicator(false); });
  updateScroll();
  document.fonts?.ready.then(() => moveIndicator(false));

  function navigate(id) {
    closeExplorer();
    location.hash = id;
    const heading = document.querySelector(`#${id} h1, #${id} h2`);
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    markSection(id);
    const activeTab = document.querySelector('.editor-tab.active');
    if (activeTab) activeTab.parentElement.scrollLeft = Math.max(0, activeTab.offsetLeft - 44);
  }
  document.querySelectorAll('[data-section], [data-tab], [data-window]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      navigate(link.dataset.section || link.dataset.tab || link.dataset.window);
    });
  });

  const commands = [
    { label: 'Expérience professionnelle', words: 'experience entreprise benin petro', key: '1', action: () => navigate('experience') },
    { label: 'Projets', words: 'projets filesystem calendar code', key: '2', action: () => navigate('projets') },
    { label: 'Parcours', words: 'parcours profil formation isen', key: '3', action: () => navigate('parcours') },
    { label: 'Contact', words: 'contact email adresse', key: '4', action: () => navigate('contact') },
    { label: 'Changer de thème', words: 'theme couleurs th', key: 'th', action: () => openPalette('themes') },
    { label: 'GitHub · elzemcorem', words: 'github depots', key: 'web', action: () => window.open('https://github.com/elzemcorem', '_blank', 'noopener,noreferrer') },
    { label: 'LinkedIn · Bill Worou', words: 'linkedin parcours professionnel', key: 'web', action: () => window.open('https://www.linkedin.com/in/bill-worou', '_blank', 'noopener,noreferrer') }
  ];
  function normalize(value) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function selectItem(index, scroll = false) {
    const buttons = [...results.querySelectorAll('button')];
    if (!buttons.length) return;
    selectedIndex = (index + buttons.length) % buttons.length;
    buttons.forEach((button, i) => button.classList.toggle('selected', i === selectedIndex));
    const item = visibleItems[selectedIndex];
    if (item.themeId) applyTheme(item.themeId);
    else applyTheme(committedTheme);
    if (scroll) buttons[selectedIndex].scrollIntoView({ block: 'nearest' });
  }
  function closePalette() {
    dialog.close();
    applyTheme(committedTheme);
  }
  function executeItem(item) {
    if (!item) return;
    if (item.key === 'th') {
      paletteMode = 'themes'; search.value = '';
      search.placeholder = 'Catppuccin, Monekai, Gruvbox…';
      renderPalette(); search.focus(); return;
    }
    const trigger = returnFocus;
    returnFocus = null;
    closePalette();
    trigger?.focus({ preventScroll: true });
    if (item.themeId) changeTheme(item.themeId); else item.action();
  }
  function renderPalette() {
    const query = normalize(search.value.trim()).replace(/^:/, '');
    const themeCommand = query.match(/^(?:th|theme)(?:\s+(.*))?$/);
    const themeMode = paletteMode === 'themes' || Boolean(themeCommand);
    let themeQuery = themeCommand ? (themeCommand[1] || '') : query;
    themeQuery = themeQuery.replace('monokai', 'monekai').replace('capuchino', 'catppuccin');
    document.querySelector('#command-title').textContent = themeMode ? 'Choisir un thème' : 'Commandes';
    credit.hidden = !themeMode;
    visibleItems = themeMode
      ? themes.filter(theme => normalize(`${theme.label} ${theme.id}`).includes(themeQuery)).map(theme => ({ label: theme.label, themeId: theme.id }))
      : commands.filter(command => normalize(`${command.label} ${command.words}`).includes(query));
    results.replaceChildren();
    visibleItems.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'command-result';
      const label = document.createElement('span'); label.textContent = item.label;
      if (item.themeId) {
        const theme = themeById(item.themeId);
        const chosen = document.createElement('span'); chosen.className = 'theme-chosen'; chosen.textContent = item.themeId === committedTheme ? '✓' : ''; chosen.setAttribute('aria-hidden', 'true');
        if (item.themeId === committedTheme) button.setAttribute('aria-label', `${item.label}, thème actuel`);
        const description = document.createElement('small'); description.textContent = theme.type === 'light' ? 'Clair' : 'Sombre';
        label.className = 'theme-option-name'; label.append(description);
        const swatches = document.createElement('span'); swatches.className = 'theme-swatches'; swatches.setAttribute('aria-hidden', 'true');
        for (const color of ['red','yellow','green','blue','purple']) { const swatch = document.createElement('i'); swatch.style.backgroundColor = theme.base30[color]; swatches.append(swatch); }
        button.append(chosen, label, swatches);
      } else {
        const hint = document.createElement('kbd'); hint.textContent = item.key; hint.setAttribute('aria-hidden', 'true'); button.append(label, hint);
      }
      button.addEventListener('click', () => executeItem(item));
      button.addEventListener('pointerenter', () => selectItem(index));
      button.addEventListener('focus', () => selectItem(index));
      results.append(button);
    });
    document.querySelector('.command-empty').hidden = visibleItems.length > 0;
    if (!visibleItems.length) applyTheme(committedTheme);
    const currentIndex = !themeQuery ? visibleItems.findIndex(item => item.themeId === committedTheme) : -1;
    selectItem(currentIndex >= 0 ? currentIndex : 0);
  }
  function openPalette(mode = 'commands') {
    if (themeTransition) themeTransition.progress(1).kill();
    if (dialog.open) { closePalette(); return; }
    returnFocus = document.activeElement;
    paletteMode = mode;
    search.value = '';
    search.placeholder = mode === 'themes' ? 'Catppuccin, Monekai, Gruvbox…' : 'th, expérience, projets…';
    renderPalette();
    dialog.showModal();
    document.querySelector('#editor-mode').textContent = 'COMMAND';
    search.focus();
    if (canAnimate()) gsap.fromTo(dialog, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.28, ease: 'expo.out', clearProps: 'clipPath' });
  }
  document.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', () => openPalette()));
  document.querySelectorAll('[data-themes]').forEach(button => button.addEventListener('click', () => openPalette('themes')));
  search.addEventListener('input', renderPalette);
  document.querySelector('.dialog-close').addEventListener('click', closePalette);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closePalette(); });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closePalette();
  });
  dialog.addEventListener('close', () => {
    if (window.gsap) gsap.killTweensOf(dialog);
    dialog.style.removeProperty('clip-path');
    document.querySelector('#editor-mode').textContent = 'NORMAL';
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectItem(selectedIndex + (event.key === 'ArrowDown' ? 1 : -1), true);
      if (document.activeElement !== search) results.querySelectorAll('button')[selectedIndex]?.focus();
    }
    if (event.key === 'Enter' && document.activeElement === search) {
      event.preventDefault(); executeItem(visibleItems[selectedIndex]);
    }
  });
  function resetSequence() { keySequence = ''; clearTimeout(sequenceTimeout); }
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openPalette(); resetSequence(); return; }
    if (event.key === 'Escape' && explorer.classList.contains('is-open')) { closeExplorer(); menuButton.focus(); }
    if (dialog.open || event.metaKey || event.ctrlKey || event.altKey || event.repeat || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable) return;
    if (event.key === ':' || event.key === '?') { event.preventDefault(); resetSequence(); openPalette(); return; }
    if (/^[1-4]$/.test(event.key)) { event.preventDefault(); resetSequence(); navigate(sections[Number(event.key) - 1].id); return; }
    if (keySequence === 't' && event.key === 'h') { event.preventDefault(); resetSequence(); openPalette('themes'); return; }
    if (keySequence === 'g' && event.key === 'g') { event.preventDefault(); resetSequence(); window.scrollTo(0, 0); return; }
    if (event.key === 'G') { event.preventDefault(); resetSequence(); window.scrollTo(0, document.documentElement.scrollHeight); return; }
    if (event.key === 'j' || event.key === 'k') { event.preventDefault(); resetSequence(); window.scrollBy(0, event.key === 'j' ? 88 : -88); return; }
    resetSequence();
    if (event.key === 't' || event.key === 'g') { keySequence = event.key; sequenceTimeout = setTimeout(resetSequence, 1000); }
  });

  document.querySelector('#copy-email').addEventListener('click', async () => {
    const feedback = document.querySelector('#copy-feedback');
    try { await navigator.clipboard.writeText('hello@billworou.com'); feedback.textContent = 'Adresse copiée.'; }
    catch { feedback.textContent = 'Adresse à copier : hello@billworou.com'; }
  });
  function updateClock() {
    const clock = document.querySelector('#session-clock');
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(now);
  }
  updateClock();
  setInterval(updateClock, 30000);

  document.querySelectorAll('.source-details').forEach(details => {
    const content = details.querySelector('.source-excerpt');
    details.addEventListener('toggle', () => {
      if (window.gsap) gsap.killTweensOf(content);
      if (details.open && canAnimate()) gsap.fromTo(content, { height: 0, overflow: 'hidden' }, { height: content.scrollHeight, duration: 0.4, ease: 'expo.out', clearProps: 'height,overflow' });
      else { content.style.removeProperty('height'); content.style.removeProperty('overflow'); }
    });
  });
  if (window.gsap) {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.name-mask>span', { yPercent: 110, duration: 1.15, stagger: 0.12 })
        .from('.identity-role', { clipPath: 'inset(0 100% 0 0)', duration: 0.6 }, 0.25)
        .from('.identity-description', { clipPath: 'inset(0 0 100% 0)', duration: 0.8 }, 0.38)
        .from('.identity-links', { clipPath: 'inset(0 100% 0 0)', duration: 0.7 }, 0.6);
    });
  }
  motionQuery.addEventListener('change', () => {
    if (!motionQuery.matches || !window.gsap) return;
    if (themeTransition) themeTransition.progress(1).kill();
    gsap.killTweensOf([dialog, explorer, indicator]);
    dialog.style.removeProperty('clip-path');
    explorer.style.removeProperty('transform');
    document.querySelectorAll('.source-excerpt').forEach(content => {
      gsap.killTweensOf(content); content.style.removeProperty('height'); content.style.removeProperty('overflow');
    });
    moveIndicator(false);
  });
})();
