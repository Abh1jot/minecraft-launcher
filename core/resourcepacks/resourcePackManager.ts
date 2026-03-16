/**
 * Resource Pack Manager
 * Handles installing, removing, and listing resource packs.
 */

import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

export interface ResourcePackInfo {
    name: string;
    fileName: string;
    filePath: string;
    size: number;
    installedAt: string;
}

class ResourcePackManager {
    private getDir(gameDir: string): string {
        return path.join(gameDir, 'resourcepacks');
    }

    private ensureDir(gameDir: string): string {
        const dir = this.getDir(gameDir);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        return dir;
    }

    listPacks(gameDir: string): ResourcePackInfo[] {
        const dir = this.getDir(gameDir);
        if (!fs.existsSync(dir)) return [];

        return fs.readdirSync(dir)
            .filter(f => f.endsWith('.zip') || fs.statSync(path.join(dir, f)).isDirectory())
            .map(fileName => {
                const filePath = path.join(dir, fileName);
                const stat = fs.statSync(filePath);
                return {
                    name: fileName.replace('.zip', ''),
                    fileName,
                    filePath,
                    size: stat.size,
                    installedAt: stat.mtime.toISOString(),
                };
            });
    }

    async installPack(gameDir: string, url: string, fileName: string): Promise<ResourcePackInfo> {
        const dir = this.ensureDir(gameDir);
        const dest = path.join(dir, fileName);

        const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 120000 });
        fs.writeFileSync(dest, Buffer.from(response.data));

        const stat = fs.statSync(dest);
        return {
            name: fileName.replace('.zip', ''),
            fileName,
            filePath: dest,
            size: stat.size,
            installedAt: new Date().toISOString(),
        };
    }

    removePack(gameDir: string, fileName: string): boolean {
        const filePath = path.join(this.getDir(gameDir), fileName);
        if (fs.existsSync(filePath)) {
            const stat = fs.statSync(filePath);
            if (stat.isDirectory()) {
                fs.rmSync(filePath, { recursive: true });
            } else {
                fs.unlinkSync(filePath);
            }
            return true;
        }
        return false;
    }
}

export const resourcePackManager = new ResourcePackManager();
export default resourcePackManager;
