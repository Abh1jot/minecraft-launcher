/**
 * Download Store (Zustand)
 * Tracks download progress across the app.
 */

import { create } from 'zustand';

interface DownloadTask {
    id: string;
    fileName: string;
    progress: number;
    status: 'queued' | 'downloading' | 'completed' | 'failed';
    speed: number;
    error?: string;
}

interface DownloadState {
    tasks: DownloadTask[];
    isDownloading: boolean;

    addTask: (task: DownloadTask) => void;
    updateTask: (id: string, updates: Partial<DownloadTask>) => void;
    removeTask: (id: string) => void;
    clearCompleted: () => void;
}

export const useDownloadStore = create<DownloadState>((set, get) => ({
    tasks: [],
    isDownloading: false,

    addTask: (task: DownloadTask) => {
        set((state) => ({
            tasks: [...state.tasks, task],
            isDownloading: true,
        }));
    },

    updateTask: (id: string, updates: Partial<DownloadTask>) => {
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
            isDownloading: state.tasks.some(
                (t) => t.id === id
                    ? (updates.status || t.status) === 'downloading'
                    : t.status === 'downloading'
            ),
        }));
    },

    removeTask: (id: string) => {
        set((state) => ({
            tasks: state.tasks.filter((t) => t.id !== id),
        }));
    },

    clearCompleted: () => {
        set((state) => ({
            tasks: state.tasks.filter((t) => t.status !== 'completed'),
        }));
    },
}));
