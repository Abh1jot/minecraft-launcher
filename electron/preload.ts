/**
 * Electron Preload Script
 * Exposes a safe IPC bridge to the renderer via contextBridge.
 */

import { contextBridge, ipcRenderer } from 'electron';

const electronAPI = {
    // Window controls
    window: {
        minimize: () => ipcRenderer.send('window:minimize'),
        maximize: () => ipcRenderer.send('window:maximize'),
        close: () => ipcRenderer.send('window:close'),
    },

    // Config
    config: {
        get: () => ipcRenderer.invoke('config:get'),
        getSettings: () => ipcRenderer.invoke('config:getSettings'),
        updateSettings: (partial: any) => ipcRenderer.invoke('config:updateSettings', partial),
        getGameDirectory: () => ipcRenderer.invoke('config:getGameDirectory'),
    },

    // Auth
    auth: {
        offlineLogin: (username: string) => ipcRenderer.invoke('auth:offlineLogin', username),
        microsoftLogin: () => ipcRenderer.invoke('auth:microsoftLogin'),
        getAccounts: () => ipcRenderer.invoke('auth:getAccounts'),
        getActiveAccount: () => ipcRenderer.invoke('auth:getActiveAccount'),
        setActiveAccount: (uuid: string) => ipcRenderer.invoke('auth:setActiveAccount', uuid),
        removeAccount: (uuid: string) => ipcRenderer.invoke('auth:removeAccount', uuid),
        onDeviceCode: (callback: (data: { userCode: string; verificationUri: string }) => void) => {
            ipcRenderer.on('auth:deviceCode', (_e, data) => callback(data));
        },
    },

    // Versions
    versions: {
        getAll: (includeSnapshots: boolean) => ipcRenderer.invoke('versions:getAll', includeSnapshots),
        getReleases: () => ipcRenderer.invoke('versions:getReleases'),
        getLatest: () => ipcRenderer.invoke('versions:getLatest'),
        getInstalled: () => ipcRenderer.invoke('versions:getInstalled'),
        isInstalled: (versionId: string) => ipcRenderer.invoke('versions:isInstalled', versionId),
    },

    // Launcher
    launcher: {
        launch: (options: any) => ipcRenderer.invoke('launcher:launch', options),
        isRunning: () => ipcRenderer.invoke('launcher:isRunning'),
        kill: () => ipcRenderer.invoke('launcher:kill'),
        onEvent: (callback: (event: any) => void) => {
            ipcRenderer.on('launcher:event', (_e, event) => callback(event));
        },
    },

    // Mods
    mods: {
        list: () => ipcRenderer.invoke('mods:list'),
        install: (url: string, fileName: string) => ipcRenderer.invoke('mods:install', url, fileName),
        remove: (fileName: string) => ipcRenderer.invoke('mods:remove', fileName),
    },

    // Modpacks
    modpacks: {
        list: () => ipcRenderer.invoke('modpacks:list'),
        create: (name: string, mcVersion: string, loader: string) =>
            ipcRenderer.invoke('modpacks:create', name, mcVersion, loader),
        delete: (id: string) => ipcRenderer.invoke('modpacks:delete', id),
    },

    // Worlds
    worlds: {
        list: () => ipcRenderer.invoke('worlds:list'),
        backup: (name: string) => ipcRenderer.invoke('worlds:backup', name),
        delete: (name: string) => ipcRenderer.invoke('worlds:delete', name),
        import: () => ipcRenderer.invoke('worlds:import'),
        openFolder: () => ipcRenderer.invoke('worlds:openFolder'),
    },

    // Resource Packs
    resourcePacks: {
        list: () => ipcRenderer.invoke('resourcepacks:list'),
        install: (url: string, fileName: string) =>
            ipcRenderer.invoke('resourcepacks:install', url, fileName),
        remove: (fileName: string) => ipcRenderer.invoke('resourcepacks:remove', fileName),
    },

    // Shaders
    shaders: {
        list: () => ipcRenderer.invoke('shaders:list'),
        install: (url: string, fileName: string) =>
            ipcRenderer.invoke('shaders:install', url, fileName),
        remove: (fileName: string) => ipcRenderer.invoke('shaders:remove', fileName),
    },

    // Java
    java: {
        detect: () => ipcRenderer.invoke('java:detect'),
        validate: (path: string) => ipcRenderer.invoke('java:validate', path),
        recommend: (mcVersion: string) => ipcRenderer.invoke('java:recommend', mcVersion),
    },

    // Shell
    shell: {
        openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url),
        selectDirectory: () => ipcRenderer.invoke('shell:selectDirectory'),
        selectFile: (filters?: any) => ipcRenderer.invoke('shell:selectFile', filters),
    },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// TypeScript type declaration for the renderer
export type ElectronAPI = typeof electronAPI;
