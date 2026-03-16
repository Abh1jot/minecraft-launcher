/**
 * Mods Page
 * Browse and install mods from Modrinth, manage installed mods.
 */

import { useEffect, useState } from 'react';
import { useModsStore } from '../store/modsStore';
import {
    HiMagnifyingGlass,
    HiPuzzlePiece,
    HiArrowDownTray,
    HiTrash,
    HiArrowPath,
    HiArrowTopRightOnSquare,
} from 'react-icons/hi2';
import type { ModrinthProject, ModrinthVersion } from '../types/mods';
import { getProjectVersions } from '../api/modrinth';

export default function ModsPage() {
    const { searchResults, installedMods, searchQuery, isSearching, search, loadInstalled, installMod, removeMod, setSearchQuery } = useModsStore();
    const [activeTab, setActiveTab] = useState<'browse' | 'installed'>('browse');
    const [installing, setInstalling] = useState<string | null>(null);

    useEffect(() => {
        loadInstalled();
        if (searchQuery) search(searchQuery);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) search(searchQuery);
    };

    const handleInstall = async (project: ModrinthProject) => {
        setInstalling(project.project_id);
        try {
            const versions: ModrinthVersion[] = await getProjectVersions(project.project_id);
            if (versions.length > 0 && versions[0].files.length > 0) {
                const file = versions[0].files.find((f) => f.primary) || versions[0].files[0];
                await installMod(file.url, file.filename);
            }
        } catch (err) {
            console.error('Failed to install mod:', err);
        }
        setInstalling(null);
    };

    const formatDownloads = (n: number): string => {
        if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
        if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
        return String(n);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-display font-bold text-white">Mods</h1>
                    <p className="text-mc-text-secondary mt-1">Browse and install mods from Modrinth</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
                <button
                    onClick={() => setActiveTab('browse')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'browse' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'
                        }`}
                >
                    Browse Mods
                </button>
                <button
                    onClick={() => setActiveTab('installed')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'installed' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'
                        }`}
                >
                    Installed ({installedMods.length})
                </button>
            </div>

            {activeTab === 'browse' ? (
                <>
                    {/* Search */}
                    <form onSubmit={handleSearch} className="flex gap-3">
                        <div className="relative flex-1">
                            <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-mc-text-muted" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search mods on Modrinth..."
                                className="input-field pl-12"
                            />
                        </div>
                        <button type="submit" className="btn-accent" disabled={isSearching}>
                            {isSearching ? <HiArrowPath className="w-5 h-5 animate-spin" /> : 'Search'}
                        </button>
                    </form>

                    {/* Results */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {searchResults.map((mod) => (
                            <div key={mod.project_id} className="glass-panel-hover p-5 space-y-3">
                                <div className="flex items-start gap-4">
                                    {mod.icon_url ? (
                                        <img src={mod.icon_url} alt={mod.title} className="w-12 h-12 rounded-xl object-cover" />
                                    ) : (
                                        <div className="w-12 h-12 rounded-xl bg-mc-accent/20 flex items-center justify-center">
                                            <HiPuzzlePiece className="w-6 h-6 text-mc-accent-light" />
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-white truncate">{mod.title}</h3>
                                        <p className="text-xs text-mc-text-muted mt-0.5">by {mod.author}</p>
                                    </div>
                                </div>
                                <p className="text-sm text-mc-text-secondary line-clamp-2">{mod.description}</p>
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-2">
                                        <span className="tag-accent">{formatDownloads(mod.downloads)} downloads</span>
                                        {mod.categories.slice(0, 2).map((cat) => (
                                            <span key={cat} className="tag bg-white/5 text-mc-text-muted">{cat}</span>
                                        ))}
                                    </div>
                                    <button
                                        onClick={() => handleInstall(mod)}
                                        disabled={installing === mod.project_id}
                                        className="btn-ghost flex items-center gap-1 text-mc-green"
                                    >
                                        {installing === mod.project_id ? (
                                            <HiArrowPath className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <HiArrowDownTray className="w-4 h-4" />
                                        )}
                                        Install
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {searchResults.length === 0 && searchQuery && !isSearching && (
                        <div className="text-center py-12 text-mc-text-muted">
                            <HiPuzzlePiece className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p>No mods found for "{searchQuery}"</p>
                        </div>
                    )}
                </>
            ) : (
                /* Installed Mods */
                <div className="space-y-3">
                    {installedMods.length === 0 ? (
                        <div className="text-center py-12 text-mc-text-muted">
                            <HiPuzzlePiece className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p>No mods installed yet</p>
                            <p className="text-sm mt-1">Browse mods to get started!</p>
                        </div>
                    ) : (
                        installedMods.map((mod: any) => (
                            <div key={mod.fileName} className="glass-panel p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-mc-accent/20 flex items-center justify-center">
                                        <HiPuzzlePiece className="w-5 h-5 text-mc-accent-light" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{mod.fileName}</p>
                                        <p className="text-xs text-mc-text-muted">{(mod.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeMod(mod.fileName)}
                                    className="btn-ghost text-mc-red flex items-center gap-1"
                                >
                                    <HiTrash className="w-4 h-4" />
                                    Remove
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
