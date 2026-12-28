// Bloquant : pose le thème avant le premier rendu.
try { document.documentElement.dataset.theme = localStorage.getItem('billworou-theme') || 'catppuccin'; } catch {}
