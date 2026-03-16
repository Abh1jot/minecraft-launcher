/**
 * Settings Page
 * RAM allocation, Java path, game directory, JVM flags, theme, and display settings.
 */

import { useEffect, useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import {
    HiCog6Tooth,
    HiCpuChip,
    HiCommandLine,
    HiFolderOpen,
    HiComputerDesktop,
    HiArrowPath,
    HiCheck,
} from 'react-icons/hi2';

export default function SettingsPage() {
    const { settings, loadSettings, updateSettings, selectJavaPath, selectGameDirectory } = useSettingsStore();
    const [jvmFlags, setJvmFlags] = useState(settings.jvmArgs.join(' '));
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        loadSettings();
    }, []);

    useEffect(() => {
        setJvmFlags(settings.jvmArgs.join(' '));
    }, [settings.jvmArgs]);

    const handleSaveFlags = () => {
        updateSettings({ jvmArgs: jvmFlags.split(' ').filter(Boolean) });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-3xl font-display font-bold text-white">Settings</h1>
                <p className="text-mc-text-secondary mt-1">Configure your launcher preferences</p>
            </div>

            {/* Memory */}
            <div className="glass-panel p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <HiCpuChip className="w-5 h-5 text-mc-green" />
                    <h2 className="text-lg font-semibold text-white">Memory Allocation</h2>
                </div>

                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-mc-text-secondary">Maximum RAM</span>
                            <span className="text-white font-bold text-lg">{(settings.maxMemory / 1024).toFixed(1)} GB</span>
                        </div>
                        <input type="range" min={512} max={16384} step={512} value={settings.maxMemory}
                            onChange={(e) => updateSettings({ maxMemory: Number(e.target.value) })}
                            className="w-full h-2 bg-mc-dark-800 rounded-lg appearance-none cursor-pointer accent-mc-green" />
                        <div className="flex justify-between text-xs text-mc-text-muted mt-1">
                            <span>512 MB</span><span>4 GB</span><span>8 GB</span><span>16 GB</span>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-mc-text-secondary">Minimum RAM</span>
                            <span className="text-white font-medium">{settings.minMemory} MB</span>
                        </div>
                        <input type="range" min={256} max={4096} step={256} value={settings.minMemory}
                            onChange={(e) => updateSettings({ minMemory: Number(e.target.value) })}
                            className="w-full h-2 bg-mc-dark-800 rounded-lg appearance-none cursor-pointer accent-mc-accent" />
                    </div>
                </div>
            </div>

            {/* Java */}
            <div className="glass-panel p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <HiCog6Tooth className="w-5 h-5 text-mc-gold" />
                    <h2 className="text-lg font-semibold text-white">Java Configuration</h2>
                </div>

                <div className="space-y-3">
                    <label className="text-sm text-mc-text-secondary">Java Path</label>
                    <div className="flex gap-2">
                        <input type="text" value={settings.javaPath}
                            onChange={(e) => updateSettings({ javaPath: e.target.value })}
                            className="input-field flex-1" placeholder="java" />
                        <button onClick={selectJavaPath} className="btn-ghost p-3">
                            <HiFolderOpen className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Game Directory */}
            <div className="glass-panel p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <HiFolderOpen className="w-5 h-5 text-mc-accent-light" />
                    <h2 className="text-lg font-semibold text-white">Game Directory</h2>
                </div>

                <div className="flex gap-2">
                    <input type="text" value={settings.gameDirectory}
                        onChange={(e) => updateSettings({ gameDirectory: e.target.value })}
                        className="input-field flex-1" placeholder=".minecraft" />
                    <button onClick={selectGameDirectory} className="btn-ghost p-3">
                        <HiFolderOpen className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* JVM Flags */}
            <div className="glass-panel p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <HiCommandLine className="w-5 h-5 text-mc-red" />
                    <h2 className="text-lg font-semibold text-white">JVM Arguments</h2>
                </div>

                <textarea value={jvmFlags} onChange={(e) => setJvmFlags(e.target.value)}
                    className="input-field font-mono text-sm h-24 resize-none"
                    placeholder="-XX:+UseG1GC -XX:MaxGCPauseMillis=200" />
                <button onClick={handleSaveFlags} className="btn-accent flex items-center gap-2">
                    {saved ? <HiCheck className="w-5 h-5" /> : <HiArrowPath className="w-5 h-5" />}
                    {saved ? 'Saved!' : 'Save Flags'}
                </button>
            </div>

            {/* Display */}
            <div className="glass-panel p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <HiComputerDesktop className="w-5 h-5 text-mc-accent-light" />
                    <h2 className="text-lg font-semibold text-white">Display</h2>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm text-mc-text-secondary mb-1 block">Width</label>
                        <input type="number" value={settings.resolution.width}
                            onChange={(e) => updateSettings({ resolution: { ...settings.resolution, width: Number(e.target.value) } })}
                            className="input-field" />
                    </div>
                    <div>
                        <label className="text-sm text-mc-text-secondary mb-1 block">Height</label>
                        <input type="number" value={settings.resolution.height}
                            onChange={(e) => updateSettings({ resolution: { ...settings.resolution, height: Number(e.target.value) } })}
                            className="input-field" />
                    </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={settings.resolution.fullscreen}
                        onChange={(e) => updateSettings({ resolution: { ...settings.resolution, fullscreen: e.target.checked } })}
                        className="w-4 h-4 rounded accent-mc-accent" />
                    <span className="text-sm text-mc-text-secondary">Fullscreen</span>
                </label>
            </div>

            {/* Preferences */}
            <div className="glass-panel p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">Preferences</h2>
                <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" checked={settings.showSnapshots}
                            onChange={(e) => updateSettings({ showSnapshots: e.target.checked })}
                            className="w-4 h-4 rounded accent-mc-accent" />
                        <span className="text-sm text-mc-text-secondary">Show snapshot versions</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" checked={settings.closeOnLaunch}
                            onChange={(e) => updateSettings({ closeOnLaunch: e.target.checked })}
                            className="w-4 h-4 rounded accent-mc-accent" />
                        <span className="text-sm text-mc-text-secondary">Close launcher when game starts</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" checked={settings.autoUpdate}
                            onChange={(e) => updateSettings({ autoUpdate: e.target.checked })}
                            className="w-4 h-4 rounded accent-mc-accent" />
                        <span className="text-sm text-mc-text-secondary">Auto-check for launcher updates</span>
                    </label>
                </div>
            </div>
        </div>
    );
}
