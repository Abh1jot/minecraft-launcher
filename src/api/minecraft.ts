/**
 * Minecraft API Client
 * Fetches version manifest and related data from Mojang servers.
 */

import axios from 'axios';
import type { VersionManifest } from '../types/minecraft';

const MANIFEST_URL = 'https://launchermeta.mojang.com/mc/game/version_manifest_v2.json';

let cachedManifest: VersionManifest | null = null;
let cacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000;

export async function fetchVersionManifest(): Promise<VersionManifest> {
    if (cachedManifest && Date.now() - cacheTime < CACHE_TTL) {
        return cachedManifest;
    }

    const response = await axios.get<VersionManifest>(MANIFEST_URL, { timeout: 15000 });
    cachedManifest = response.data;
    cacheTime = Date.now();
    return cachedManifest;
}

export async function getLatestRelease(): Promise<string> {
    const manifest = await fetchVersionManifest();
    return manifest.latest.release;
}

export async function getLatestSnapshot(): Promise<string> {
    const manifest = await fetchVersionManifest();
    return manifest.latest.snapshot;
}

export default { fetchVersionManifest, getLatestRelease, getLatestSnapshot };
