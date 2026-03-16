/**
 * Modpacks Page
 * Create, manage, and install modpack profiles.
 */

import { useEffect, useState } from 'react';
import { HiCube, HiPlus, HiTrash, HiPuzzlePiece } from 'react-icons/hi2';

interface ModpackProfile {
    id: string;
    name: string;
    version: string;
    mcVersion: string;
    loader: string;
    description: string;
    createdAt: string;
    mods: string[];
}

export default function ModpacksPage() {
    const [modpacks, setModpacks] = useState<ModpackProfile[]>([]);
    const [showCreate, setShowCreate] = useState(false);
    const [newName, setNewName] = useState('');
    const [newMcVersion, setNewMcVersion] = useState('1.20.4');
    const [newLoader, setNewLoader] = useState('fabric');

    useEffect(() => {
        loadModpacks();
    }, []);

    const loadModpacks = async () => {
        try {
            const packs = await window.electronAPI?.modpacks.list();
            setModpacks(packs || []);
        } catch { /* ignore */ }
    };

    const handleCreate = async () => {
        if (!newName.trim()) return;
        try {
            await window.electronAPI?.modpacks.create(newName, newMcVersion, newLoader);
            setNewName('');
            setShowCreate(false);
            loadModpacks();
        } catch { /* ignore */ }
    };

    const handleDelete = async (id: string) => {
        try {
            await window.electronAPI?.modpacks.delete(id);
            loadModpacks();
        } catch { /* ignore */ }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-display font-bold text-white">Modpacks</h1>
                    <p className="text-mc-text-secondary mt-1">Create and manage modpack profiles</p>
                </div>
                <button onClick={() => setShowCreate(!showCreate)} className="btn-accent flex items-center gap-2">
                    <HiPlus className="w-5 h-5" />
                    New Modpack
                </button>
            </div>

            {/* Create Form */}
            {showCreate && (
                <div className="glass-panel p-6 space-y-4 animate-fade-in">
                    <h2 className="text-lg font-semibold text-white">Create New Modpack</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="text-sm text-mc-text-secondary mb-1 block">Name</label>
                            <input
                                type="text"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className="input-field"
                                placeholder="My Modpack"
                            />
                        </div>
                        <div>
                            <label className="text-sm text-mc-text-secondary mb-1 block">MC Version</label>
                            <input
                                type="text"
                                value={newMcVersion}
                                onChange={(e) => setNewMcVersion(e.target.value)}
                                className="input-field"
                                placeholder="1.20.4"
                            />
                        </div>
                        <div>
                            <label className="text-sm text-mc-text-secondary mb-1 block">Loader</label>
                            <select
                                value={newLoader}
                                onChange={(e) => setNewLoader(e.target.value)}
                                className="input-field"
                            >
                                <option value="fabric">Fabric</option>
                                <option value="forge">Forge</option>
                                <option value="quilt">Quilt</option>
                                <option value="neoforge">NeoForge</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={handleCreate} className="btn-accent">Create</button>
                        <button onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button>
                    </div>
                </div>
            )}

            {/* Modpack List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {modpacks.map((pack) => (
                    <div key={pack.id} className="glass-panel-hover p-5 space-y-3">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-mc-accent/20 flex items-center justify-center">
                                    <HiCube className="w-6 h-6 text-mc-accent-light" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">{pack.name}</h3>
                                    <p className="text-xs text-mc-text-muted">
                                        {pack.mcVersion} · {pack.loader}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => handleDelete(pack.id)} className="text-mc-text-muted hover:text-mc-red transition-colors">
                                <HiTrash className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-mc-text-secondary">
                            <HiPuzzlePiece className="w-4 h-4" />
                            <span>{pack.mods.length} mods</span>
                            <span className="text-mc-text-muted">· Created {new Date(pack.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                ))}
            </div>

            {modpacks.length === 0 && !showCreate && (
                <div className="text-center py-16 text-mc-text-muted">
                    <HiCube className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p className="text-lg">No modpacks yet</p>
                    <p className="text-sm mt-1">Create your first modpack to get started</p>
                </div>
            )}
        </div>
    );
}
