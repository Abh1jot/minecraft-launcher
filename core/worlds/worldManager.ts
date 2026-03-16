/**
 * World Manager
 * Handles world import, export, backup, and deletion.
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

export interface WorldInfo {
    name: string;
    path: string;
    size: number;
    lastModified: string;
    icon?: string;
}

class WorldManager {
    /** Get the saves directory */
    private getSavesDir(gameDir: string): string {
        return path.join(gameDir, 'saves');
    }

    /** List all worlds in the saves directory */
    listWorlds(gameDir: string): WorldInfo[] {
        const savesDir = this.getSavesDir(gameDir);
        if (!fs.existsSync(savesDir)) return [];

        return fs.readdirSync(savesDir)
            .filter(dir => {
                const worldDir = path.join(savesDir, dir);
                return fs.statSync(worldDir).isDirectory() &&
                    fs.existsSync(path.join(worldDir, 'level.dat'));
            })
            .map(dir => {
                const worldPath = path.join(savesDir, dir);
                const stat = fs.statSync(worldPath);
                const size = this.getDirectorySize(worldPath);

                let icon: string | undefined;
                const iconPath = path.join(worldPath, 'icon.png');
                if (fs.existsSync(iconPath)) {
                    icon = `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`;
                }

                return {
                    name: dir,
                    path: worldPath,
                    size,
                    lastModified: stat.mtime.toISOString(),
                    icon,
                };
            })
            .sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());
    }

    /** Calculate directory size recursively */
    private getDirectorySize(dirPath: string): number {
        let size = 0;
        try {
            const entries = fs.readdirSync(dirPath, { withFileTypes: true });
            for (const entry of entries) {
                const fullPath = path.join(dirPath, entry.name);
                if (entry.isFile()) {
                    size += fs.statSync(fullPath).size;
                } else if (entry.isDirectory()) {
                    size += this.getDirectorySize(fullPath);
                }
            }
        } catch { /* ignore errors */ }
        return size;
    }

    /** Backup a world by copying it to a backup directory */
    backupWorld(gameDir: string, worldName: string): string {
        const sourcePath = path.join(this.getSavesDir(gameDir), worldName);
        if (!fs.existsSync(sourcePath)) {
            throw new Error(`World "${worldName}" not found`);
        }

        const backupDir = path.join(gameDir, 'backups');
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupName = `${worldName}_backup_${timestamp}`;
        const backupPath = path.join(backupDir, backupName);

        fs.cpSync(sourcePath, backupPath, { recursive: true });
        return backupPath;
    }

    /** Delete a world */
    deleteWorld(gameDir: string, worldName: string): boolean {
        const worldPath = path.join(this.getSavesDir(gameDir), worldName);
        if (fs.existsSync(worldPath)) {
            fs.rmSync(worldPath, { recursive: true, force: true });
            return true;
        }
        return false;
    }

    /** Import a world from a folder path */
    importWorld(gameDir: string, sourcePath: string): string {
        const savesDir = this.getSavesDir(gameDir);
        if (!fs.existsSync(savesDir)) {
            fs.mkdirSync(savesDir, { recursive: true });
        }

        const worldName = path.basename(sourcePath);
        const destPath = path.join(savesDir, worldName);

        fs.cpSync(sourcePath, destPath, { recursive: true });
        return destPath;
    }

    /** Open the saves directory in file explorer */
    openSavesFolder(gameDir: string): void {
        const savesDir = this.getSavesDir(gameDir);
        if (!fs.existsSync(savesDir)) {
            fs.mkdirSync(savesDir, { recursive: true });
        }

        // Cross-platform open directory
        const platform = process.platform;
        if (platform === 'win32') {
            execSync(`explorer "${savesDir}"`);
        } else if (platform === 'darwin') {
            execSync(`open "${savesDir}"`);
        } else {
            execSync(`xdg-open "${savesDir}"`);
        }
    }
}

export const worldManager = new WorldManager();
export default worldManager;
