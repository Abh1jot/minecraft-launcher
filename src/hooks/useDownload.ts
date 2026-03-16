/**
 * useDownload Hook
 * Provides download progress tracking for the UI.
 */

import { useDownloadStore } from '../store/downloadStore';

export function useDownload() {
    const { tasks, isDownloading, addTask, updateTask, removeTask, clearCompleted } = useDownloadStore();

    const totalProgress = tasks.length > 0
        ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / tasks.length)
        : 0;

    const activeCount = tasks.filter(t => t.status === 'downloading').length;
    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const failedCount = tasks.filter(t => t.status === 'failed').length;

    return {
        tasks,
        isDownloading,
        totalProgress,
        activeCount,
        completedCount,
        failedCount,
        addTask,
        updateTask,
        removeTask,
        clearCompleted,
    };
}
