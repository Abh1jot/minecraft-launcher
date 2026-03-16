/**
 * Electron Main Process
 * Creates the application window and registers all IPC handlers.
 */

import { app, BrowserWindow, ipcMain, shell, dialog } from 'electron';
import * as path from 'path';
import configManager from '../core/config/configManager';
import versionManager from '../core/versions/versionManager';
import { createOfflineSession } from '../core/auth/offlineAuth';
import { fullMicrosoftAuth, refreshMicrosoftToken } from '../core/auth/microsoftAuth';
import minecraftLauncher from '../core/launcher/launchMinecraft';
import modManager from '../core/mods/modManager';
import modpackManager from '../core/modpacks/modpackManager';
import worldManager from '../core/worlds/worldManager';
import resourcePackManager from '../core/resourcepacks/resourcePackManager';
import shaderManager from '../core/shaders/shaderManager';
import javaManager from '../core/java/javaManager';

let mainWindow: BrowserWindow | null = null;

const DIST = path.join(__dirname, '../dist');
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1024,
        minHeight: 600,
        frame: false,
        backgroundColor: '#0a0a0f',
        icon: path.join(__dirname, '../public/icon.png'),
        show: false, // Don't show until content is ready
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,
        },
    });

    // Show window once content is painted (avoids white flash)
    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
    });

    if (VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(VITE_DEV_SERVER_URL);
        // Open DevTools in dev mode for debugging
        mainWindow.webContents.openDevTools({ mode: 'detach' });
    } else {
        mainWindow.loadFile(path.join(DIST, 'index.html'));
    }

    // Log any renderer errors to the main process console
    mainWindow.webContents.on('did-fail-load', (_e, errorCode, errorDescription) => {
        console.error('[MainWindow] Failed to load:', errorCode, errorDescription);
    });

    mainWindow.webContents.on('render-process-gone', (_e, details) => {
        console.error('[MainWindow] Renderer crashed:', details.reason);
    });

    mainWindow.webContents.on('console-message', (_e, level, message) => {
        const levelName = ['LOG', 'WARNING', 'ERROR'][level] || 'LOG';
        console.log(`[Renderer ${levelName}] ${message}`);
    });

    // Window controls IPC
    ipcMain.on('window:minimize', () => mainWindow?.minimize());
    ipcMain.on('window:maximize', () => {
        if (mainWindow?.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow?.maximize();
        }
    });
    ipcMain.on('window:close', () => mainWindow?.close());

    mainWindow.on('closed', () => { mainWindow = null; });
}

// ─── IPC Handlers ────────────────────────────────────────────────────────────

function registerIpcHandlers() {
    // === Config ===
    ipcMain.handle('config:get', () => configManager.getConfig());
    ipcMain.handle('config:getSettings', () => configManager.getSettings());
    ipcMain.handle('config:updateSettings', (_e, partial) => configManager.updateSettings(partial));
    ipcMain.handle('config:getGameDirectory', () => configManager.getGameDirectory());

    // === Auth ===
    ipcMain.handle('auth:offlineLogin', (_e, username: string) => {
        const session = createOfflineSession(username);
        configManager.addAccount({
            type: 'offline',
            username: session.username,
            uuid: session.uuid,
        });
        configManager.setActiveAccount(session.uuid);
        return session;
    });

    ipcMain.handle('auth:microsoftLogin', async () => {
        const session = await fullMicrosoftAuth((deviceCode) => {
            mainWindow?.webContents.send('auth:deviceCode', {
                userCode: deviceCode.user_code,
                verificationUri: deviceCode.verification_uri,
            });
        });
        configManager.addAccount({
            type: 'microsoft',
            username: session.username,
            uuid: session.uuid,
            accessToken: session.accessToken,
            refreshToken: session.refreshToken,
            expiresAt: session.expiresAt,
        });
        configManager.setActiveAccount(session.uuid);
        return session;
    });

    ipcMain.handle('auth:getAccounts', () => configManager.getAccounts());
    ipcMain.handle('auth:getActiveAccount', () => configManager.getActiveAccount());
    ipcMain.handle('auth:setActiveAccount', (_e, uuid: string) => configManager.setActiveAccount(uuid));
    ipcMain.handle('auth:removeAccount', (_e, uuid: string) => configManager.removeAccount(uuid));

    // === Versions ===
    ipcMain.handle('versions:getAll', async (_e, includeSnapshots: boolean) =>
        versionManager.getAllVersions(includeSnapshots)
    );
    ipcMain.handle('versions:getReleases', () => versionManager.getReleases());
    ipcMain.handle('versions:getLatest', () => versionManager.getLatestRelease());
    ipcMain.handle('versions:getInstalled', () => {
        const gameDir = configManager.getGameDirectory();
        return versionManager.getInstalledVersions(gameDir);
    });
    ipcMain.handle('versions:isInstalled', (_e, versionId: string) => {
        const gameDir = configManager.getGameDirectory();
        return versionManager.isVersionInstalled(versionId, gameDir);
    });

    // === Launcher ===
    ipcMain.handle('launcher:launch', async (_e, options: {
        version: string;
        username: string;
        uuid: string;
        accessToken: string;
    }) => {
        const settings = configManager.getSettings();
        const gameDir = configManager.getGameDirectory();

        minecraftLauncher.on('launch-event', (event) => {
            mainWindow?.webContents.send('launcher:event', event);
        });

        await minecraftLauncher.launch({
            version: options.version,
            gameDirectory: gameDir,
            javaPath: settings.javaPath,
            maxMemory: settings.maxMemory,
            minMemory: settings.minMemory,
            username: options.username,
            uuid: options.uuid,
            accessToken: options.accessToken,
            userType: 'legacy',
            jvmArgs: settings.jvmArgs,
            resolution: settings.resolution.fullscreen ? undefined : {
                width: settings.resolution.width,
                height: settings.resolution.height,
            },
        });
    });

    ipcMain.handle('launcher:isRunning', () => minecraftLauncher.isRunning());
    ipcMain.handle('launcher:kill', () => minecraftLauncher.kill());

    // === Mods ===
    ipcMain.handle('mods:list', () => {
        const gameDir = configManager.getGameDirectory();
        return modManager.listMods(gameDir);
    });
    ipcMain.handle('mods:install', async (_e, url: string, fileName: string) => {
        const gameDir = configManager.getGameDirectory();
        return modManager.installMod(gameDir, url, fileName);
    });
    ipcMain.handle('mods:remove', (_e, fileName: string) => {
        const gameDir = configManager.getGameDirectory();
        return modManager.removeMod(gameDir, fileName);
    });

    // === Modpacks ===
    ipcMain.handle('modpacks:list', () => {
        modpackManager.init(configManager.getGameDirectory());
        return modpackManager.getProfiles();
    });
    ipcMain.handle('modpacks:create', (_e, name: string, mcVersion: string, loader: string) => {
        modpackManager.init(configManager.getGameDirectory());
        return modpackManager.createProfile(name, mcVersion, loader);
    });
    ipcMain.handle('modpacks:delete', (_e, id: string) => {
        modpackManager.init(configManager.getGameDirectory());
        return modpackManager.deleteProfile(id);
    });

    // === Worlds ===
    ipcMain.handle('worlds:list', () => {
        const gameDir = configManager.getGameDirectory();
        return worldManager.listWorlds(gameDir);
    });
    ipcMain.handle('worlds:backup', (_e, worldName: string) => {
        const gameDir = configManager.getGameDirectory();
        return worldManager.backupWorld(gameDir, worldName);
    });
    ipcMain.handle('worlds:delete', (_e, worldName: string) => {
        const gameDir = configManager.getGameDirectory();
        return worldManager.deleteWorld(gameDir, worldName);
    });
    ipcMain.handle('worlds:import', async () => {
        const result = await dialog.showOpenDialog(mainWindow!, {
            properties: ['openDirectory'],
            title: 'Select World Folder',
        });
        if (!result.canceled && result.filePaths[0]) {
            const gameDir = configManager.getGameDirectory();
            return worldManager.importWorld(gameDir, result.filePaths[0]);
        }
        return null;
    });
    ipcMain.handle('worlds:openFolder', () => {
        const gameDir = configManager.getGameDirectory();
        worldManager.openSavesFolder(gameDir);
    });

    // === Resource Packs ===
    ipcMain.handle('resourcepacks:list', () => {
        const gameDir = configManager.getGameDirectory();
        return resourcePackManager.listPacks(gameDir);
    });
    ipcMain.handle('resourcepacks:install', async (_e, url: string, fileName: string) => {
        const gameDir = configManager.getGameDirectory();
        return resourcePackManager.installPack(gameDir, url, fileName);
    });
    ipcMain.handle('resourcepacks:remove', (_e, fileName: string) => {
        const gameDir = configManager.getGameDirectory();
        return resourcePackManager.removePack(gameDir, fileName);
    });

    // === Shaders ===
    ipcMain.handle('shaders:list', () => {
        const gameDir = configManager.getGameDirectory();
        return shaderManager.listShaders(gameDir);
    });
    ipcMain.handle('shaders:install', async (_e, url: string, fileName: string) => {
        const gameDir = configManager.getGameDirectory();
        return shaderManager.installShader(gameDir, url, fileName);
    });
    ipcMain.handle('shaders:remove', (_e, fileName: string) => {
        const gameDir = configManager.getGameDirectory();
        return shaderManager.removeShader(gameDir, fileName);
    });

    // === Java ===
    ipcMain.handle('java:detect', () => javaManager.detectJava());
    ipcMain.handle('java:validate', (_e, javaPath: string) => javaManager.validatePath(javaPath));
    ipcMain.handle('java:recommend', (_e, mcVersion: string) =>
        javaManager.getRecommendedJavaVersion(mcVersion)
    );

    // === Shell ===
    ipcMain.handle('shell:openExternal', (_e, url: string) => shell.openExternal(url));
    ipcMain.handle('shell:selectDirectory', async () => {
        const result = await dialog.showOpenDialog(mainWindow!, {
            properties: ['openDirectory'],
        });
        return result.canceled ? null : result.filePaths[0];
    });
    ipcMain.handle('shell:selectFile', async (_e, filters?: { name: string; extensions: string[] }[]) => {
        const result = await dialog.showOpenDialog(mainWindow!, {
            properties: ['openFile'],
            filters: filters || [],
        });
        return result.canceled ? null : result.filePaths[0];
    });
}

// ─── App Lifecycle ───────────────────────────────────────────────────────────

app.whenReady().then(() => {
    configManager.init();
    registerIpcHandlers();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
