/**
 * Home Page
 * Dashboard with news, play button, version selector, and system stats.
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVersionStore } from '../store/versionStore';
import { useAuthStore } from '../store/authStore';
import {
    HiPlay,
    HiNewspaper,
    HiCube,
    HiPuzzlePiece,
    HiCpuChip,
    HiArrowTrendingUp,
    HiRocketLaunch,
    HiChevronDown,
} from 'react-icons/hi2';

const NEWS_ITEMS = [
    {
        id: 1,
        title: 'Minecraft 1.21.5 Released!',
        description: 'The latest update brings new biomes, mobs, and blocks. Update now to explore the new content!',
        date: '2026-03-10',
        tag: 'Update',
        tagColor: 'tag-green',
    },
    {
        id: 2,
        title: 'Launcher v1.0 is Here',
        description: 'Our brand new launcher with mod support, cosmetics, and a beautiful new interface.',
        date: '2026-03-15',
        tag: 'Announcement',
        tagColor: 'tag-accent',
    },
    {
        id: 3,
        title: 'Modrinth Integration',
        description: 'Browse and install thousands of mods directly from the launcher. No more manual downloads!',
        date: '2026-03-12',
        tag: 'Feature',
        tagColor: 'tag-gold',
    },
];

export default function HomePage() {
    const navigate = useNavigate();
    const { versions, selectedVersion, latestRelease, loadVersions, setSelectedVersion } = useVersionStore();
    const { activeAccount } = useAuthStore();
    const [showVersionDropdown, setShowVersionDropdown] = useState(false);

    useEffect(() => {
        loadVersions();
    }, []);

    const displayVersions = versions.slice(0, 10);

    return (
        <div className="space-y-6">
            {/* Hero Section */}
            <div className="relative glass-panel p-8 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-mc-accent/10 to-mc-green/10 pointer-events-none" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-mc-accent/10 rounded-full blur-[100px]" />

                <div className="relative z-10 flex items-center justify-between">
                    <div className="space-y-4 max-w-xl">
                        <h1 className="text-4xl font-display font-bold text-white">
                            Welcome back,{' '}
                            <span className="text-gradient-accent">
                                {activeAccount?.username || 'Player'}
                            </span>
                        </h1>
                        <p className="text-mc-text-secondary text-lg">
                            Ready for your next adventure? Select a version and jump right in.
                        </p>

                        {/* Version Selector + Play */}
                        <div className="flex items-center gap-4 mt-6">
                            {/* Version Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowVersionDropdown(!showVersionDropdown)}
                                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-mc-dark-800/80 border border-white/10 text-mc-text-primary hover:border-mc-accent/30 transition-all"
                                >
                                    <HiCube className="w-4 h-4 text-mc-accent-light" />
                                    <span className="font-medium">{selectedVersion || latestRelease || 'Select Version'}</span>
                                    <HiChevronDown className="w-4 h-4 text-mc-text-muted" />
                                </button>

                                {showVersionDropdown && (
                                    <div className="absolute top-full mt-2 w-64 max-h-64 overflow-y-auto glass-panel p-2 z-50">
                                        {displayVersions.map((v: any) => (
                                            <button
                                                key={v.id}
                                                onClick={() => {
                                                    setSelectedVersion(v.id);
                                                    setShowVersionDropdown(false);
                                                }}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedVersion === v.id
                                                        ? 'bg-mc-accent/20 text-mc-accent-light'
                                                        : 'text-mc-text-secondary hover:bg-white/5 hover:text-mc-text-primary'
                                                    }`}
                                            >
                                                <span className="font-medium">{v.id}</span>
                                                <span className="ml-2 text-xs text-mc-text-muted">{v.type}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Play Button */}
                            <button
                                onClick={() => navigate('/play')}
                                className="btn-play flex items-center gap-3"
                            >
                                <HiPlay className="w-6 h-6" />
                                <span>PLAY</span>
                            </button>
                        </div>
                    </div>

                    {/* Decorative icon */}
                    <div className="hidden lg:block">
                        <div className="w-32 h-32 rounded-2xl bg-mc-accent/10 flex items-center justify-center animate-float">
                            <HiRocketLaunch className="w-16 h-16 text-mc-accent-light opacity-60" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-panel p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-mc-accent/20 flex items-center justify-center">
                        <HiPuzzlePiece className="w-6 h-6 text-mc-accent-light" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">0</p>
                        <p className="text-sm text-mc-text-muted">Installed Mods</p>
                    </div>
                </div>

                <div className="glass-panel p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-mc-green/20 flex items-center justify-center">
                        <HiCpuChip className="w-6 h-6 text-mc-green-light" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">4 GB</p>
                        <p className="text-sm text-mc-text-muted">RAM Allocated</p>
                    </div>
                </div>

                <div className="glass-panel p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-mc-gold/20 flex items-center justify-center">
                        <HiArrowTrendingUp className="w-6 h-6 text-mc-gold-light" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">{latestRelease || '...'}</p>
                        <p className="text-sm text-mc-text-muted">Latest Version</p>
                    </div>
                </div>
            </div>

            {/* News Section */}
            <div>
                <div className="flex items-center gap-2 mb-4">
                    <HiNewspaper className="w-5 h-5 text-mc-accent-light" />
                    <h2 className="text-xl font-display font-bold text-white">News & Updates</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {NEWS_ITEMS.map((item) => (
                        <div key={item.id} className="glass-panel-hover p-5 space-y-3 cursor-pointer">
                            <div className="flex items-center justify-between">
                                <span className={item.tagColor}>{item.tag}</span>
                                <span className="text-xs text-mc-text-muted">{item.date}</span>
                            </div>
                            <h3 className="font-semibold text-white">{item.title}</h3>
                            <p className="text-sm text-mc-text-secondary leading-relaxed">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
