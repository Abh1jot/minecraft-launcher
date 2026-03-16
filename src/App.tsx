import { HashRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import PlayPage from './pages/PlayPage';
import ModsPage from './pages/ModsPage';
import ModpacksPage from './pages/ModpacksPage';
import WorldsPage from './pages/WorldsPage';
import ShadersPage from './pages/ShadersPage';
import ResourcePacksPage from './pages/ResourcePacksPage';
import CosmeticsPage from './pages/CosmeticsPage';
import SettingsPage from './pages/SettingsPage';
import AccountsPage from './pages/AccountsPage';
import React from 'react';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '40px',
          fontFamily: 'monospace',
          color: '#ff4757',
          background: '#0a0a0f',
          height: '100vh',
          overflow: 'auto',
        }}>
          <h1 style={{ color: '#fff', marginBottom: '16px' }}>Something went wrong</h1>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#ff6b7a', fontSize: '14px' }}>
            {this.state.error?.message}
          </pre>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#888', fontSize: '12px', marginTop: '16px' }}>
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/play" element={<PlayPage />} />
            <Route path="/mods" element={<ModsPage />} />
            <Route path="/modpacks" element={<ModpacksPage />} />
            <Route path="/worlds" element={<WorldsPage />} />
            <Route path="/shaders" element={<ShadersPage />} />
            <Route path="/resource-packs" element={<ResourcePacksPage />} />
            <Route path="/cosmetics" element={<CosmeticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/accounts" element={<AccountsPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </ErrorBoundary>
  );
}
