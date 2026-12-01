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

let cached: ServerPlan | null = null;

const currentServerId = (): string | undefined => ServerConnections.currentApiClient()?.serverId();

/** Asks the Varro website which plan this server's linked account has. */
export async function refreshPlan(): Promise<ServerPlan | null> {
    const serverId = currentServerId();
    if (!serverId) {
        cached = null;
        return null;
    }
    try {
        const res = await fetch(`${VARRO_SITE_URL}/api/servers/${encodeURIComponent(serverId)}/plan`);
        cached = res.ok ? await res.json() as ServerPlan : null;
    } catch {
        cached = null; // site unreachable: behave as Free
    }
    return cached;
}

export const getPlan = () => cached;

export const hasFeature = (feature: Feature) => !!cached?.product && UNLOCKS[cached.product].includes(feature);

export const openPlans = () => window.open(PLANS_URL, '_blank', 'noopener');

/** Starts linking this server to a Varro account. */
export async function startLink(serverId: string, serverName: string): Promise<{ id: string, code: string }> {
    const res = await fetch(`${VARRO_SITE_URL}/api/pins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId, serverName })
    });
    if (!res.ok) throw new Error(`Varro site: ${res.status}`);
    return res.json();
}

export async function linkStatus(id: string): Promise<'pending' | 'linked' | 'expired'> {
    const res = await fetch(`${VARRO_SITE_URL}/api/pins/${encodeURIComponent(id)}`);
    if (!res.ok) return 'expired';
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
