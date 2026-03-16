/**
 * useMods Hook
 * Convenience hook for mod operations.
 */

import { useModsStore } from '../store/modsStore';

export function useMods() {
    const store = useModsStore();

    return {
        searchResults: store.searchResults,
        installedMods: store.installedMods,
        searchQuery: store.searchQuery,
        isSearching: store.isSearching,
        isLoading: store.isLoading,
        error: store.error,
        search: store.search,
        loadInstalled: store.loadInstalled,
        install: store.installMod,
        remove: store.removeMod,
        setQuery: store.setSearchQuery,
    };
}
