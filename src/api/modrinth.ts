/**
 * Modrinth API Client
 * Integrates with the Modrinth API for searching and fetching mods, modpacks, shaders, and resource packs.
 */

import axios from 'axios';
import type { ModrinthSearchResult, ModrinthProject, ModrinthVersion } from '../types/mods';

const BASE_URL = 'https://api.modrinth.com/v2';
const USER_AGENT = 'MCLauncher/1.0.0 (contact@mclauncher.com)';

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'User-Agent': USER_AGENT,
    },
    timeout: 15000,
});

/**
 * Search for projects on Modrinth.
 */
export async function searchProjects(params: {
    query: string;
    facets?: string[][];
    index?: 'relevance' | 'downloads' | 'follows' | 'newest' | 'updated';
    offset?: number;
    limit?: number;
    projectType?: 'mod' | 'modpack' | 'resourcepack' | 'shader';
}): Promise<ModrinthSearchResult> {
    const facets: string[][] = params.facets || [];

    if (params.projectType) {
        facets.push([`project_type:${params.projectType}`]);
    }

    const response = await api.get('/search', {
        params: {
            query: params.query,
            facets: facets.length > 0 ? JSON.stringify(facets) : undefined,
            index: params.index || 'relevance',
            offset: params.offset || 0,
            limit: params.limit || 20,
        },
    });

    return response.data;
}

/**
 * Get a specific project by ID or slug.
 */
export async function getProject(idOrSlug: string): Promise<ModrinthProject> {
    const response = await api.get(`/project/${idOrSlug}`);
    return response.data;
}

/**
 * Get versions of a project.
 */
export async function getProjectVersions(
    projectId: string,
    params?: {
        loaders?: string[];
        game_versions?: string[];
        featured?: boolean;
    }
): Promise<ModrinthVersion[]> {
    const response = await api.get(`/project/${projectId}/version`, {
        params: {
            loaders: params?.loaders ? JSON.stringify(params.loaders) : undefined,
            game_versions: params?.game_versions ? JSON.stringify(params.game_versions) : undefined,
            featured: params?.featured,
        },
    });
    return response.data;
}

/**
 * Search for mods compatible with a specific Minecraft version.
 */
export async function searchMods(
    query: string,
    gameVersion?: string,
    loader?: string
): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:mod']];
    if (gameVersion) facets.push([`versions:${gameVersion}`]);
    if (loader) facets.push([`categories:${loader}`]);

    return searchProjects({ query, facets, limit: 20 });
}

/**
 * Search for resource packs.
 */
export async function searchResourcePacks(
    query: string,
    gameVersion?: string
): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:resourcepack']];
    if (gameVersion) facets.push([`versions:${gameVersion}`]);
    return searchProjects({ query, facets, limit: 20 });
}

/**
 * Search for shaders.
 */
export async function searchShaders(
    query: string,
    gameVersion?: string
): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:shader']];
    if (gameVersion) facets.push([`versions:${gameVersion}`]);
    return searchProjects({ query, facets, limit: 20 });
}

/**
 * Search for modpacks.
 */
export async function searchModpacks(
    query: string,
    gameVersion?: string
): Promise<ModrinthSearchResult> {
    const facets: string[][] = [['project_type:modpack']];
    if (gameVersion) facets.push([`versions:${gameVersion}`]);
    return searchProjects({ query, facets, limit: 20 });
}

export default {
    searchProjects,
    getProject,
    getProjectVersions,
    searchMods,
    searchResourcePacks,
    searchShaders,
    searchModpacks,
};
