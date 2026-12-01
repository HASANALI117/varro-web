import confirm from 'components/confirm/confirm';
import { ServerConnections } from 'lib/jellyfin-apiclient';

// Plans are stored in the user's server-side display prefs (id 'varro', client 'varro').

/** Varro homepage (plans, checkout, account). Served by the same server under /web/site/. */
export const SITE_URL = 'site/index.html';

export type Product = 'pass' | 'remote';
export type Feature = 'remote' | 'downloads' | 'parental' | 'backup';

export interface Subscription {
    product: Product
    billing: 'monthly' | 'yearly'
    since: string
    renews: string | null
    receipt: string
}

export const PRODUCT_NAMES: Record<Product, string> = { pass: 'Varro Pass', remote: 'Varro Remote' };

/** Features each product unlocks. Varro Remote only unlocks remote access. */
const UNLOCKS: Record<Product, Feature[]> = {
    pass: ['remote', 'downloads', 'parental', 'backup'],
    remote: ['remote']
};

const FEATURE_TEXT: Record<Feature, string> = {
    remote: 'Remote access lets you stream your library when you are away from home. It comes with Varro Remote or Varro Pass.',
    downloads: 'Offline downloads are part of Varro Pass. Upgrade to save movies and shows to your devices.',
    parental: 'Parental controls are part of Varro Pass. Upgrade to set ratings limits and schedules for children.',
    backup: 'Automatic backup of your library is part of Varro Pass.'
};

let cached: Subscription | null = null;

/** Re-reads the subscription from the server (it may have been bought on the homepage since). */
export async function refreshSubscription(): Promise<Subscription | null> {
    const api = ServerConnections.currentApiClient();
    const userId = api?.getCurrentUserId();
    if (!api || !userId) {
        cached = null;
        return null;
    }
    try {
        const prefs = await api.getJSON(api.getUrl('DisplayPreferences/varro', { userId, client: 'varro' }));
        const raw = prefs?.CustomPrefs?.subscription;
        cached = raw ? JSON.parse(raw) as Subscription : null;
    } catch {
        cached = null;
    }
    return cached;
}

export const getSubscription = () => cached;

export const hasFeature = (feature: Feature) => !!cached && UNLOCKS[cached.product].includes(feature);

export const openPlans = () => window.open(SITE_URL + '#plans', '_blank', 'noopener');

/** True if the user may use the feature; otherwise shows the upsell and returns false. */
export async function requireFeature(feature: Feature): Promise<boolean> {
    await refreshSubscription();
    if (hasFeature(feature)) return true;
    confirm({
        title: feature === 'remote' ? 'Varro Remote' : 'Varro Pass',
        text: FEATURE_TEXT[feature],
        confirmText: 'See plans'
    }).then(openPlans).catch(() => { /* dismissed */ });
    return false;
}

export const featureText = (feature: Feature) => FEATURE_TEXT[feature];
