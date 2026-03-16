/**
 * MainLayout
 * App shell with sidebar, topbar, and content area.
 */

import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';

export default function MainLayout() {
  const loadAccounts = useAuthStore((s) => s.loadAccounts);
  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useEffect(() => {
    // Load initial data when the app starts — guarded for non-Electron envs
    try {
      if (window.electronAPI) {
        loadAccounts();
        loadSettings();
      }
    } catch (e) {
      console.warn('Failed to load initial data:', e);
    }
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-mc-dark-900 text-white">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <TopBar />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6" style={{ background: 'linear-gradient(135deg, #0a0a0f 0%, #12121a 50%, #0f0f1a 100%)' }}>
          <div className="page-enter max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: -1 }}>
        <div className="absolute top-20 right-20 w-96 h-96 rounded-full blur-[120px]" style={{ background: 'rgba(108, 92, 231, 0.05)' }} />
        <div className="absolute bottom-20 left-80 w-64 h-64 rounded-full blur-[100px]" style={{ background: 'rgba(0, 214, 126, 0.05)' }} />
      </div>
    </div>
  );
}
