/**
 * Shader Manager
 * Handles shader installation, removal, and listing.
 */

import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

export interface ShaderInfo {
    name: string;
    fileName: string;
    filePath: string;
    size: number;
    installedAt: string;
}

class ShaderManager {
    private getDir(gameDir: string): string {
        return path.join(gameDir, 'shaderpacks');
    }

    private ensureDir(gameDir: string): string {
        const dir = this.getDir(gameDir);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        return dir;
    }

    listShaders(gameDir: string): ShaderInfo[] {
        const dir = this.getDir(gameDir);
        if (!fs.existsSync(dir)) return [];

        return fs.readdirSync(dir)
            .filter(f => f.endsWith('.zip') || f.endsWith('.jar'))
            .map(fileName => {
                const filePath = path.join(dir, fileName);
                const stat = fs.statSync(filePath);
                return {
                    name: fileName.replace(/\.(zip|jar)$/, ''),
                    fileName,
                    filePath,
                    size: stat.size,
                    installedAt: stat.mtime.toISOString(),
                };
            });
    }

    async installShader(gameDir: string, url: string, fileName: string): Promise<ShaderInfo> {
        const dir = this.ensureDir(gameDir);
        const dest = path.join(dir, fileName);

        const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 120000 });
        fs.writeFileSync(dest, Buffer.from(response.data));

        const stat = fs.statSync(dest);
        return {
            name: fileName.replace(/\.(zip|jar)$/, ''),
            fileName,
            filePath: dest,
            size: stat.size,
            installedAt: new Date().toISOString(),
        };
    }

    removeShader(gameDir: string, fileName: string): boolean {
        const filePath = path.join(this.getDir(gameDir), fileName);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
        return false;
    }
}

export const shaderManager = new ShaderManager();
export default shaderManager;
