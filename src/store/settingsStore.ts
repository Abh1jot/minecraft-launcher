/**
 * Settings Store (Zustand)
 * Manages launcher settings state.
 */

import { create } from 'zustand';

interface Settings {
    maxMemory: number;
    minMemory: number;
    javaPath: string;
    gameDirectory: string;
    jvmArgs: string[];
    theme: 'dark' | 'light';
    showSnapshots: boolean;
    closeOnLaunch: boolean;
    autoUpdate: boolean;
    downloadConcurrency: number;
    resolution: { width: number; height: number; fullscreen: boolean };
}

interface SettingsState {
    settings: Settings;
    isLoading: boolean;

    loadSettings: () => Promise<void>;
    updateSettings: (partial: Partial<Settings>) => Promise<void>;
    selectJavaPath: () => Promise<void>;
    selectGameDirectory: () => Promise<void>;
}

const DEFAULT_SETTINGS: Settings = {
    maxMemory: 4096,
    minMemory: 512,
    javaPath: 'java',
    gameDirectory: '',
    jvmArgs: ['-XX:+UseG1GC', '-XX:+ParallelRefProcEnabled', '-XX:MaxGCPauseMillis=200'],
    theme: 'dark',
    showSnapshots: false,
    closeOnLaunch: false,
    autoUpdate: true,
    downloadConcurrency: 5,
    resolution: { width: 854, height: 480, fullscreen: false },
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
    settings: DEFAULT_SETTINGS,
    isLoading: false,

    loadSettings: async () => {
        set({ isLoading: true });
        try {
            const settings = await window.electronAPI.config.getSettings();
            set({ settings: { ...DEFAULT_SETTINGS, ...settings }, isLoading: false });
        } catch {
            set({ isLoading: false });
        }
    },

    updateSettings: async (partial: Partial<Settings>) => {
        const current = get().settings;
        const updated = { ...current, ...partial };
        set({ settings: updated });
        try {
            await window.electronAPI.config.updateSettings(partial);
        } catch (error) {
            console.error('Failed to save settings:', error);
        }
    },

    selectJavaPath: async () => {
        const filePath = await window.electronAPI.shell.selectFile([
            { name: 'Java Executable', extensions: ['exe', ''] },
        ]);
        if (filePath) {
            get().updateSettings({ javaPath: filePath });
        }
    },

    selectGameDirectory: async () => {
        const dirPath = await window.electronAPI.shell.selectDirectory();
        if (dirPath) {
            get().updateSettings({ gameDirectory: dirPath });
        }
    },
}));
