/**
 * Updater API Client
 * Checks for launcher updates.
 */

import axios from 'axios';
import type { LauncherUpdate } from '../types/settings';

const UPDATE_API_URL = (import.meta.env.VITE_UPDATE_API_URL as string) || 'https://api.example.com/launcher/updates';
const CURRENT_VERSION = '1.0.0';

export async function checkForUpdates(): Promise<LauncherUpdate | null> {
    try {
        const response = await axios.get<LauncherUpdate>(`${UPDATE_API_URL}/latest`, {
            params: { current: CURRENT_VERSION },
            timeout: 10000,
        });

        const update = response.data;
        if (isNewerVersion(update.version, CURRENT_VERSION)) {
            return update;
        }
    } catch {
        // Silently fail update check
    }
    return null;
}

function isNewerVersion(remote: string, local: string): boolean {
    const r = remote.split('.').map(Number);
    const l = local.split('.').map(Number);
    for (let i = 0; i < Math.max(r.length, l.length); i++) {
        if ((r[i] || 0) > (l[i] || 0)) return true;
        if ((r[i] || 0) < (l[i] || 0)) return false;
    }
    return false;
}

export default { checkForUpdates };
