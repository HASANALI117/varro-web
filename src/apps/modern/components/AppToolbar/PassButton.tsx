import WorkspacePremium from '@mui/icons-material/WorkspacePremium';
import Button from '@mui/material/Button';
import React, { useEffect, useState } from 'react';

import { useApi } from 'hooks/useApi';
import { PRODUCT_NAMES, SITE_URL, type Subscription, refreshSubscription } from 'utils/premium';

/** Varro: header link to the homepage plans (or the user's account there once subscribed). */
const PassButton = () => {
    const { user } = useApi();
    const [sub, setSub] = useState<Subscription | null>(null);

    useEffect(() => {
        // Check once signed in, and again when the user comes back from the homepage
        const update = () => {
            void refreshSubscription().then(setSub);
        };
        update();
        window.addEventListener('focus', update);
        return () => window.removeEventListener('focus', update);
    }, [user?.Id]);

    return (
        <Button
            component='a'
            href={SITE_URL + (sub ? '#account' : '#plans')}
            target='_blank'
            rel='noopener'
            startIcon={<WorkspacePremium />}
            variant={sub ? 'outlined' : 'contained'}
            size='small'
            sx={{ mr: 1, display: { xs: 'none', sm: 'inline-flex' } }}
        >
            {sub ? PRODUCT_NAMES[sub.product] : 'Get Varro Pass'}
        </Button>
    );
};

export default PassButton;
