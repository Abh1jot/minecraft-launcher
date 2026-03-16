// Mod and modpack types (Modrinth API)

export interface ModrinthSearchResult {
    hits: ModrinthProject[];
    offset: number;
    limit: number;
    total_hits: number;
}

export interface ModrinthProject {
    slug: string;
    title: string;
    description: string;
    categories: string[];
    client_side: string;
    server_side: string;
    project_type: 'mod' | 'modpack' | 'resourcepack' | 'shader';
    downloads: number;
    icon_url: string;
    color?: number;
    project_id: string;
    author: string;
    display_categories: string[];
    versions: string[];
    follows: number;
    date_created: string;
    date_modified: string;
    latest_version?: string;
    license: string;
    gallery: string[];
}

export interface ModrinthVersion {
    id: string;
    project_id: string;
    name: string;
    version_number: string;
    changelog: string;
    game_versions: string[];
    version_type: 'release' | 'beta' | 'alpha';
    loaders: string[];
    featured: boolean;
    files: ModrinthFile[];
    dependencies: ModrinthDependency[];
    date_published: string;
    downloads: number;
}

export interface ModrinthFile {
    hashes: {
        sha1: string;
        sha512: string;
    };
    url: string;
    filename: string;
    primary: boolean;
    size: number;
}

export interface ModrinthDependency {
    version_id?: string;
    project_id?: string;
    file_name?: string;
    dependency_type: 'required' | 'optional' | 'incompatible' | 'embedded';
}

export interface InstalledMod {
    id: string;
    projectId: string;
    name: string;
    version: string;
    fileName: string;
    filePath: string;
    gameVersion: string;
    loader: string;
    installedAt: string;
    iconUrl?: string;
}

export interface Modpack {
    id: string;
    name: string;
    version: string;
    mcVersion: string;
    loader: string;
    mods: InstalledMod[];
    description?: string;
    iconUrl?: string;
    createdAt: string;
}
