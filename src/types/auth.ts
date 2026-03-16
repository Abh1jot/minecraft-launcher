// Authentication types for the launcher

export interface OfflineAccount {
    type: 'offline';
    username: string;
    uuid: string;
}

export interface MicrosoftAccount {
    type: 'microsoft';
    username: string;
    uuid: string;
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
    xboxGamertag?: string;
    profileImage?: string;
}

export type Account = OfflineAccount | MicrosoftAccount;

export interface AuthState {
    accounts: Account[];
    activeAccount: Account | null;
}

export interface MicrosoftTokenResponse {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    token_type: string;
}

export interface XboxLiveResponse {
    Token: string;
    DisplayClaims: {
        xui: Array<{ uhs: string }>;
    };
}

export interface MinecraftAuthResponse {
    username: string;
    access_token: string;
    token_type: string;
    expires_in: number;
}

export interface MinecraftProfile {
    id: string;
    name: string;
    skins: Array<{
        id: string;
        state: string;
        url: string;
        variant: string;
    }>;
    capes: Array<{
        id: string;
        state: string;
        url: string;
        alias: string;
    }>;
}
