/**
 * Mod Manager
 * Handles mod installation, removal, and listing using the local filesystem.
 */

import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

export interface LocalMod {
    fileName: string;
    filePath: string;
    size: number;
    installedAt: string;
}

class ModManager {
    /** Get the mods directory for a given game directory */
    private getModsDir(gameDir: string): string {
        return path.join(gameDir, 'mods');
    }

    /** Ensure the mods directory exists */
    private ensureModsDir(gameDir: string): string {
        const modsDir = this.getModsDir(gameDir);
        if (!fs.existsSync(modsDir)) {
            fs.mkdirSync(modsDir, { recursive: true });
        }
        return modsDir;
    }

    /** List all installed mods in the game directory */
    listMods(gameDir: string): LocalMod[] {
        const modsDir = this.getModsDir(gameDir);
        if (!fs.existsSync(modsDir)) return [];

        return fs.readdirSync(modsDir)
            .filter(f => f.endsWith('.jar'))
            .map(fileName => {
                const filePath = path.join(modsDir, fileName);
                const stat = fs.statSync(filePath);
                return {
                    fileName,
                    filePath,
                    size: stat.size,
                    installedAt: stat.mtime.toISOString(),
                };
            });
    }

    /**
     * Install a mod by downloading its .jar file.
     */
    async installMod(gameDir: string, url: string, fileName: string): Promise<LocalMod> {
        const modsDir = this.ensureModsDir(gameDir);
        const destination = path.join(modsDir, fileName);

        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 120000,
        });

        fs.writeFileSync(destination, Buffer.from(response.data));

        const stat = fs.statSync(destination);
        return {
            fileName,
            filePath: destination,
            size: stat.size,
            installedAt: new Date().toISOString(),
        };
    }

    /** Remove a mod by filename */
    removeMod(gameDir: string, fileName: string): boolean {
        const filePath = path.join(this.getModsDir(gameDir), fileName);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
        return false;
    }

    /** Check if a mod is installed */
    isModInstalled(gameDir: string, fileName: string): boolean {
        return fs.existsSync(path.join(this.getModsDir(gameDir), fileName));
    }
}

export const modManager = new ModManager();
export default modManager;
