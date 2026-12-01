import WorkspacePremium from '@mui/icons-material/WorkspacePremium';
import Button from '@mui/material/Button';
import React, { useEffect, useState } from 'react';

import { useApi } from 'hooks/useApi';
import { ACCOUNT_URL, PLANS_URL, PRODUCT_NAMES, type ServerPlan, refreshPlan } from 'utils/premium';

/** Varro: header link to the plans on the Varro website, or the account there once subscribed. */
const PassButton = () => {
    const { user } = useApi();
    const [plan, setPlan] = useState<ServerPlan | null>(null);
    const product = plan?.product;

    useEffect(() => {
        // Check once signed in, and again when the user comes back from the Varro website
        const update = () => {
            void refreshPlan().then(setPlan);
        };
        update();
        window.addEventListener('focus', update);
        return () => window.removeEventListener('focus', update);
    }, [user?.Id]);

    return (
        <Button
            component='a'
            href={product ? ACCOUNT_URL : PLANS_URL}
            target='_blank'
            rel='noopener'
            startIcon={<WorkspacePremium />}
            variant={product ? 'outlined' : 'contained'}
            size='small'
            sx={{ mr: 1, display: { xs: 'none', sm: 'inline-flex' } }}
        >
            {product ? PRODUCT_NAMES[product] : 'Get Varro Pass'}
        </Button>
    );
};

export default PassButton;
