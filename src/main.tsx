import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

// Minimal test to verify React mounts before importing the full app
console.log('[MC Launcher] main.tsx executing...');

function MinimalApp() {
  const [appLoaded, setAppLoaded] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [AppComponent, setAppComponent] = React.useState<React.ComponentType | null>(null);

  React.useEffect(() => {
    console.log('[MC Launcher] MinimalApp mounted, loading full App...');
    import('./App')
      .then((mod) => {
        console.log('[MC Launcher] App module loaded successfully');
        setAppComponent(() => mod.default);
        setAppLoaded(true);
      })
      .catch((err) => {
        console.error('[MC Launcher] Failed to load App:', err);
        setLoadError(err?.message || String(err));
      });
  }, []);

  if (loadError) {
    return (
      <div style={{ padding: 40, fontFamily: 'monospace', color: '#ff4757', background: '#0a0a0f', height: '100vh' }}>
        <h1 style={{ color: '#fff' }}>Failed to load application</h1>
        <pre style={{ whiteSpace: 'pre-wrap', color: '#ff6b7a', fontSize: 14, marginTop: 16 }}>{loadError}</pre>
      </div>
    );
  }

  if (!appLoaded || !AppComponent) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100vw',
        background: '#0a0a0f',
        color: '#a29bfe',
        fontFamily: "'Inter', system-ui, sans-serif",
        flexDirection: 'column',
        gap: 16,
      }}>
        <div style={{
          width: 48, height: 48, border: '3px solid rgba(108,92,231,0.3)',
          borderTop: '3px solid #6c5ce7', borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <p style={{ fontSize: 14, opacity: 0.7 }}>Loading MC Launcher...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return <AppComponent />;
}

const rootEl = document.getElementById('root');
console.log('[MC Launcher] Root element:', rootEl);

if (rootEl) {
  try {
    const root = ReactDOM.createRoot(rootEl);
    root.render(
      <React.StrictMode>
        <MinimalApp />
      </React.StrictMode>
    );
    console.log('[MC Launcher] React render called successfully');
  } catch (err) {
    console.error('[MC Launcher] Fatal render error:', err);
    rootEl.innerHTML = `<div style="padding:40px;color:red;font-family:monospace"><h1>Fatal Error</h1><pre>${err}</pre></div>`;
  }
} else {
  console.error('[MC Launcher] Root element not found!');
}
