/**
 * Play Page
 * Version management, RAM allocation, Java selection, and launch controls.
 */

import { useEffect, useState } from 'react';
import { useVersionStore } from '../store/versionStore';
import { useSettingsStore } from '../store/settingsStore';
import { useAuthStore } from '../store/authStore';
import {
    HiPlay,
    HiStop,
    HiCube,
    HiCpuChip,
    HiCommandLine,
    HiFolderOpen,
    HiCog6Tooth,
    HiArrowPath,
    HiCheck,
} from 'react-icons/hi2';

export default function PlayPage() {
    const { versions, selectedVersion, installedVersions, isLoading, loadVersions, setSelectedVersion } = useVersionStore();
    const { settings, updateSettings } = useSettingsStore();
    const { activeAccount } = useAuthStore();
    const [isLaunching, setIsLaunching] = useState(false);
    const [launchLog, setLaunchLog] = useState<string[]>([]);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [jvmFlagsInput, setJvmFlagsInput] = useState(settings.jvmArgs.join(' '));

    useEffect(() => {
        loadVersions(settings.showSnapshots);
    }, [settings.showSnapshots]);

    useEffect(() => {
        // Listen for launch events
        window.electronAPI?.launcher.onEvent((event: any) => {
            setLaunchLog((prev) => [...prev.slice(-50), event.message]);
            if (event.type === 'close' || event.type === 'error') {
                setIsLaunching(false);
            }
        });
    }, []);

    const handleLaunch = async () => {
        if (!selectedVersion || !activeAccount) return;
        setIsLaunching(true);
        setLaunchLog(['Starting launch process...']);

        try {
            await window.electronAPI?.launcher.launch({
                version: selectedVersion,
                username: activeAccount.username,
                uuid: activeAccount.uuid,
                accessToken: activeAccount.accessToken || '',
            });
        } catch (error: any) {
            setLaunchLog((prev) => [...prev, `Error: ${error.message}`]);
            setIsLaunching(false);
        }
    };

    const handleKill = async () => {
        await window.electronAPI?.launcher.kill();
        setIsLaunching(false);
        setLaunchLog((prev) => [...prev, 'Game process terminated']);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-display font-bold text-white">Play Minecraft</h1>
                    <p className="text-mc-text-secondary mt-1">Select a version and launch the game</p>
                </div>
                <button onClick={() => loadVersions(settings.showSnapshots)} className="btn-ghost flex items-center gap-2">
                    <HiArrowPath className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Version Selection + Launch */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Version Selector */}
                    <div className="glass-panel p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <HiCube className="w-5 h-5 text-mc-accent-light" />
                            <h2 className="text-lg font-semibold text-white">Version</h2>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto pr-2">
                            {versions.slice(0, 40).map((v: any) => {
                                const installed = installedVersions.includes(v.id);
                                return (
                                    <button
                                        key={v.id}
                                        onClick={() => setSelectedVersion(v.id)}
                                        className={`relative p-3 rounded-xl text-left transition-all duration-200 border ${selectedVersion === v.id
                                                ? 'bg-mc-accent/20 border-mc-accent/40 text-white'
                                                : 'bg-mc-dark-800/50 border-white/5 text-mc-text-secondary hover:bg-white/5 hover:border-white/10'
                                            }`}
                                    >
                                        <p className="text-sm font-medium truncate">{v.id}</p>
                                        <p className="text-xs text-mc-text-muted mt-1">{v.type}</p>
                                        {installed && (
                                            <HiCheck className="absolute top-2 right-2 w-4 h-4 text-mc-green" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Launch Button */}
                    <div className="glass-panel p-6 flex flex-col items-center gap-4">
                        {!activeAccount ? (
                            <p className="text-mc-text-secondary text-center">
                                Please log in from the <span className="text-mc-accent-light font-medium">Accounts</span> page to play.
                            </p>
                        ) : (
                            <>
                                <p className="text-mc-text-secondary">
                                    Playing as <span className="text-white font-medium">{activeAccount.username}</span>
                                    {selectedVersion && <> · Version <span className="text-mc-accent-light font-medium">{selectedVersion}</span></>}
                                </p>
                                {!isLaunching ? (
                                    <button onClick={handleLaunch} className="btn-play flex items-center gap-3 w-full max-w-sm justify-center" disabled={!selectedVersion}>
                                        <HiPlay className="w-6 h-6" />
                                        <span>LAUNCH GAME</span>
                                    </button>
                                ) : (
                                    <button onClick={handleKill} className="px-8 py-4 rounded-xl font-bold text-white text-lg bg-mc-red hover:bg-mc-red-light transition-all flex items-center gap-3 w-full max-w-sm justify-center">
                                        <HiStop className="w-6 h-6" />
                                        <span>STOP</span>
                                    </button>
                                )}
                            </>
                        )}
                    </div>

                    {/* Launch Log */}
                    {launchLog.length > 0 && (
                        <div className="glass-panel p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <HiCommandLine className="w-4 h-4 text-mc-text-muted" />
                                <h3 className="text-sm font-medium text-mc-text-secondary">Launch Log</h3>
                            </div>
                            <div className="bg-mc-dark-900/80 rounded-lg p-3 max-h-40 overflow-y-auto font-mono text-xs text-mc-text-muted space-y-1">
                                {launchLog.map((line, i) => (
                                    <p key={i}>{line}</p>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Settings */}
                <div className="space-y-6">
                    {/* RAM Allocation */}
                    <div className="glass-panel p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <HiCpuChip className="w-5 h-5 text-mc-green" />
                            <h2 className="text-lg font-semibold text-white">RAM Allocation</h2>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-mc-text-secondary">Max Memory</span>
                                <span className="text-white font-medium">{settings.maxMemory} MB</span>
                            </div>
                            <input
                                type="range"
                                min={512}
                                max={16384}
                                step={512}
                                value={settings.maxMemory}
                                onChange={(e) => updateSettings({ maxMemory: Number(e.target.value) })}
                                className="w-full h-2 bg-mc-dark-800 rounded-lg appearance-none cursor-pointer accent-mc-accent"
                            />
                            <div className="flex justify-between text-xs text-mc-text-muted">
                                <span>512 MB</span>
                                <span>16 GB</span>
                            </div>
                        </div>
                    </div>

                    {/* Java Path */}
                    <div className="glass-panel p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <HiCog6Tooth className="w-5 h-5 text-mc-gold" />
                            <h2 className="text-lg font-semibold text-white">Java</h2>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={settings.javaPath}
                                    onChange={(e) => updateSettings({ javaPath: e.target.value })}
                                    className="input-field text-sm"
                                    placeholder="java"
                                />
                                <button
                                    onClick={() => window.electronAPI?.shell.selectFile([{ name: 'Java', extensions: ['exe', ''] }])}
                                    className="btn-ghost p-3"
                                >
                                    <HiFolderOpen className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Advanced */}
                    <div className="glass-panel p-6">
                        <button
                            onClick={() => setShowAdvanced(!showAdvanced)}
                            className="flex items-center justify-between w-full"
                        >
                            <div className="flex items-center gap-2">
                                <HiCommandLine className="w-5 h-5 text-mc-accent-light" />
                                <h2 className="text-lg font-semibold text-white">Advanced</h2>
                            </div>
                            <span className="text-mc-text-muted text-sm">{showAdvanced ? 'Hide' : 'Show'}</span>
                        </button>

                        {showAdvanced && (
                            <div className="mt-4 space-y-3">
                                <div>
                                    <label className="text-sm text-mc-text-secondary mb-1 block">JVM Flags</label>
                                    <textarea
                                        value={jvmFlagsInput}
                                        onChange={(e) => setJvmFlagsInput(e.target.value)}
                                        onBlur={() => updateSettings({ jvmArgs: jvmFlagsInput.split(' ').filter(Boolean) })}
                                        className="input-field text-sm font-mono h-20 resize-none"
                                        placeholder="-XX:+UseG1GC -Xmx4G"
                                    />
                                </div>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.showSnapshots}
                                        onChange={(e) => updateSettings({ showSnapshots: e.target.checked })}
                                        className="w-4 h-4 rounded accent-mc-accent"
                                    />
                                    <span className="text-sm text-mc-text-secondary">Show snapshots</span>
                                </label>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
