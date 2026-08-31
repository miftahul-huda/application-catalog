import { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { useColorMode } from '../hooks/useColorMode';

let renderCounter = 0;

export default function MermaidBlock({ code }) {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');
  const colorMode = useColorMode();

  useEffect(() => {
    let cancelled = false;
    renderCounter += 1;
    const renderId = `mermaid-view-${renderCounter}`;
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme: colorMode === 'dark' ? 'dark' : 'default' });

    const attempt = (retriesLeft) => {
      mermaid.render(renderId, code)
        .then((result) => {
          if (!cancelled) {
            setSvg(result.svg);
            setError('');
          }
        })
        .catch((err) => {
          if (cancelled) return;
          const message = err?.message || String(err);
          // Vite dev-server transiently fails to serve a diagram-type chunk it hasn't
          // pre-bundled yet — a self-resolving race, not a real syntax error. Retry briefly.
          if (retriesLeft > 0 && /Failed to fetch dynamically imported module/i.test(message)) {
            setTimeout(() => { if (!cancelled) attempt(retriesLeft - 1); }, 600);
            return;
          }
          setError(message || 'Syntax diagram mermaid tidak valid');
        });
    };
    attempt(3);

    return () => { cancelled = true; };
  }, [code, colorMode]);

  if (error) {
    return <div className="mermaid-error">⚠ {error}</div>;
  }

  return <div className="mermaid-block" dangerouslySetInnerHTML={{ __html: svg }} />;
}
