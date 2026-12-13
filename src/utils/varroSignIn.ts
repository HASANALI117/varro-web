import type { AuthenticationResult } from '@jellyfin/sdk/lib/generated-client/models/authentication-result';
import type { ApiClient } from 'jellyfin-apiclient';

import { VARRO_SITE_URL } from './premium';

// Sign in with Varro: accounts live on the Varro website. It sends the browser back here with a one-time
// code, and this server's Varro Accounts plugin turns the code into a session.

const STATE_KEY = 'varro-sign-in-state';

/** Sends the browser to the Varro website to sign in. */
export function startVarroSignIn(serverId: string) {
    // Unguessable, so another site cannot finish a sign-in it started; every browser Varro supports has it
    // eslint-disable-next-line compat/compat
    const state = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem(STATE_KEY, state);
    window.location.assign(`${VARRO_SITE_URL}/authorize?${new URLSearchParams({ server: serverId, state })}`);
}

/**
 * The code the website sent back, taken out of the address bar so it is used once and not left in history.
 * null when there is none; an error when it does not belong to a sign-in started in this tab.
 */
export function takeVarroCode(): { code: string } | { error: string } | null {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('varro_code');
    const state = params.get('varro_state');
    if (code === null && state === null) return null;

    params.delete('varro_code');
    params.delete('varro_state');
    const rest = params.toString();
    const search = rest ? `?${rest}` : '';
    window.history.replaceState(window.history.state, '', window.location.pathname + search + window.location.hash);

    const expected = sessionStorage.getItem(STATE_KEY);
    sessionStorage.removeItem(STATE_KEY);
    if (!code || !state || state !== expected) return { error: 'That sign-in did not start here. Press Sign in with Varro again.' };
    return { code };
}

/** Swaps the code for a session on this server, then saves it the way a password sign-in does. */
export async function finishVarroSignIn(apiClient: ApiClient, code: string): Promise<AuthenticationResult> {
    const res = await fetch(apiClient.getUrl('Varro/SignIn'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            Code: code,
            App: apiClient.appName(),
            AppVersion: apiClient.appVersion(),
            DeviceId: apiClient.deviceId(),
            DeviceName: apiClient.deviceName()
        })
    }).catch(() => null);
    if (!res) throw new Error('Could not reach this server. Try again.');
    if (res.status === 404) throw new Error('This server does not have the Varro Accounts plugin.');
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? `Sign in with Varro failed (${res.status}).`);

    // Set by the connection manager: stores the server, token and user, like after a password sign-in
    const withHook = apiClient as ApiClient & { onAuthenticated?: (client: ApiClient, result: AuthenticationResult) => Promise<unknown> };
    await withHook.onAuthenticated?.(apiClient, body);
    return body;
}
