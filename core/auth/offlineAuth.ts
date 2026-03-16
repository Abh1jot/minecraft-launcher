/**
 * Offline Authentication
 * Generates an offline session with a username-based UUID.
 */

import { v4 as uuidv4, v5 as uuidv5 } from 'uuid';

const OFFLINE_NAMESPACE = '00000000-0000-0000-0000-000000000000';

export interface OfflineSession {
    type: 'offline';
    username: string;
    uuid: string;
    accessToken: string;
}

/**
 * Creates an offline authentication session.
 * Generates a deterministic UUID from the username so the same
 * username always produces the same UUID.
 */
export function createOfflineSession(username: string): OfflineSession {
    if (!username || username.trim().length === 0) {
        throw new Error('Username cannot be empty');
    }

    if (username.length < 3 || username.length > 16) {
        throw new Error('Username must be between 3 and 16 characters');
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        throw new Error('Username can only contain letters, numbers, and underscores');
    }

    // Generate a deterministic UUID from the username
    const uuid = uuidv5(username, OFFLINE_NAMESPACE);

    return {
        type: 'offline',
        username: username.trim(),
        uuid: uuid.replace(/-/g, ''),
        accessToken: uuidv4().replace(/-/g, ''),
    };
}

/**
 * Validates an offline session is still usable.
 */
export function validateOfflineSession(session: OfflineSession): boolean {
    return Boolean(session.username && session.uuid && session.accessToken);
}
