/**
 * Sidebar Component
 * Left navigation with glassmorphism styling, icons, and active state indicators.
 */

import { NavLink } from 'react-router-dom';
import {
    HiHome,
    HiPlay,
    HiPuzzlePiece,
    HiCube,
    HiGlobeAlt,
    HiSparkles,
    HiPhoto,
    HiPaintBrush,
    HiCog6Tooth,
    HiUserCircle,
} from 'react-icons/hi2';

const navItems = [
    { path: '/', label: 'Home', icon: HiHome },
    { path: '/play', label: 'Play', icon: HiPlay },
    { path: '/mods', label: 'Mods', icon: HiPuzzlePiece },
    { path: '/modpacks', label: 'Modpacks', icon: HiCube },
    { path: '/worlds', label: 'Worlds', icon: HiGlobeAlt },
    { path: '/shaders', label: 'Shaders', icon: HiSparkles },
    { path: '/resource-packs', label: 'Resource Packs', icon: HiPhoto },
    { path: '/cosmetics', label: 'Cosmetics', icon: HiPaintBrush },
];

const bottomItems = [
    { path: '/settings', label: 'Settings', icon: HiCog6Tooth },
    { path: '/accounts', label: 'Accounts', icon: HiUserCircle },
];

export default function Sidebar() {
    return (
        <aside className="w-64 h-full flex flex-col bg-mc-dark-800/40 backdrop-blur-xl border-r border-white/5">
            {/* Logo */}
            <div className="p-6 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-gradient flex items-center justify-center shadow-glow-accent">
                        <span className="text-white font-bold text-lg">⛏</span>
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-lg text-white">MC Launcher</h1>
                        <p className="text-xs text-mc-text-muted">v1.0.0</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
                <p className="px-4 py-2 text-xs font-semibold text-mc-text-muted uppercase tracking-wider">
                    Menu
                </p>
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        className={({ isActive }) =>
                            `sidebar-item ${isActive ? 'active' : ''}`
                        }
                    >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        <span className="text-sm font-medium">{item.label}</span>
                    </NavLink>
                ))}

                <div className="my-4 mx-4 border-t border-white/5" />

                <p className="px-4 py-2 text-xs font-semibold text-mc-text-muted uppercase tracking-wider">
                    System
                </p>
                {bottomItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `sidebar-item ${isActive ? 'active' : ''}`
                        }
                    >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        <span className="text-sm font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Bottom Status */}
            <div className="p-4 border-t border-white/5">
                <div className="glass-panel p-3">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-mc-green animate-pulse" />
                        <span className="text-xs text-mc-text-secondary">Ready to play</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
