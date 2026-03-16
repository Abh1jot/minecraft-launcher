/**
 * Auth Store (Zustand)
 * Manages authentication state across the app.
 */

import { create } from 'zustand';

interface Account {
    type: 'offline' | 'microsoft';
    username: string;
    uuid: string;
    accessToken?: string;
}

interface AuthState {
    accounts: Account[];
    activeAccount: Account | null;
    isLoading: boolean;
    error: string | null;

    loadAccounts: () => Promise<void>;
    loginOffline: (username: string) => Promise<void>;
    loginMicrosoft: () => Promise<void>;
    switchAccount: (uuid: string) => Promise<void>;
    removeAccount: (uuid: string) => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    accounts: [],
    activeAccount: null,
    isLoading: false,
    error: null,

    loadAccounts: async () => {
        try {
            const accounts = await window.electronAPI.auth.getAccounts();
            const active = await window.electronAPI.auth.getActiveAccount();
            set({ accounts, activeAccount: active });
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    loginOffline: async (username: string) => {
        set({ isLoading: true, error: null });
        try {
            const session = await window.electronAPI.auth.offlineLogin(username);
            const accounts = await window.electronAPI.auth.getAccounts();
            set({
                accounts,
                activeAccount: {
                    type: 'offline',
                    username: session.username,
                    uuid: session.uuid,
                    accessToken: session.accessToken,
                },
                isLoading: false,
            });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    loginMicrosoft: async () => {
        set({ isLoading: true, error: null });
        try {
            const session = await window.electronAPI.auth.microsoftLogin();
            const accounts = await window.electronAPI.auth.getAccounts();
            set({
                accounts,
                activeAccount: {
                    type: 'microsoft',
                    username: session.username,
                    uuid: session.uuid,
                    accessToken: session.accessToken,
                },
                isLoading: false,
            });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    switchAccount: async (uuid: string) => {
        try {
            await window.electronAPI.auth.setActiveAccount(uuid);
            const active = await window.electronAPI.auth.getActiveAccount();
            set({ activeAccount: active });
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    removeAccount: async (uuid: string) => {
        try {
            await window.electronAPI.auth.removeAccount(uuid);
            const accounts = await window.electronAPI.auth.getAccounts();
            const active = await window.electronAPI.auth.getActiveAccount();
            set({ accounts, activeAccount: active });
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    clearError: () => set({ error: null }),
}));
