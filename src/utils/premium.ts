import confirm from 'components/confirm/confirm';
import { ServerConnections } from 'lib/jellyfin-apiclient';

// Plans are managed on the Varro website (varro-site). The server is linked to a Varro account with a PIN,
// and the app queries the site for that account's active plan.

/** Varro website. Change here when the site is hosted. */
export const VARRO_SITE_URL = 'http://localhost:4000';
export const PLANS_URL = `${VARRO_SITE_URL}/#plans`;
export const ACCOUNT_URL = `${VARRO_SITE_URL}/account`;
export const LINK_URL = `${VARRO_SITE_URL}/link`;

export type Product = 'pass' | 'remote';
export type Feature = 'remote' | 'downloads' | 'parental' | 'backup';

export interface ServerPlan {
    linked: boolean
    product: Product | null
    billing: 'monthly' | 'yearly' | null
    renewsAt: string | null
}

export const PRODUCT_NAMES: Record<Product, string> = { pass: 'Varro Pass', remote: 'Varro Remote' };

/** Features each product unlocks. Varro Remote only unlocks remote access. */
const UNLOCKS: Record<Product, Feature[]> = {
    pass: [ 'remote', 'downloads', 'parental', 'backup' ],
    remote: [ 'remote' ]
};

const FEATURE_TEXT: Record<Feature, string> = {
    remote: 'Remote access lets you stream your library when you are away from home. It comes with Varro Remote or Varro Pass.',
    downloads: 'Offline downloads are part of Varro Pass. Upgrade to save movies and shows to your devices.',
    parental: 'Parental controls are part of Varro Pass. Upgrade to set ratings limits and schedules for children.',
    backup: 'Automatic backup of your library is part of Varro Pass.'
};

/** Last plan fetched, tagged with the server it belongs to. */
let cached: { serverId: string, plan: ServerPlan | null } | null = null;

export const currentServerId = (): string | undefined => ServerConnections.currentApiClient()?.serverId();

const planKey = (serverId: string) => `varro-plan:${serverId}`;

function storedPlan(serverId: string): ServerPlan | null {
    try {
        const raw = localStorage.getItem(planKey(serverId));
        return raw ? JSON.parse(raw) as ServerPlan : null;
    } catch {
        return null;
    }
}

/**
 * Asks the Varro website which plan this server's linked account has.
 * Null when there is no server, or the site can't be reached and no plan was stored for this server.
 */
export async function refreshPlan(): Promise<ServerPlan | null> {
    const serverId = currentServerId();
    if (!serverId) {
        cached = null;
        return null;
    }
    let plan: ServerPlan | null;
    try {
        const res = await fetch(`${VARRO_SITE_URL}/api/servers/${encodeURIComponent(serverId)}/plan`);
        if (!res.ok) throw new Error(`Varro site: ${res.status}`);
        plan = await res.json() as ServerPlan;
        try {
            localStorage.setItem(planKey(serverId), JSON.stringify(plan));
        } catch { /* storage unavailable */ }
    } catch {
        // Site unreachable: fall back to the last stored plan for this server, or treat as Free.
        plan = storedPlan(serverId);
    }
    // The user may have switched servers while the request was in flight
    if (serverId === currentServerId()) cached = { serverId, plan };
    return plan;
}

export const hasFeature = (feature: Feature) => {
    const plan = cached?.serverId === currentServerId() ? cached?.plan : null;
    return !!plan?.product && UNLOCKS[plan.product].includes(feature);
};

export const openPlans = () => window.open(PLANS_URL, '_blank', 'noopener');

export interface LinkPin {
    id: string
    code: string
    /** ISO date */
    expiresAt: string
}

/**
 * Starts linking this server to a Varro account. appUrl is this app's folder (e.g. http://host:8096/web/),
 * where Sign in with Varro returns to.
 */
export async function startLink(serverId: string, serverName: string): Promise<LinkPin> {
    const res = await fetch(`${VARRO_SITE_URL}/api/pins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId, serverName, appUrl: new URL('.', window.location.href).href })
    });
    if (!res.ok) throw new Error(`Varro site: ${res.status}`);
    return res.json();
}

/**
 * Tells this server's Varro plugin which account the claimed PIN linked it to (administrators only). Sign in with
 * Varro works only for that account and the people it invites, so linking the server from elsewhere cannot make
 * someone else its administrator.
 */
export async function recordOwner(pinId: string): Promise<void> {
    const apiClient = ServerConnections.currentApiClient();
    if (!apiClient) throw new Error('Not connected to a server');
    await apiClient.ajax({
        type: 'POST',
        url: apiClient.getUrl('Varro/Owner'),
        data: JSON.stringify({ PinId: pinId }),
        contentType: 'application/json'
    });
}

/** Status of a link PIN. Throws if the site can't be reached or fails. */
export async function linkStatus(id: string): Promise<'pending' | 'linked' | 'expired'> {
    const res = await fetch(`${VARRO_SITE_URL}/api/pins/${encodeURIComponent(id)}`);
    if (res.status === 404) return 'expired'; // unknown PIN
    if (!res.ok) throw new Error(`Varro site: ${res.status}`);
    return (await res.json() as { status: 'pending' | 'linked' | 'expired' }).status;
}

/** True if the user may use the feature; otherwise shows the upsell and returns false. */
export async function requireFeature(feature: Feature): Promise<boolean> {
    await refreshPlan();
    if (hasFeature(feature)) return true;
    confirm({
        title: feature === 'remote' ? 'Varro Remote' : 'Varro Pass',
        text: FEATURE_TEXT[feature],
        confirmText: 'See plans'
    }).then(openPlans).catch(() => { /* dismissed */ });
    return false;
}

export const featureText = (feature: Feature) => FEATURE_TEXT[feature];
