/**
 * Modpack Manager
 * Handles modpack profiles, installation, and dependency management.
 */

import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface ModpackProfile {
    id: string;
    name: string;
    version: string;
    mcVersion: string;
    loader: string;
    modsDir: string;
    description: string;
    createdAt: string;
    mods: string[];
}

class ModpackManager {
    private profilesPath: string;

    constructor() {
        this.profilesPath = '';
    }

    /** Initialize with game directory */
    init(gameDir: string): void {
        this.profilesPath = path.join(gameDir, 'modpacks.json');
    }

    /** Load all modpack profiles */
    getProfiles(): ModpackProfile[] {
        if (!this.profilesPath || !fs.existsSync(this.profilesPath)) return [];
        try {
            return JSON.parse(fs.readFileSync(this.profilesPath, 'utf-8'));
        } catch {
            return [];
        }
    }

    /** Save profiles to disk */
    private saveProfiles(profiles: ModpackProfile[]): void {
        if (!this.profilesPath) return;
        const dir = path.dirname(this.profilesPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(this.profilesPath, JSON.stringify(profiles, null, 2));
    }

    /** Create a new modpack profile */
    createProfile(name: string, mcVersion: string, loader: string, description = ''): ModpackProfile {
        const profiles = this.getProfiles();
        const profile: ModpackProfile = {
            id: uuidv4(),
            name,
            version: '1.0.0',
            mcVersion,
            loader,
            modsDir: '',
            description,
            createdAt: new Date().toISOString(),
            mods: [],
        };
        profiles.push(profile);
        this.saveProfiles(profiles);
        return profile;
    }

    /** Delete a modpack profile */
    deleteProfile(id: string): boolean {
        const profiles = this.getProfiles();
        const filtered = profiles.filter(p => p.id !== id);
        if (filtered.length !== profiles.length) {
            this.saveProfiles(filtered);
            return true;
        }
        return false;
    }

    /** Add a mod to a modpack */
    addModToProfile(profileId: string, modFileName: string): void {
        const profiles = this.getProfiles();
        const profile = profiles.find(p => p.id === profileId);
        if (profile && !profile.mods.includes(modFileName)) {
            profile.mods.push(modFileName);
            this.saveProfiles(profiles);
        }
    }

    /** Remove a mod from a modpack */
    removeModFromProfile(profileId: string, modFileName: string): void {
        const profiles = this.getProfiles();
        const profile = profiles.find(p => p.id === profileId);
        if (profile) {
            profile.mods = profile.mods.filter(m => m !== modFileName);
            this.saveProfiles(profiles);
        }
    }
}

export const modpackManager = new ModpackManager();
export default modpackManager;
