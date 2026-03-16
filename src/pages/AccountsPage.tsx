/**
 * Accounts Page
 * Login with offline or Microsoft accounts, manage multiple accounts.
 */

import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import {
    HiUserCircle,
    HiPlus,
    HiTrash,
    HiCheck,
    HiArrowPath,
    HiGlobeAlt,
    HiCommandLine,
    HiClipboard,
} from 'react-icons/hi2';

export default function AccountsPage() {
    const { accounts, activeAccount, isLoading, error, loadAccounts, loginOffline, loginMicrosoft, switchAccount, removeAccount, clearError } = useAuthStore();
    const [showLogin, setShowLogin] = useState(false);
    const [loginTab, setLoginTab] = useState<'offline' | 'microsoft'>('offline');
    const [username, setUsername] = useState('');
    const [deviceCode, setDeviceCode] = useState<{ userCode: string; verificationUri: string } | null>(null);

    useEffect(() => {
        loadAccounts();
        // Listen for device code from Microsoft auth
        window.electronAPI?.auth.onDeviceCode((data) => {
            setDeviceCode(data);
        });
    }, []);

    const handleOfflineLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim()) return;
        await loginOffline(username.trim());
        setUsername('');
        setShowLogin(false);
    };

    const handleMicrosoftLogin = async () => {
        setDeviceCode(null);
        await loginMicrosoft();
        setShowLogin(false);
        setDeviceCode(null);
    };

    const copyCode = () => {
        if (deviceCode) {
            navigator.clipboard.writeText(deviceCode.userCode);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-display font-bold text-white">Accounts</h1>
                    <p className="text-mc-text-secondary mt-1">Manage your Minecraft accounts</p>
                </div>
                <button onClick={() => setShowLogin(!showLogin)} className="btn-accent flex items-center gap-2">
                    <HiPlus className="w-5 h-5" />
                    Add Account
                </button>
            </div>

            {/* Error Display */}
            {error && (
                <div className="glass-panel p-4 border-mc-red/30 bg-mc-red/10 flex items-center justify-between">
                    <p className="text-sm text-mc-red-light">{error}</p>
                    <button onClick={clearError} className="text-mc-text-muted hover:text-white">✕</button>
                </div>
            )}

            {/* Login Form */}
            {showLogin && (
                <div className="glass-panel p-6 space-y-4 animate-fade-in">
                    {/* Login Tabs */}
                    <div className="flex gap-2">
                        <button onClick={() => setLoginTab('offline')}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${loginTab === 'offline' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'}`}>
                            <span className="flex items-center gap-2"><HiCommandLine className="w-4 h-4" /> Offline</span>
                        </button>
                        <button onClick={() => setLoginTab('microsoft')}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${loginTab === 'microsoft' ? 'bg-mc-accent/20 text-mc-accent-light border border-mc-accent/30' : 'text-mc-text-secondary hover:bg-white/5 border border-transparent'}`}>
                            <span className="flex items-center gap-2"><HiGlobeAlt className="w-4 h-4" /> Microsoft</span>
                        </button>
                    </div>

                    {loginTab === 'offline' ? (
                        <form onSubmit={handleOfflineLogin} className="space-y-4">
                            <div>
                                <label className="text-sm text-mc-text-secondary mb-1 block">Username</label>
                                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                                    className="input-field" placeholder="Enter your username (3-16 chars)"
                                    minLength={3} maxLength={16} pattern="[a-zA-Z0-9_]+" />
                            </div>
                            <button type="submit" className="btn-accent w-full" disabled={isLoading}>
                                {isLoading ? <HiArrowPath className="w-5 h-5 animate-spin mx-auto" /> : 'Login Offline'}
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            {!deviceCode ? (
                                <div className="text-center space-y-4">
                                    <p className="text-mc-text-secondary">Click below to start Microsoft authentication.</p>
                                    <button onClick={handleMicrosoftLogin} className="btn-accent w-full" disabled={isLoading}>
                                        {isLoading ? (
                                            <span className="flex items-center gap-2 justify-center">
                                                <HiArrowPath className="w-5 h-5 animate-spin" /> Authenticating...
                                            </span>
                                        ) : (
                                            'Sign in with Microsoft'
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center space-y-4">
                                    <p className="text-mc-text-secondary">Open the following URL and enter the code:</p>
                                    <a href="#" onClick={() => window.electronAPI?.shell.openExternal(deviceCode.verificationUri)}
                                        className="text-mc-accent-light hover:underline text-sm">{deviceCode.verificationUri}</a>
                                    <div className="flex items-center justify-center gap-3">
                                        <code className="text-2xl font-bold text-white bg-mc-dark-800 px-6 py-3 rounded-xl tracking-widest">
                                            {deviceCode.userCode}
                                        </code>
                                        <button onClick={copyCode} className="btn-ghost p-3" title="Copy code">
                                            <HiClipboard className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <p className="text-xs text-mc-text-muted">Waiting for authentication...</p>
                                    <HiArrowPath className="w-6 h-6 animate-spin mx-auto text-mc-accent-light" />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Account List */}
            <div className="space-y-3">
                {accounts.map((account: any) => (
                    <div key={account.uuid}
                        className={`glass-panel p-5 flex items-center justify-between transition-all ${activeAccount?.uuid === account.uuid ? 'border-mc-green/30 ring-1 ring-mc-green/20' : ''
                            }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${account.type === 'microsoft' ? 'bg-blue-500/20' : 'bg-mc-accent/20'
                                }`}>
                                <HiUserCircle className={`w-7 h-7 ${account.type === 'microsoft' ? 'text-blue-400' : 'text-mc-accent-light'
                                    }`} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-semibold text-white">{account.username}</h3>
                                    {activeAccount?.uuid === account.uuid && (
                                        <span className="tag-green text-[10px] py-0.5">Active</span>
                                    )}
                                </div>
                                <p className="text-xs text-mc-text-muted capitalize">{account.type} account</p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            {activeAccount?.uuid !== account.uuid && (
                                <button onClick={() => switchAccount(account.uuid)}
                                    className="btn-ghost flex items-center gap-1 text-mc-green">
                                    <HiCheck className="w-4 h-4" /> Switch
                                </button>
                            )}
                            <button onClick={() => removeAccount(account.uuid)}
                                className="btn-ghost flex items-center gap-1 text-mc-red">
                                <HiTrash className="w-4 h-4" /> Remove
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {accounts.length === 0 && !showLogin && (
                <div className="text-center py-16 text-mc-text-muted">
                    <HiUserCircle className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p className="text-lg">No accounts added</p>
                    <p className="text-sm mt-1">Add an offline or Microsoft account to get started</p>
                </div>
            )}
        </div>
    );
}
