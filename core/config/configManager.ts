/**
 * Configuration Manager
 * Handles persistent storage of launcher settings, accounts, and profiles.
 * Uses a JSON file in the user's app data directory.
 * Lazy-initialized — does NOT call app.getPath() until init() is called.
 */

import { app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

export interface LauncherConfig {
    settings: {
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
    };
    accounts: Array<{
        type: 'offline' | 'microsoft';
        username: string;
        uuid: string;
        accessToken?: string;
        refreshToken?: string;
        expiresAt?: number;
    }>;
    activeAccountUuid: string | null;
    installedVersions: string[];
    profiles: Array<{
        id: string;
        name: string;
        version: string;
        type: string;
        gameDirectory: string;
        jvmArgs: string[];
        maxMemory: number;
        createdAt: string;
    }>;
    lastVersion: string | null;
}

function getDefaultConfig(appDataPath: string): LauncherConfig {
    return {
        settings: {
            maxMemory: 4096,
            minMemory: 512,
            javaPath: 'java',
            gameDirectory: path.join(appDataPath, '.minecraft'),
            jvmArgs: ['-XX:+UseG1GC', '-XX:+ParallelRefProcEnabled', '-XX:MaxGCPauseMillis=200'],
            theme: 'dark',
            showSnapshots: false,
            closeOnLaunch: false,
            autoUpdate: true,
            downloadConcurrency: 5,
            resolution: { width: 854, height: 480, fullscreen: false },
        },
        accounts: [],
        activeAccountUuid: null,
        installedVersions: [],
        profiles: [],
        lastVersion: null,
    };
}

class ConfigManager {
    private configPath: string = '';
    private config: LauncherConfig | null = null;
    private defaultConfig: LauncherConfig | null = null;
    private initialized = false;

    /** Must be called after app.whenReady() */
    init(): void {
        if (this.initialized) return;
        const appDataPath = app.getPath('userData');
        this.configPath = path.join(appDataPath, 'config.json');
        this.defaultConfig = getDefaultConfig(appDataPath);
        this.config = this.load();
        this.initialized = true;
    }

    private ensureInit(): void {
        if (!this.initialized) {
            this.init();
        }
    }

    /** Load config from disk or create default */
    private load(): LauncherConfig {
        try {
            if (fs.existsSync(this.configPath)) {
                const raw = fs.readFileSync(this.configPath, 'utf-8');
                const parsed = JSON.parse(raw);
                return { ...this.defaultConfig!, ...parsed, settings: { ...this.defaultConfig!.settings, ...(parsed.settings || {}) } };
            }
        } catch (error) {
            console.error('[ConfigManager] Failed to load config:', error);
        }
        this.save(this.defaultConfig!);
        return { ...this.defaultConfig! };
    }

    /** Save config to disk */
    private save(config?: LauncherConfig): void {
        const data = config || this.config;
        if (!data) return;
        try {
            const dir = path.dirname(this.configPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(this.configPath, JSON.stringify(data, null, 2), 'utf-8');
        } catch (error) {
            console.error('[ConfigManager] Failed to save config:', error);
        }
    }

    getConfig(): LauncherConfig {
        this.ensureInit();
        return { ...this.config! };
    }

    getSettings() {
        this.ensureInit();
        return { ...this.config!.settings };
    }

    updateSettings(partial: Partial<LauncherConfig['settings']>): void {
        this.ensureInit();
        this.config!.settings = { ...this.config!.settings, ...partial };
        this.save();
    }

    getAccounts() {
        this.ensureInit();
        return [...this.config!.accounts];
    }

    addAccount(account: LauncherConfig['accounts'][0]): void {
        this.ensureInit();
        const existing = this.config!.accounts.findIndex(a => a.uuid === account.uuid);
        if (existing >= 0) {
            this.config!.accounts[existing] = account;
        } else {
            this.config!.accounts.push(account);
        }
        this.save();
    }

    removeAccount(uuid: string): void {
        this.ensureInit();
        this.config!.accounts = this.config!.accounts.filter(a => a.uuid !== uuid);
        if (this.config!.activeAccountUuid === uuid) {
            this.config!.activeAccountUuid = this.config!.accounts[0]?.uuid || null;
        }
        this.save();
    }

    setActiveAccount(uuid: string): void {
        this.ensureInit();
        this.config!.activeAccountUuid = uuid;
        this.save();
    }

    getActiveAccount() {
        this.ensureInit();
        return this.config!.accounts.find(a => a.uuid === this.config!.activeAccountUuid) || null;
    }

    addInstalledVersion(versionId: string): void {
        this.ensureInit();
        if (!this.config!.installedVersions.includes(versionId)) {
            this.config!.installedVersions.push(versionId);
            this.save();
        }
    }

    getInstalledVersions(): string[] {
        this.ensureInit();
        return [...this.config!.installedVersions];
    }

    setLastVersion(version: string): void {
        this.ensureInit();
        this.config!.lastVersion = version;
        this.save();
    }

    getLastVersion(): string | null {
        this.ensureInit();
        return this.config!.lastVersion;
    }

    getGameDirectory(): string {
        this.ensureInit();
        return this.config!.settings.gameDirectory || this.defaultConfig!.settings.gameDirectory;
    }
}

export const configManager = new ConfigManager();
export default configManager;
