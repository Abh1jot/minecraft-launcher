/**
 * Java Manager
 * Detects installed Java runtimes and validates Java paths.
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface JavaInstallation {
    path: string;
    version: string;
    is64Bit: boolean;
}

class JavaManager {
    /**
     * Detect Java installations on the system.
     */
    detectJava(): JavaInstallation[] {
        const installations: JavaInstallation[] = [];

        // Common Java locations on Windows
        const searchPaths = [
            'java',
            process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', 'java') : null,
            ...this.findWindowsJavaPaths(),
        ].filter(Boolean) as string[];

        for (const javaPath of searchPaths) {
            const info = this.getJavaInfo(javaPath);
            if (info) {
                // Avoid duplicates
                if (!installations.find(i => i.version === info.version && i.is64Bit === info.is64Bit)) {
                    installations.push(info);
                }
            }
        }

        return installations;
    }

    /** Find Java installations in common Windows directories */
    private findWindowsJavaPaths(): string[] {
        const paths: string[] = [];
        const programFiles = [
            process.env['ProgramFiles'] || 'C:\\Program Files',
            process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)',
            path.join(process.env.LOCALAPPDATA || '', 'Programs'),
        ];

        for (const base of programFiles) {
            for (const subdir of ['Java', 'Eclipse Adoptium', 'Zulu', 'AdoptOpenJDK', 'Microsoft']) {
                const javaBase = path.join(base, subdir);
                if (fs.existsSync(javaBase)) {
                    try {
                        const dirs = fs.readdirSync(javaBase);
                        for (const dir of dirs) {
                            const javaBin = path.join(javaBase, dir, 'bin', 'java.exe');
                            if (fs.existsSync(javaBin)) {
                                paths.push(javaBin);
                            }
                        }
                    } catch { /* ignore */ }
                }
            }
        }

        return paths;
    }

    /** Get Java version info from a path */
    getJavaInfo(javaPath: string): JavaInstallation | null {
        try {
            const output = execSync(`"${javaPath}" -version 2>&1`, {
                timeout: 10000,
                encoding: 'utf-8',
            });

            const versionMatch = output.match(/version "(\d+[\w._-]*)"/);
            const is64Bit = output.includes('64-Bit');

            if (versionMatch) {
                return {
                    path: javaPath,
                    version: versionMatch[1],
                    is64Bit,
                };
            }
        } catch { /* Java not found at this path */ }
        return null;
    }

    /** Validate that a Java path is executable */
    validatePath(javaPath: string): boolean {
        return this.getJavaInfo(javaPath) !== null;
    }

    /** Get recommended Java version for a Minecraft version */
    getRecommendedJavaVersion(mcVersion: string): number {
        const versionParts = mcVersion.split('.').map(Number);
        const minor = versionParts[1] || 0;

        if (minor >= 21) return 21; // 1.21+
        if (minor >= 17) return 17; // 1.17-1.20
        return 8; // 1.16 and below
    }
}

export const javaManager = new JavaManager();
export default javaManager;
