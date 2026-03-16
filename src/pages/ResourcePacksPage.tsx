/**
 * Resource Packs Page
 * Browse and install resource packs from Modrinth.
 */

import { useEffect, useState } from 'react';
import { searchResourcePacks, getProjectVersions } from '../api/modrinth';
import type { ModrinthProject, ModrinthVersion } from '../types/mods';
import {
    HiPhoto,
    HiMagnifyingGlass,
    HiArrowDownTray,
    HiTrash,
    HiArrowPath,
} from 'react-icons/hi2';

export default function ResourcePacksPage() {
    const [searchResults, setSearchResults] = useState<ModrinthProject[]>([]);
    const [installedPacks, setInstalledPacks] = useState<any[]>([]);
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [installing, setInstalling] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'browse' | 'installed'>('browse');

    useEffect(() => { loadInstalled(); }, []);

    const loadInstalled = async () => {
        try {
            const packs = await window.electronAPI?.resourcePacks.list();
            setInstalledPacks(packs || []);
        } catch { /* ignore */ }
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        setIsSearching(true);
        try {
            const result = await searchResourcePacks(query);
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
                await window.electronAPI?.resourcePacks.install(file.url, file.filename);
                loadInstalled();
            }
        } catch { /* ignore */ }
        setInstalling(null);
    };

    const handleRemove = async (fileName: string) => {
        await window.electronAPI?.resourcePacks.remove(fileName);
        loadInstalled();
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-display font-bold text-white">Resource Packs</h1>
                <p className="text-mc-text-secondary mt-1">Browse and install resource packs</p>
            </div>

            <div className="flex gap-2">
                <button onClick={() => setActiveTab('browse')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'browse' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'}`}>
                    Browse
                </button>
                <button onClick={() => setActiveTab('installed')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'installed' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'}`}>
                    Installed ({installedPacks.length})
                </button>
            </div>

            {activeTab === 'browse' ? (
                <>
                    <form onSubmit={handleSearch} className="flex gap-3">
                        <div className="relative flex-1">
                            <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-mc-text-muted" />
                            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resource packs..." className="input-field pl-12" />
                        </div>
                        <button type="submit" className="btn-accent" disabled={isSearching}>
                            {isSearching ? <HiArrowPath className="w-5 h-5 animate-spin" /> : 'Search'}
                        </button>
                    </form>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {searchResults.map((pack) => (
                            <div key={pack.project_id} className="glass-panel-hover p-5 space-y-3">
                                <div className="flex items-start gap-4">
                                    {pack.icon_url ? (
                                        <img src={pack.icon_url} alt={pack.title} className="w-12 h-12 rounded-xl object-cover" />
                                    ) : (
                                        <div className="w-12 h-12 rounded-xl bg-mc-green/20 flex items-center justify-center">
                                            <HiPhoto className="w-6 h-6 text-mc-green-light" />
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-white truncate">{pack.title}</h3>
                                        <p className="text-xs text-mc-text-muted">by {pack.author}</p>
                                    </div>
                                </div>
                                <p className="text-sm text-mc-text-secondary line-clamp-2">{pack.description}</p>
                                <div className="flex justify-end">
                                    <button onClick={() => handleInstall(pack)} disabled={installing === pack.project_id}
                                        className="btn-ghost flex items-center gap-1 text-mc-green">
                                        {installing === pack.project_id ? <HiArrowPath className="w-4 h-4 animate-spin" /> : <HiArrowDownTray className="w-4 h-4" />}
                                        Install
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="space-y-3">
                    {installedPacks.length === 0 ? (
                        <div className="text-center py-16 text-mc-text-muted">
                            <HiPhoto className="w-16 h-16 mx-auto mb-4 opacity-20" />
                            <p>No resource packs installed</p>
                        </div>
                    ) : (
                        installedPacks.map((p: any) => (
                            <div key={p.fileName} className="glass-panel p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-mc-green/20 flex items-center justify-center">
                                        <HiPhoto className="w-5 h-5 text-mc-green-light" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{p.name}</p>
                                        <p className="text-xs text-mc-text-muted">{p.fileName}</p>
                                    </div>
                                </div>
                                <button onClick={() => handleRemove(p.fileName)} className="btn-ghost text-mc-red flex items-center gap-1">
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
