/**
 * useVersions Hook
 * Convenience hook for version-related operations.
 */

import { useEffect } from 'react';
import { useVersionStore } from '../store/versionStore';
import { useSettingsStore } from '../store/settingsStore';

export function useVersions() {
    const versions = useVersionStore();
    const { settings } = useSettingsStore();

    useEffect(() => {
        if (versions.versions.length === 0) {
            versions.loadVersions(settings.showSnapshots);
        }
    }, []);

    return {
        versions: versions.versions,
        installedVersions: versions.installedVersions,
        selectedVersion: versions.selectedVersion,
        latestRelease: versions.latestRelease,
        isLoading: versions.isLoading,
        selectVersion: versions.setSelectedVersion,
        refresh: () => versions.loadVersions(settings.showSnapshots),
        isInstalled: versions.isInstalled,
    };
}
