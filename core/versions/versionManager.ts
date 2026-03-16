/**
 * Version Manager
 * Handles fetching, caching, and managing Minecraft versions.
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const VERSION_MANIFEST_URL = 'https://launchermeta.mojang.com/mc/game/version_manifest_v2.json';

export interface VersionManifest {
    latest: { release: string; snapshot: string };
    versions: VersionEntry[];
}

export interface VersionEntry {
    id: string;
    type: 'release' | 'snapshot' | 'old_beta' | 'old_alpha';
    url: string;
    time: string;
    releaseTime: string;
    sha1: string;
    complianceLevel: number;
}

class VersionManager {
    private manifestCache: VersionManifest | null = null;
    private cacheExpiry: number = 0;
    private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

    /**
     * Fetches the full version manifest from Mojang's servers.
     * Results are cached for 5 minutes.
     */
    async getManifest(): Promise<VersionManifest> {
        if (this.manifestCache && Date.now() < this.cacheExpiry) {
            return this.manifestCache;
        }

        try {
            const response = await axios.get<VersionManifest>(VERSION_MANIFEST_URL, {
                timeout: 15000,
            });
            this.manifestCache = response.data;
            this.cacheExpiry = Date.now() + this.CACHE_DURATION;
            return this.manifestCache;
        } catch (error) {
            if (this.manifestCache) {
                console.warn('[VersionManager] Failed to fetch manifest, using cache');
                return this.manifestCache;
            }
            throw new Error('Failed to fetch version manifest');
        }
    }

    /** Get all release versions */
    async getReleases(): Promise<VersionEntry[]> {
        const manifest = await this.getManifest();
        return manifest.versions.filter(v => v.type === 'release');
    }

    /** Get all snapshot versions */
    async getSnapshots(): Promise<VersionEntry[]> {
        const manifest = await this.getManifest();
        return manifest.versions.filter(v => v.type === 'snapshot');
    }

    /** Get all versions (optionally include snapshots) */
    async getAllVersions(includeSnapshots = false): Promise<VersionEntry[]> {
        const manifest = await this.getManifest();
        if (includeSnapshots) {
            return manifest.versions;
        }
        return manifest.versions.filter(v => v.type === 'release');
    }

    /** Get a specific version's details */
    async getVersionDetails(versionId: string): Promise<any> {
        const manifest = await this.getManifest();
        const version = manifest.versions.find(v => v.id === versionId);
        if (!version) {
            throw new Error(`Version ${versionId} not found`);
        }

        const response = await axios.get(version.url, { timeout: 15000 });
        return response.data;
    }

    /** Get the latest release version ID */
    async getLatestRelease(): Promise<string> {
        const manifest = await this.getManifest();
        return manifest.latest.release;
    }

    /** Get the latest snapshot version ID */
    async getLatestSnapshot(): Promise<string> {
        const manifest = await this.getManifest();
        return manifest.latest.snapshot;
    }

    /** Check if a version is installed locally */
    isVersionInstalled(versionId: string, gameDir: string): boolean {
        const versionDir = path.join(gameDir, 'versions', versionId);
        const jarPath = path.join(versionDir, `${versionId}.jar`);
        const jsonPath = path.join(versionDir, `${versionId}.json`);
        return fs.existsSync(jarPath) && fs.existsSync(jsonPath);
    }

    /** Get list of locally installed versions */
    getInstalledVersions(gameDir: string): string[] {
        const versionsDir = path.join(gameDir, 'versions');
        if (!fs.existsSync(versionsDir)) {
            return [];
        }

        return fs.readdirSync(versionsDir).filter(dir => {
            const versionDir = path.join(versionsDir, dir);
            return fs.statSync(versionDir).isDirectory() &&
                fs.existsSync(path.join(versionDir, `${dir}.json`));
        });
    }

    /** Delete an installed version */
    deleteVersion(versionId: string, gameDir: string): boolean {
        const versionDir = path.join(gameDir, 'versions', versionId);
        if (fs.existsSync(versionDir)) {
            fs.rmSync(versionDir, { recursive: true, force: true });
            return true;
        }
        return false;
    }
}

export const versionManager = new VersionManager();
export default versionManager;
