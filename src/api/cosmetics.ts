/**
 * Cosmetics API Client
 * Handles fetching cosmetic items (capes, wings, skins).
 * Uses mock data when the API is unavailable.
 */

import axios from 'axios';
import type { CosmeticItem } from '../types/settings';

const COSMETICS_API_URL = (import.meta.env.VITE_COSMETICS_API_URL as string) || 'https://api.example.com/cosmetics';

/** Mock cosmetics data for development */
const MOCK_COSMETICS: CosmeticItem[] = [
    {
        id: 'cape-1',
        type: 'cape',
        name: 'Minecon 2024 Cape',
        description: 'Exclusive cape from Minecon 2024 event.',
        imageUrl: 'https://via.placeholder.com/128x128/6c5ce7/ffffff?text=Cape',
        rarity: 'legendary',
        equipped: false,
    },
    {
        id: 'cape-2',
        type: 'cape',
        name: 'Emerald Cape',
        description: 'A shimmering green cape made from the finest emeralds.',
        imageUrl: 'https://via.placeholder.com/128x128/00d67e/ffffff?text=Emerald',
        rarity: 'epic',
        equipped: false,
    },
    {
        id: 'cape-3',
        type: 'cape',
        name: 'Redstone Cape',
        description: 'Powered by redstone energy.',
        imageUrl: 'https://via.placeholder.com/128x128/ff4757/ffffff?text=Redstone',
        rarity: 'rare',
        equipped: false,
    },
    {
        id: 'wings-1',
        type: 'wings',
        name: 'Dragon Wings',
        description: 'Wings inspired by the Ender Dragon.',
        imageUrl: 'https://via.placeholder.com/128x128/2a2d47/a29bfe?text=Dragon',
        rarity: 'legendary',
        equipped: false,
    },
    {
        id: 'wings-2',
        type: 'wings',
        name: 'Phantom Wings',
        description: 'Ghostly wings that glow in the dark.',
        imageUrl: 'https://via.placeholder.com/128x128/1a1b2e/55efc4?text=Phantom',
        rarity: 'epic',
        equipped: false,
    },
    {
        id: 'skin-1',
        type: 'skin',
        name: 'Cyber Warrior',
        description: 'A futuristic cyberpunk-themed skin.',
        imageUrl: 'https://via.placeholder.com/128x128/6c5ce7/ffffff?text=Cyber',
        rarity: 'rare',
        equipped: false,
    },
    {
        id: 'skin-2',
        type: 'skin',
        name: 'Diamond Armor Steve',
        description: 'Classic Steve with enchanted diamond armor.',
        imageUrl: 'https://via.placeholder.com/128x128/00d67e/ffffff?text=Diamond',
        rarity: 'common',
        equipped: false,
    },
    {
        id: 'skin-3',
        type: 'skin',
        name: 'Nether King',
        description: 'Rule the Nether with this epic skin.',
        imageUrl: 'https://via.placeholder.com/128x128/ffa502/ffffff?text=Nether',
        rarity: 'epic',
        equipped: false,
    },
];

/**
 * Fetch available cosmetics from the API.
 * Falls back to mock data if API is unavailable.
 */
export async function fetchCosmetics(): Promise<CosmeticItem[]> {
    try {
        const response = await axios.get<CosmeticItem[]>(COSMETICS_API_URL, { timeout: 5000 });
        return response.data;
    } catch {
        // Return mock data when API is unavailable
        return MOCK_COSMETICS;
    }
}

export default { fetchCosmetics };
