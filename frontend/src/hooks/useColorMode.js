import { useEffect, useState } from 'react';

const DARK_THEMES = new Set(['dark', 'crimson', 'forest']);

function resolveColorMode() {
  const theme = document.documentElement.getAttribute('data-theme') || 'dark';
  return DARK_THEMES.has(theme) ? 'dark' : 'light';
}

export function useColorMode() {
  const [colorMode, setColorMode] = useState(resolveColorMode);

  useEffect(() => {
    const observer = new MutationObserver(() => setColorMode(resolveColorMode()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return colorMode;
}
