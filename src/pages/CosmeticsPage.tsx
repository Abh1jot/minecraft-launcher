/**
 * Cosmetics Page
 * Browse and equip cosmetic items (capes, wings, skins).
 */

import { useEffect, useState } from 'react';
import { fetchCosmetics } from '../api/cosmetics';
import type { CosmeticItem } from '../types/settings';
import { HiPaintBrush, HiSparkles, HiStar } from 'react-icons/hi2';

const RARITY_COLORS: Record<string, string> = {
    common: 'bg-white/10 text-mc-text-secondary',
    rare: 'bg-blue-500/20 text-blue-400',
    epic: 'bg-purple-500/20 text-purple-400',
    legendary: 'bg-mc-gold/20 text-mc-gold-light',
};

const RARITY_BORDERS: Record<string, string> = {
    common: 'border-white/10',
    rare: 'border-blue-500/30',
    epic: 'border-purple-500/30',
    legendary: 'border-mc-gold/30',
};

export default function CosmeticsPage() {
    const [cosmetics, setCosmetics] = useState<CosmeticItem[]>([]);
    const [filter, setFilter] = useState<'all' | 'cape' | 'wings' | 'skin'>('all');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        loadCosmetics();
    }, []);

    const loadCosmetics = async () => {
        setIsLoading(true);
        try {
            const items = await fetchCosmetics();
            setCosmetics(items);
        } catch { /* ignore */ }
        setIsLoading(false);
    };

    const filteredCosmetics = filter === 'all'
        ? cosmetics
        : cosmetics.filter(c => c.type === filter);

    const toggleEquip = (id: string) => {
        setCosmetics(prev =>
            prev.map(c => c.id === id ? { ...c, equipped: !c.equipped } : c)
        );
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-display font-bold text-white">Cosmetics</h1>
                <p className="text-mc-text-secondary mt-1">Customize your player with capes, wings, and skins</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2">
                {(['all', 'cape', 'wings', 'skin'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${filter === tab ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'
                            }`}
                    >
                        {tab === 'all' ? 'All' : `${tab}s`}
                    </button>
                ))}
            </div>

            {/* Cosmetics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredCosmetics.map((item) => (
                    <div
                        key={item.id}
                        className={`glass-panel-hover p-4 space-y-3 border ${RARITY_BORDERS[item.rarity]} ${item.equipped ? 'ring-2 ring-mc-green/50' : ''}`}
                    >
                        {/* Image */}
                        <div className="relative aspect-square rounded-xl overflow-hidden bg-mc-dark-800">
                            <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-full h-full object-cover"
                            />
                            {item.equipped && (
                                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-mc-green flex items-center justify-center">
                                    <HiStar className="w-4 h-4 text-white" />
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        <div>
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-white text-sm truncate">{item.name}</h3>
                                <span className={`tag text-[10px] py-0.5 capitalize ${RARITY_COLORS[item.rarity]}`}>
                                    {item.rarity}
                                </span>
                            </div>
                            <p className="text-xs text-mc-text-muted mt-1 line-clamp-2">{item.description}</p>
                        </div>

                        {/* Equip Button */}
                        <button
                            onClick={() => toggleEquip(item.id)}
                            className={`w-full py-2 rounded-lg text-sm font-medium transition-all ${item.equipped
                                    ? 'bg-mc-green/20 text-mc-green-light border border-mc-green/30'
                                    : 'bg-white/5 text-mc-text-secondary border border-white/5 hover:bg-white/10'
                                }`}
                        >
                            {item.equipped ? '✓ Equipped' : 'Equip'}
                        </button>
                    </div>
                ))}
            </div>

            {filteredCosmetics.length === 0 && !isLoading && (
                <div className="text-center py-16 text-mc-text-muted">
                    <HiPaintBrush className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>No cosmetics available</p>
                </div>
            )}
        </div>
    );
}
