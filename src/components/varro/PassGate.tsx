import WorkspacePremium from '@mui/icons-material/WorkspacePremium';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { type FC, type ReactNode, useEffect, useState } from 'react';

import Loading from 'components/loading/LoadingComponent';
import Page from 'components/Page';
import { type Feature, SITE_URL, featureText, hasFeature, refreshSubscription } from 'utils/premium';

/** Small "Remote" / "Pass" badge for menu items and tabs of paid features. */
export const PassChip: FC<{ feature: Feature }> = ({ feature }) => (
    <Chip
        label={feature === 'remote' ? 'Remote' : 'Pass'}
        size='small'
        color='primary'
        sx={{ ml: 1, height: 18, fontSize: '0.7rem', fontWeight: 700, verticalAlign: 'middle' }}
    />
);

/**
 * Renders children only if the signed-in user's subscription unlocks the feature,
 * otherwise an upsell linking to the plans on the Varro homepage.
 */
export const PassGate: FC<{ feature: Feature, title: string, fullPage?: boolean, children: ReactNode }> = ({ feature, title, fullPage, children }) => {
    const [unlocked, setUnlocked] = useState<boolean | null>(null);

    useEffect(() => {
        void refreshSubscription().then(() => setUnlocked(hasFeature(feature)));
    }, [feature]);

    if (unlocked === null) return <Loading />;
    // eslint-disable-next-line react/jsx-no-useless-fragment -- keeps one return type
    if (unlocked) return <>{children}</>;

    const upsell = (
        <Stack spacing={2} alignItems='flex-start' sx={{ maxWidth: 560, py: 2 }}>
            <Typography variant='h2' sx={{ display: 'flex', alignItems: 'center' }}>
                {title}<PassChip feature={feature} />
            </Typography>
            <Typography color='text.secondary'>{featureText(feature)}</Typography>
            <Button
                component='a'
                href={SITE_URL + '#plans'}
                target='_blank'
                rel='noopener'
                startIcon={<WorkspacePremium />}
            >
                See plans
            </Button>
        </Stack>
    );
    if (!fullPage) return upsell;
    return (
        <Page id='varroPassGatePage' title={title} className='type-interior mainAnimatedPage'>
            <Box className='content-primary'>{upsell}</Box>
        </Page>
    );
};

/** Wraps a whole dashboard page so it is locked behind a subscription. */
export const withPassGate = (feature: Feature, title: string, PageComponent: FC) => {
    const Gated: FC = () => (
        <PassGate
            feature={feature}
            title={title}
            fullPage
        >
            <PageComponent />
        </PassGate>
    );
    return Gated;
};
