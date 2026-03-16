/**
 * Shaders Page
 * Browse, install, and manage shader packs.
 */

import { useEffect, useState } from 'react';
import { searchShaders } from '../api/modrinth';
import { getProjectVersions } from '../api/modrinth';
import type { ModrinthProject, ModrinthVersion } from '../types/mods';
import {
    HiSparkles,
    HiMagnifyingGlass,
    HiArrowDownTray,
    HiTrash,
    HiArrowPath,
} from 'react-icons/hi2';

export default function ShadersPage() {
    const [searchResults, setSearchResults] = useState<ModrinthProject[]>([]);
    const [installedShaders, setInstalledShaders] = useState<any[]>([]);
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [installing, setInstalling] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'browse' | 'installed'>('browse');

    useEffect(() => {
        loadInstalled();
    }, []);

    const loadInstalled = async () => {
        try {
            const shaders = await window.electronAPI?.shaders.list();
            setInstalledShaders(shaders || []);
        } catch { /* ignore */ }
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        setIsSearching(true);
        try {
            const result = await searchShaders(query);
            setSearchResults(result.hits);
        } catch { /* ignore */ }
        setIsSearching(false);
    };

    const handleInstall = async (project: ModrinthProject) => {
        setInstalling(project.project_id);
        try {
            const versions: ModrinthVersion[] = await getProjectVersions(project.project_id);
            if (versions.length > 0 && versions[0].files.length > 0) {
                const file = versions[0].files.find(f => f.primary) || versions[0].files[0];
                await window.electronAPI?.shaders.install(file.url, file.filename);
                loadInstalled();
            }
        } catch { /* ignore */ }
        setInstalling(null);
    };

    const handleRemove = async (fileName: string) => {
        await window.electronAPI?.shaders.remove(fileName);
        loadInstalled();
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-display font-bold text-white">Shaders</h1>
                <p className="text-mc-text-secondary mt-1">Browse and install shader packs</p>
            </div>

            <div className="flex gap-2">
                <button onClick={() => setActiveTab('browse')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'browse' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'}`}>
                    Browse
                </button>
                <button onClick={() => setActiveTab('installed')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'installed' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'}`}>
                    Installed ({installedShaders.length})
                </button>
            </div>

            {activeTab === 'browse' ? (
                <>
                    <form onSubmit={handleSearch} className="flex gap-3">
                        <div className="relative flex-1">
                            <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-mc-text-muted" />
                            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search shaders..." className="input-field pl-12" />
                        </div>
                        <button type="submit" className="btn-accent" disabled={isSearching}>
                            {isSearching ? <HiArrowPath className="w-5 h-5 animate-spin" /> : 'Search'}
                        </button>
                    </form>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {searchResults.map((shader) => (
                            <div key={shader.project_id} className="glass-panel-hover p-5 space-y-3">
                                <div className="flex items-start gap-4">
                                    {shader.icon_url ? (
                                        <img src={shader.icon_url} alt={shader.title} className="w-12 h-12 rounded-xl object-cover" />
                                    ) : (
                                        <div className="w-12 h-12 rounded-xl bg-mc-gold/20 flex items-center justify-center">
                                            <HiSparkles className="w-6 h-6 text-mc-gold-light" />
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-white truncate">{shader.title}</h3>
                                        <p className="text-xs text-mc-text-muted">by {shader.author}</p>
                                    </div>
                                </div>
                                <p className="text-sm text-mc-text-secondary line-clamp-2">{shader.description}</p>
                                <div className="flex justify-end">
                                    <button onClick={() => handleInstall(shader)} disabled={installing === shader.project_id}
                                        className="btn-ghost flex items-center gap-1 text-mc-green">
                                        {installing === shader.project_id ? <HiArrowPath className="w-4 h-4 animate-spin" /> : <HiArrowDownTray className="w-4 h-4" />}
                                        Install
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="space-y-3">
                    {installedShaders.length === 0 ? (
                        <div className="text-center py-16 text-mc-text-muted">
                            <HiSparkles className="w-16 h-16 mx-auto mb-4 opacity-20" />
                            <p>No shaders installed</p>
                        </div>
                    ) : (
                        installedShaders.map((s: any) => (
                            <div key={s.fileName} className="glass-panel p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-mc-gold/20 flex items-center justify-center">
                                        <HiSparkles className="w-5 h-5 text-mc-gold-light" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{s.name}</p>
                                        <p className="text-xs text-mc-text-muted">{s.fileName}</p>
                                    </div>
                                </div>
                                <button onClick={() => handleRemove(s.fileName)} className="btn-ghost text-mc-red flex items-center gap-1">
                                    <HiTrash className="w-4 h-4" /> Remove
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
