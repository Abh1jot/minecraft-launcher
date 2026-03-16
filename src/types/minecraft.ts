// Minecraft version and launch types

export interface VersionManifest {
    latest: {
        release: string;
        snapshot: string;
    };
    versions: VersionInfo[];
}

export interface VersionInfo {
    id: string;
    type: 'release' | 'snapshot' | 'old_beta' | 'old_alpha';
    url: string;
    time: string;
    releaseTime: string;
    sha1: string;
    complianceLevel: number;
}

export interface InstalledVersion {
    id: string;
    type: string;
    path: string;
    installedAt: string;
    lastPlayed?: string;
    size?: number;
}

export interface LaunchOptions {
    version: string;
    username: string;
    uuid: string;
    accessToken: string;
    javaPath: string;
    gameDirectory: string;
    maxMemory: number;
    minMemory: number;
    jvmArgs: string[];
    resolution?: {
        width: number;
        height: number;
    };
}

export interface LaunchProgress {
    stage: 'preparing' | 'downloading' | 'extracting' | 'launching' | 'running' | 'error';
    message: string;
    progress: number;
    total: number;
}

export interface GameProfile {
    id: string;
    name: string;
    version: string;
    type: 'vanilla' | 'forge' | 'fabric' | 'modpack';
    gameDirectory: string;
    jvmArgs: string[];
    maxMemory: number;
    createdAt: string;
    lastPlayed?: string;
    icon?: string;
}
