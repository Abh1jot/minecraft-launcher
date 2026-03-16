/**
 * Global type declaration for the Electron API exposed via preload.
 */

export { };

declare global {
    interface Window {
        electronAPI: {
            window: {
                minimize: () => void;
                maximize: () => void;
                close: () => void;
            };
            config: {
                get: () => Promise<any>;
                getSettings: () => Promise<any>;
                updateSettings: (partial: any) => Promise<void>;
                getGameDirectory: () => Promise<string>;
            };
            auth: {
                offlineLogin: (username: string) => Promise<any>;
                microsoftLogin: () => Promise<any>;
                getAccounts: () => Promise<any[]>;
                getActiveAccount: () => Promise<any>;
                setActiveAccount: (uuid: string) => Promise<void>;
                removeAccount: (uuid: string) => Promise<void>;
                onDeviceCode: (callback: (data: { userCode: string; verificationUri: string }) => void) => void;
            };
            versions: {
                getAll: (includeSnapshots: boolean) => Promise<any[]>;
                getReleases: () => Promise<any[]>;
                getLatest: () => Promise<string>;
                getInstalled: () => Promise<string[]>;
                isInstalled: (versionId: string) => Promise<boolean>;
            };
            launcher: {
                launch: (options: any) => Promise<void>;
                isRunning: () => Promise<boolean>;
                kill: () => Promise<void>;
                onEvent: (callback: (event: any) => void) => void;
            };
            mods: {
                list: () => Promise<any[]>;
                install: (url: string, fileName: string) => Promise<any>;
                remove: (fileName: string) => Promise<boolean>;
            };
            modpacks: {
                list: () => Promise<any[]>;
                create: (name: string, mcVersion: string, loader: string) => Promise<any>;
                delete: (id: string) => Promise<boolean>;
            };
            worlds: {
                list: () => Promise<any[]>;
                backup: (name: string) => Promise<string>;
                delete: (name: string) => Promise<boolean>;
                import: () => Promise<string | null>;
                openFolder: () => Promise<void>;
            };
            resourcePacks: {
                list: () => Promise<any[]>;
                install: (url: string, fileName: string) => Promise<any>;
                remove: (fileName: string) => Promise<boolean>;
            };
            shaders: {
                list: () => Promise<any[]>;
                install: (url: string, fileName: string) => Promise<any>;
                remove: (fileName: string) => Promise<boolean>;
            };
            java: {
                detect: () => Promise<any[]>;
                validate: (path: string) => Promise<boolean>;
                recommend: (mcVersion: string) => Promise<number>;
            };
            shell: {
                openExternal: (url: string) => Promise<void>;
                selectDirectory: () => Promise<string | null>;
                selectFile: (filters?: any) => Promise<string | null>;
            };
        };
    }
}
