/**
 * Version Store (Zustand)
 * Manages Minecraft version state.
 */

import { create } from 'zustand';

interface VersionInfo {
    id: string;
    type: string;
    releaseTime: string;
}

interface VersionState {
    versions: VersionInfo[];
    installedVersions: string[];
    selectedVersion: string | null;
    latestRelease: string | null;
    isLoading: boolean;
    error: string | null;

    loadVersions: (includeSnapshots?: boolean) => Promise<void>;
    loadInstalledVersions: () => Promise<void>;
    setSelectedVersion: (version: string) => void;
    isInstalled: (versionId: string) => boolean;
}

export const useVersionStore = create<VersionState>((set, get) => ({
    versions: [],
    installedVersions: [],
    selectedVersion: null,
    latestRelease: null,
    isLoading: false,
    error: null,

    loadVersions: async (includeSnapshots = false) => {
        set({ isLoading: true, error: null });
        try {
            const [versions, latest, installed] = await Promise.all([
                window.electronAPI.versions.getAll(includeSnapshots),
                window.electronAPI.versions.getLatest(),
                window.electronAPI.versions.getInstalled(),
            ]);
            set({
                versions,
                latestRelease: latest,
                installedVersions: installed,
                selectedVersion: get().selectedVersion || latest,
                isLoading: false,
            });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    loadInstalledVersions: async () => {
        try {
            const installed = await window.electronAPI.versions.getInstalled();
            set({ installedVersions: installed });
        } catch { /* ignore */ }
    },

    setSelectedVersion: (version: string) => set({ selectedVersion: version }),

    isInstalled: (versionId: string) => get().installedVersions.includes(versionId),
}));
