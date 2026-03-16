// Settings and configuration types

export interface LauncherSettings {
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
    language: string;
    resolution: {
        width: number;
        height: number;
        fullscreen: boolean;
    };
}

export interface DownloadTask {
    id: string;
    url: string;
    destination: string;
    fileName: string;
    totalSize: number;
    downloadedSize: number;
    status: 'queued' | 'downloading' | 'completed' | 'failed' | 'paused';
    retryCount: number;
    error?: string;
}

export interface DownloadProgress {
    taskId: string;
    downloaded: number;
    total: number;
    speed: number;
    percentage: number;
}

export interface WorldInfo {
    name: string;
    path: string;
    lastPlayed: string;
    size: number;
    gameMode: string;
    version?: string;
    icon?: string;
}

export interface ResourcePack {
    name: string;
    description: string;
    path: string;
    icon?: string;
    format: number;
    installedAt: string;
}

export interface Shader {
    name: string;
    path: string;
    fileName: string;
    installedAt: string;
}

export interface CosmeticItem {
    id: string;
    type: 'cape' | 'wings' | 'skin';
    name: string;
    description: string;
    imageUrl: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    equipped: boolean;
}

export interface LauncherUpdate {
    version: string;
    downloadUrl: string;
    changelog: string;
    mandatory: boolean;
    releaseDate: string;
}
