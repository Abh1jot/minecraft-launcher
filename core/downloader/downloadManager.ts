/**
 * Download Manager
 * High-performance parallel downloader with progress tracking, retry logic, and queuing.
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { EventEmitter } from 'events';

export interface DownloadItem {
    id: string;
    url: string;
    destination: string;
    fileName: string;
    size?: number;
}

export interface DownloadProgress {
    id: string;
    downloaded: number;
    total: number;
    speed: number;
    percentage: number;
    status: 'queued' | 'downloading' | 'completed' | 'failed';
    error?: string;
}

export interface DownloadQueueProgress {
    completedFiles: number;
    totalFiles: number;
    totalDownloaded: number;
    totalSize: number;
    percentage: number;
    currentSpeed: number;
}

class DownloadManager extends EventEmitter {
    private concurrency: number;
    private activeDownloads: number = 0;
    private queue: DownloadItem[] = [];
    private results: Map<string, DownloadProgress> = new Map();
    private retryLimit: number = 3;
    private retryDelay: number = 1000;

    constructor(concurrency = 5) {
        super();
        this.concurrency = concurrency;
    }

    /** Set the maximum number of concurrent downloads */
    setConcurrency(value: number): void {
        this.concurrency = Math.max(1, Math.min(20, value));
    }

    /**
     * Download a single file with progress tracking and retry logic.
     */
    async downloadFile(item: DownloadItem, retryCount = 0): Promise<void> {
        const progress: DownloadProgress = {
            id: item.id,
            downloaded: 0,
            total: item.size || 0,
            speed: 0,
            percentage: 0,
            status: 'downloading',
        };

        this.results.set(item.id, progress);
        this.emit('progress', item.id, progress);

        try {
            // Ensure destination directory exists
            const dir = path.dirname(item.destination);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            const response = await axios.get(item.url, {
                responseType: 'arraybuffer',
                timeout: 60000,
                onDownloadProgress: (event) => {
                    progress.downloaded = event.loaded;
                    progress.total = event.total || item.size || 0;
                    progress.percentage = progress.total > 0
                        ? Math.round((progress.downloaded / progress.total) * 100)
                        : 0;
                    progress.speed = event.rate || 0;
                    this.emit('progress', item.id, { ...progress });
                    this.emitQueueProgress();
                },
            });

            fs.writeFileSync(item.destination, Buffer.from(response.data));

            progress.status = 'completed';
            progress.percentage = 100;
            progress.downloaded = progress.total;
            this.results.set(item.id, progress);
            this.emit('progress', item.id, { ...progress });
            this.emit('completed', item.id);
        } catch (error: any) {
            if (retryCount < this.retryLimit) {
                console.warn(`[DownloadManager] Retrying ${item.fileName} (attempt ${retryCount + 1})`);
                await new Promise(r => setTimeout(r, this.retryDelay * (retryCount + 1)));
                return this.downloadFile(item, retryCount + 1);
            }

            progress.status = 'failed';
            progress.error = error.message || 'Download failed';
            this.results.set(item.id, progress);
            this.emit('progress', item.id, { ...progress });
            this.emit('failed', item.id, progress.error);
        }
    }

    /**
     * Add items to the download queue and start processing.
     */
    async downloadAll(items: DownloadItem[]): Promise<void> {
        this.queue = [...items];
        this.results.clear();

        // Initialize all items as queued
        for (const item of items) {
            this.results.set(item.id, {
                id: item.id,
                downloaded: 0,
                total: item.size || 0,
                speed: 0,
                percentage: 0,
                status: 'queued',
            });
        }

        this.emit('queue-started', items.length);

        return new Promise<void>((resolve, reject) => {
            let completed = 0;
            let failed = 0;
            const total = items.length;

            const processNext = async () => {
                if (this.queue.length === 0 && this.activeDownloads === 0) {
                    if (failed > 0) {
                        this.emit('queue-completed', { completed, failed, total });
                    } else {
                        this.emit('queue-completed', { completed, failed: 0, total });
                    }
                    resolve();
                    return;
                }

                while (this.activeDownloads < this.concurrency && this.queue.length > 0) {
                    const item = this.queue.shift()!;
                    this.activeDownloads++;

                    this.downloadFile(item)
                        .then(() => { completed++; })
                        .catch(() => { failed++; })
                        .finally(() => {
                            this.activeDownloads--;
                            this.emitQueueProgress();
                            processNext();
                        });
                }
            };

            processNext();
        });
    }

    /** Emit aggregated queue progress */
    private emitQueueProgress(): void {
        let completedFiles = 0;
        let totalDownloaded = 0;
        let totalSize = 0;
        let currentSpeed = 0;

        Array.from(this.results.values()).forEach((progress) => {
            if (progress.status === 'completed') completedFiles++;
            totalDownloaded += progress.downloaded;
            totalSize += progress.total;
            if (progress.status === 'downloading') currentSpeed += progress.speed;
        });

        const queueProgress: DownloadQueueProgress = {
            completedFiles,
            totalFiles: this.results.size,
            totalDownloaded,
            totalSize,
            percentage: totalSize > 0 ? Math.round((totalDownloaded / totalSize) * 100) : 0,
            currentSpeed,
        };

        this.emit('queue-progress', queueProgress);
    }

    /** Get current progress for all downloads */
    getAllProgress(): Map<string, DownloadProgress> {
        return new Map(this.results);
    }

    /** Cancel all pending downloads */
    cancelAll(): void {
        this.queue = [];
        this.emit('queue-cancelled');
    }
}

export const downloadManager = new DownloadManager();
export default downloadManager;
