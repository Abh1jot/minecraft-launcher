/**
 * Microsoft Authentication
 * Implements the full Microsoft OAuth → Xbox Live → Minecraft authentication flow.
 * Uses the device code flow for Electron compatibility.
 */

import axios from 'axios';

const MICROSOFT_CLIENT_ID = '00000000402b5328'; // Public Minecraft client ID
const MICROSOFT_AUTH_URL = 'https://login.microsoftonline.com/consumers/oauth2/v2.0';
const XBOX_AUTH_URL = 'https://user.auth.xboxlive.com/user/authenticate';
const XSTS_AUTH_URL = 'https://xsts.auth.xboxlive.com/xsts/authorize';
const MC_AUTH_URL = 'https://api.minecraftservices.com/authentication/login_with_xbox';
const MC_PROFILE_URL = 'https://api.minecraftservices.com/minecraft/profile';

export interface DeviceCodeResponse {
    device_code: string;
    user_code: string;
    verification_uri: string;
    expires_in: number;
    interval: number;
}

export interface MicrosoftSession {
    type: 'microsoft';
    username: string;
    uuid: string;
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
}

/**
 * Step 1: Request a device code for authentication.
 * User must visit the verification URI and enter the user code.
 */
export async function requestDeviceCode(): Promise<DeviceCodeResponse> {
    const response = await axios.post(
        `${MICROSOFT_AUTH_URL}/devicecode`,
        new URLSearchParams({
            client_id: MICROSOFT_CLIENT_ID,
            scope: 'XboxLive.signin offline_access',
        }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    return response.data;
}

/**
 * Step 2: Poll for token after user authenticates.
 */
export async function pollForToken(deviceCode: string, interval: number): Promise<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
}> {
    const maxAttempts = 120;

    for (let i = 0; i < maxAttempts; i++) {
        await new Promise(resolve => setTimeout(resolve, interval * 1000));

        try {
            const response = await axios.post(
                `${MICROSOFT_AUTH_URL}/token`,
                new URLSearchParams({
                    client_id: MICROSOFT_CLIENT_ID,
                    grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
                    device_code: deviceCode,
                }).toString(),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );
            return response.data;
        } catch (error: any) {
            const errorCode = error.response?.data?.error;
            if (errorCode === 'authorization_pending') {
                continue; // User hasn't authenticated yet
            }
            if (errorCode === 'slow_down') {
                await new Promise(resolve => setTimeout(resolve, 5000));
                continue;
            }
            throw new Error(`Authentication failed: ${errorCode || error.message}`);
        }
    }
    throw new Error('Authentication timed out');
}

/**
 * Step 3: Authenticate with Xbox Live using the Microsoft token.
 */
export async function authenticateXboxLive(msAccessToken: string): Promise<{ token: string; userHash: string }> {
    const response = await axios.post(XBOX_AUTH_URL, {
        Properties: {
            AuthMethod: 'RPS',
            SiteName: 'user.auth.xboxlive.com',
            RpsTicket: `d=${msAccessToken}`,
        },
        RelyingParty: 'http://auth.xboxlive.com',
        TokenType: 'JWT',
    }, {
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });

    return {
        token: response.data.Token,
        userHash: response.data.DisplayClaims.xui[0].uhs,
    };
}

/**
 * Step 4: Get XSTS token from Xbox Live token.
 */
export async function getXSTSToken(xblToken: string): Promise<{ token: string; userHash: string }> {
    const response = await axios.post(XSTS_AUTH_URL, {
        Properties: {
            SandboxId: 'RETAIL',
            UserTokens: [xblToken],
        },
        RelyingParty: 'rp://api.minecraftservices.com/',
        TokenType: 'JWT',
    }, {
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });

    return {
        token: response.data.Token,
        userHash: response.data.DisplayClaims.xui[0].uhs,
    };
}

/**
 * Step 5: Authenticate with Minecraft using XSTS token.
 */
export async function authenticateMinecraft(xstsToken: string, userHash: string): Promise<{
    accessToken: string;
    expiresIn: number;
}> {
    const response = await axios.post(MC_AUTH_URL, {
        identityToken: `XBL3.0 x=${userHash};${xstsToken}`,
    }, {
        headers: { 'Content-Type': 'application/json' },
    });

    return {
        accessToken: response.data.access_token,
        expiresIn: response.data.expires_in,
    };
}

/**
 * Step 6: Get the player's Minecraft profile.
 */
export async function getMinecraftProfile(mcAccessToken: string): Promise<{
    uuid: string;
    username: string;
}> {
    const response = await axios.get(MC_PROFILE_URL, {
        headers: { Authorization: `Bearer ${mcAccessToken}` },
    });

    return {
        uuid: response.data.id,
        username: response.data.name,
    };
}

/**
 * Full authentication flow using device code.
 * Returns a complete session object.
 */
export async function fullMicrosoftAuth(
    onDeviceCode: (code: DeviceCodeResponse) => void
): Promise<MicrosoftSession> {
    // Step 1: Get device code
    const deviceCode = await requestDeviceCode();
    onDeviceCode(deviceCode);

    // Step 2: Poll for Microsoft token
    const msToken = await pollForToken(deviceCode.device_code, deviceCode.interval);

    // Step 3: Xbox Live auth
    const xbl = await authenticateXboxLive(msToken.access_token);

    // Step 4: XSTS token
    const xsts = await getXSTSToken(xbl.token);

    // Step 5: Minecraft auth
    const mc = await authenticateMinecraft(xsts.token, xsts.userHash);

    // Step 6: Get profile
    const profile = await getMinecraftProfile(mc.accessToken);

    return {
        type: 'microsoft',
        username: profile.username,
        uuid: profile.uuid,
        accessToken: mc.accessToken,
        refreshToken: msToken.refresh_token,
        expiresAt: Date.now() + mc.expiresIn * 1000,
    };
}

/**
 * Refresh an expired Microsoft token.
 */
export async function refreshMicrosoftToken(refreshToken: string): Promise<MicrosoftSession> {
    const response = await axios.post(
        `${MICROSOFT_AUTH_URL}/token`,
        new URLSearchParams({
            client_id: MICROSOFT_CLIENT_ID,
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            scope: 'XboxLive.signin offline_access',
        }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const msToken = response.data;
    const xbl = await authenticateXboxLive(msToken.access_token);
    const xsts = await getXSTSToken(xbl.token);
    const mc = await authenticateMinecraft(xsts.token, xsts.userHash);
    const profile = await getMinecraftProfile(mc.accessToken);

    return {
        type: 'microsoft',
        username: profile.username,
        uuid: profile.uuid,
        accessToken: mc.accessToken,
        refreshToken: msToken.refresh_token,
        expiresAt: Date.now() + mc.expiresIn * 1000,
    };
}
