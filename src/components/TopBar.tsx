/**
 * TopBar Component
 * Custom titlebar with user profile area and window controls.
 */

import { useAuthStore } from '../store/authStore';
import { HiMinus, HiSquare2Stack, HiXMark, HiUserCircle } from 'react-icons/hi2';

export default function TopBar() {
  const { activeAccount } = useAuthStore();

  const handleMinimize = () => {
    try { window.electronAPI?.window.minimize(); } catch {}
  };
  const handleMaximize = () => {
    try { window.electronAPI?.window.maximize(); } catch {}
  };
  const handleClose = () => {
    try { window.electronAPI?.window.close(); } catch {}
  };

  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-white/5 drag-region" style={{ background: 'rgba(10, 10, 15, 0.6)', backdropFilter: 'blur(4px)' }}>
      {/* Left: Page breadcrumb area */}
      <div className="flex items-center gap-2 no-drag">
        <div className="w-1.5 h-1.5 rounded-full pulse-glow" style={{ background: '#6c5ce7' }} />
        <span className="text-xs font-medium" style={{ color: '#666' }}>MC Launcher</span>
      </div>

      {/* Center: Spacer for drag */}
      <div className="flex-1" />

      {/* Right: User & Window Controls */}
      <div className="flex items-center gap-3 no-drag">
        {/* User Info */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <HiUserCircle className="w-5 h-5" style={{ color: '#a29bfe' }} />
          <span className="text-xs font-medium text-white">
            {activeAccount?.username || 'Not logged in'}
          </span>
          {activeAccount && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium" style={{ background: 'rgba(108,92,231,0.2)', color: '#a29bfe' }}>
              {activeAccount.type === 'microsoft' ? 'MS' : 'Offline'}
            </span>
          )}
        </div>

        {/* Window Controls */}
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={handleMinimize}
            className="p-1.5 rounded-md transition-colors hover:bg-white/10"
            style={{ color: '#666' }}
          >
            <HiMinus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleMaximize}
            className="p-1.5 rounded-md transition-colors hover:bg-white/10"
            style={{ color: '#666' }}
          >
            <HiSquare2Stack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-md transition-colors hover:bg-red-500/10"
            style={{ color: '#666' }}
          >
            <HiXMark className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
