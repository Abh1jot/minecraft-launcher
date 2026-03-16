/**
 * Minecraft Launcher Core
 * Handles the actual process of launching Minecraft using minecraft-launcher-core.
 */

import * as path from 'path';
import * as fs from 'fs';
import { EventEmitter } from 'events';

export interface LaunchConfig {
    version: string;
    gameDirectory: string;
    javaPath: string;
    maxMemory: number;
    minMemory: number;
    username: string;
    uuid: string;
    accessToken: string;
    userType: 'legacy' | 'mojang' | 'msa';
    jvmArgs: string[];
    resolution?: { width: number; height: number };
}

export interface LaunchEvent {
    type: 'progress' | 'data' | 'close' | 'error';
    message: string;
    data?: any;
}

class MinecraftLauncher extends EventEmitter {
    private isLaunching = false;
    private gameProcess: any = null;

    /**
     * Launch Minecraft with the given configuration.
     * Uses minecraft-launcher-core for the heavy lifting.
     */
    async launch(config: LaunchConfig): Promise<void> {
        if (this.isLaunching) {
            throw new Error('A launch is already in progress');
        }

        this.isLaunching = true;
        this.emit('launch-event', {
            type: 'progress',
            message: 'Preparing to launch Minecraft...',
        } as LaunchEvent);

        try {
            // Ensure game directory exists
            if (!fs.existsSync(config.gameDirectory)) {
                fs.mkdirSync(config.gameDirectory, { recursive: true });
            }

            // Dynamic import of minecraft-launcher-core
            const { Client, Authenticator } = await import('minecraft-launcher-core');
            const launcher = new Client();

            const launchOptions: any = {
                authorization: {
                    access_token: config.accessToken,
                    client_token: config.uuid,
                    uuid: config.uuid,
                    name: config.username,
                    user_properties: '{}',
                },
                root: config.gameDirectory,
                version: {
                    number: config.version,
                    type: config.userType === 'msa' ? 'release' : 'release',
                },
                memory: {
                    max: `${config.maxMemory}M`,
                    min: `${config.minMemory}M`,
                },
                javaPath: config.javaPath || 'java',
                customArgs: config.jvmArgs,
            };

            if (config.resolution) {
                launchOptions.window = {
                    width: config.resolution.width,
                    height: config.resolution.height,
                };
            }

            // Listen for launcher events
            launcher.on('debug', (e: string) => {
                this.emit('launch-event', { type: 'data', message: e } as LaunchEvent);
            });

            launcher.on('data', (e: string) => {
                this.emit('launch-event', { type: 'data', message: e } as LaunchEvent);
            });

            launcher.on('progress', (e: any) => {
                this.emit('launch-event', {
                    type: 'progress',
                    message: `Downloading: ${e.type} - ${e.task}/${e.total}`,
                    data: e,
                } as LaunchEvent);
            });

            launcher.on('download-status', (e: any) => {
                this.emit('launch-event', {
                    type: 'progress',
                    message: `Download: ${e.name} (${e.current}/${e.total})`,
                    data: e,
                } as LaunchEvent);
            });

            this.emit('launch-event', {
                type: 'progress',
                message: `Launching Minecraft ${config.version}...`,
            } as LaunchEvent);

            // Launch the game
            this.gameProcess = await launcher.launch(launchOptions);

            this.gameProcess.on('close', (code: number) => {
                this.isLaunching = false;
                this.gameProcess = null;
                this.emit('launch-event', {
                    type: 'close',
                    message: `Minecraft exited with code ${code}`,
                    data: { exitCode: code },
                } as LaunchEvent);
            });

            this.gameProcess.on('error', (err: Error) => {
                this.isLaunching = false;
                this.gameProcess = null;
                this.emit('launch-event', {
                    type: 'error',
                    message: `Launch error: ${err.message}`,
                } as LaunchEvent);
            });

        } catch (error: any) {
            this.isLaunching = false;
            this.emit('launch-event', {
                type: 'error',
                message: `Failed to launch: ${error.message}`,
            } as LaunchEvent);
            throw error;
        }
    }

    /** Kill the running game process */
    kill(): void {
        if (this.gameProcess) {
            this.gameProcess.kill();
            this.gameProcess = null;
            this.isLaunching = false;
        }
    }

    /** Check if a launch is currently in progress */
    isRunning(): boolean {
        return this.isLaunching;
    }
}

export const minecraftLauncher = new MinecraftLauncher();
export default minecraftLauncher;
