/**
 * Auto Updater
 * Checks for launcher updates and handles the update process.
 */

import axios from 'axios';
import { app, dialog } from 'electron';

export interface UpdateInfo {
    version: string;
    downloadUrl: string;
    changelog: string;
    mandatory: boolean;
    releaseDate: string;
}

// Configurable update check URL
const UPDATE_CHECK_URL = process.env.UPDATE_URL || 'https://api.example.com/launcher/updates';

class AutoUpdater {
    private currentVersion: string;
    private checkInterval: NodeJS.Timeout | null = null;

    constructor() {
        this.currentVersion = app?.getVersion?.() || '1.0.0';
    }

    /** Check for available updates */
    async checkForUpdates(): Promise<UpdateInfo | null> {
        try {
            const response = await axios.get(`${UPDATE_CHECK_URL}/latest`, {
                params: { current: this.currentVersion },
                timeout: 10000,
            });

            const update: UpdateInfo = response.data;

            if (this.isNewerVersion(update.version, this.currentVersion)) {
                return update;
            }
        } catch (error) {
            console.warn('[AutoUpdater] Failed to check for updates:', error);
        }
        return null;
    }

    /** Compare semantic versions */
    private isNewerVersion(remote: string, local: string): boolean {
        const remoteParts = remote.split('.').map(Number);
        const localParts = local.split('.').map(Number);

        for (let i = 0; i < Math.max(remoteParts.length, localParts.length); i++) {
            const r = remoteParts[i] || 0;
            const l = localParts[i] || 0;
            if (r > l) return true;
            if (r < l) return false;
        }
        return false;
    }

    /** Start periodic update checks */
    startAutoCheck(intervalMs = 30 * 60 * 1000): void {
        this.stopAutoCheck();
        this.checkInterval = setInterval(async () => {
            const update = await this.checkForUpdates();
            if (update) {
                this.notifyUpdate(update);
            }
        }, intervalMs);

        // Check immediately on start
        this.checkForUpdates().then(update => {
            if (update) this.notifyUpdate(update);
        });
    }

    /** Stop periodic update checks */
    stopAutoCheck(): void {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }
    }

    /** Show update notification dialog */
    private async notifyUpdate(update: UpdateInfo): Promise<void> {
        const result = await dialog.showMessageBox({
            type: 'info',
            title: 'Update Available',
            message: `A new version (${update.version}) is available!`,
            detail: update.changelog,
            buttons: update.mandatory ? ['Update Now'] : ['Update Now', 'Later'],
            defaultId: 0,
        });

        if (result.response === 0) {
            // Open download URL in browser
            const { shell } = await import('electron');
            shell.openExternal(update.downloadUrl);
        }
    }

    getCurrentVersion(): string {
        return this.currentVersion;
    }
}

export const autoUpdater = new AutoUpdater();
export default autoUpdater;
