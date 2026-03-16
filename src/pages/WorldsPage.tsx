/**
 * Worlds Page
 * World management: list, import, export, backup, and delete.
 */

import { useEffect, useState } from 'react';
import {
    HiGlobeAlt,
    HiFolderOpen,
    HiArrowDownTray,
    HiShieldCheck,
    HiTrash,
    HiArrowPath,
    HiDocumentArrowUp,
} from 'react-icons/hi2';

interface WorldInfo {
    name: string;
    path: string;
    size: number;
    lastModified: string;
    icon?: string;
}

export default function WorldsPage() {
    const [worlds, setWorlds] = useState<WorldInfo[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        loadWorlds();
    }, []);

    const loadWorlds = async () => {
        setIsLoading(true);
        try {
            const list = await window.electronAPI?.worlds.list();
            setWorlds(list || []);
        } catch { /* ignore */ }
        setIsLoading(false);
    };

    const handleBackup = async (name: string) => {
        try {
            const backupPath = await window.electronAPI?.worlds.backup(name);
            if (backupPath) {
                alert(`World backed up successfully!`);
            }
        } catch { /* ignore */ }
    };

    const handleDelete = async (name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) return;
        try {
            await window.electronAPI?.worlds.delete(name);
            loadWorlds();
        } catch { /* ignore */ }
    };

    const handleImport = async () => {
        try {
            await window.electronAPI?.worlds.import();
            loadWorlds();
        } catch { /* ignore */ }
    };

    const handleOpenFolder = () => {
        window.electronAPI?.worlds.openFolder();
    };

    const formatSize = (bytes: number): string => {
        if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`;
        if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
        if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${bytes} B`;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-display font-bold text-white">Worlds</h1>
                    <p className="text-mc-text-secondary mt-1">Manage your Minecraft worlds</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleImport} className="btn-ghost flex items-center gap-2">
                        <HiDocumentArrowUp className="w-4 h-4" />
                        Import
                    </button>
                    <button onClick={handleOpenFolder} className="btn-ghost flex items-center gap-2">
                        <HiFolderOpen className="w-4 h-4" />
                        Open Folder
                    </button>
                    <button onClick={loadWorlds} className="btn-ghost">
                        <HiArrowPath className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* World List */}
            <div className="space-y-3">
                {worlds.map((world) => (
                    <div key={world.name} className="glass-panel p-5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {world.icon ? (
                                <img src={world.icon} alt={world.name} className="w-14 h-14 rounded-xl object-cover" />
                            ) : (
                                <div className="w-14 h-14 rounded-xl bg-mc-green/20 flex items-center justify-center">
                                    <HiGlobeAlt className="w-7 h-7 text-mc-green-light" />
                                </div>
                            )}
                            <div>
                                <h3 className="font-semibold text-white text-lg">{world.name}</h3>
                                <div className="flex gap-3 mt-1 text-sm text-mc-text-muted">
                                    <span>{formatSize(world.size)}</span>
                                    <span>·</span>
                                    <span>Last played: {new Date(world.lastModified).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleBackup(world.name)}
                                className="btn-ghost flex items-center gap-1 text-mc-accent-light"
                                title="Backup"
                            >
                                <HiShieldCheck className="w-4 h-4" />
                                Backup
                            </button>
                            <button
                                onClick={() => handleDelete(world.name)}
                                className="btn-ghost flex items-center gap-1 text-mc-red"
                                title="Delete"
                            >
                                <HiTrash className="w-4 h-4" />
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {worlds.length === 0 && !isLoading && (
                <div className="text-center py-16 text-mc-text-muted">
                    <HiGlobeAlt className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p className="text-lg">No worlds found</p>
                    <p className="text-sm mt-1">Create a world in Minecraft or import one</p>
                </div>
            )}
        </div>
    );
}
