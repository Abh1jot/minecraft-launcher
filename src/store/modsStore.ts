/**
 * Mods Store (Zustand)
 * Manages mod search results and installed mods state.
 */

import { create } from 'zustand';
import { searchMods } from '../api/modrinth';
import type { ModrinthProject } from '../types/mods';

interface ModsState {
    searchResults: ModrinthProject[];
    installedMods: any[];
    searchQuery: string;
    isSearching: boolean;
    isLoading: boolean;
    error: string | null;

    search: (query: string, gameVersion?: string) => Promise<void>;
    loadInstalled: () => Promise<void>;
    installMod: (url: string, fileName: string) => Promise<void>;
    removeMod: (fileName: string) => Promise<void>;
    setSearchQuery: (query: string) => void;
}

export const useModsStore = create<ModsState>((set, get) => ({
    searchResults: [],
    installedMods: [],
    searchQuery: '',
    isSearching: false,
    isLoading: false,
    error: null,

    search: async (query: string, gameVersion?: string) => {
        set({ isSearching: true, error: null, searchQuery: query });
        try {
            const result = await searchMods(query, gameVersion);
            set({ searchResults: result.hits, isSearching: false });
        } catch (error: any) {
            set({ error: error.message, isSearching: false });
        }
    },

    loadInstalled: async () => {
        set({ isLoading: true });
        try {
            const mods = await window.electronAPI.mods.list();
            set({ installedMods: mods, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    installMod: async (url: string, fileName: string) => {
        try {
            await window.electronAPI.mods.install(url, fileName);
            await get().loadInstalled();
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    removeMod: async (fileName: string) => {
        try {
            await window.electronAPI.mods.remove(fileName);
            await get().loadInstalled();
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    setSearchQuery: (query: string) => set({ searchQuery: query }),
}));
