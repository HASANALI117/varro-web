import WorkspacePremium from '@mui/icons-material/WorkspacePremium';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useCallback, useEffect, useState } from 'react';

import Loading from 'components/loading/LoadingComponent';
import Page from 'components/Page';
import { useSystemInfo } from 'hooks/useSystemInfo';
import {
    ACCOUNT_URL, LINK_URL, PLANS_URL, PRODUCT_NAMES, type ServerPlan, linkStatus, refreshPlan, startLink
} from 'utils/premium';

/** Varro: link this server to a Varro account with a PIN, so the account's plan covers everyone on it. */
const VarroAccountPage = () => {
    const { data: info } = useSystemInfo();
    const [ plan, setPlan ] = useState<ServerPlan | null | undefined>(undefined);
    const [ pin, setPin ] = useState<{ id: string, code: string } | null>(null);
    const [ error, setError ] = useState('');

    useEffect(() => {
        void refreshPlan().then(setPlan);
    }, []);

    useEffect(() => {
        if (!pin) return;
        const timer = window.setInterval(() => {
            void linkStatus(pin.id).then(async status => {
                if (status === 'pending') return;
                setPin(null);
                if (status === 'expired') setError('The code expired. Get a new one.');
                else setPlan(await refreshPlan());
            });
        }, 3000);
        return () => window.clearInterval(timer);
    }, [ pin ]);

    const onLink = useCallback(() => {
        if (!info?.Id) return;
        setError('');
        startLink(info.Id, info.ServerName || 'Varro server')
            .then(setPin)
            .catch(() => setError('Could not reach the Varro website. Is it running?'));
    }, [ info ]);

    if (plan === undefined) return <Loading />;

    return (
        <Page id='varroAccountPage' title='Varro account' className='type-interior mainAnimatedPage'>
            <Box className='content-primary'>
                <Stack spacing={2} sx={{ maxWidth: 640 }}>
                    <Typography variant='h1'>Varro account</Typography>
                    {error && <Alert severity='warning'>{error}</Alert>}
                    {pin && (
                        <>
                            <Typography>Go to <Link href={LINK_URL} target='_blank' rel='noopener noreferrer'>{LINK_URL}</Link>, sign in and enter this code:</Typography>
                            <Typography variant='h2' component='p' sx={{ letterSpacing: '0.3em', fontFamily: 'monospace' }}>{pin.code}</Typography>
                            <Typography color='text.secondary'>Waiting for the code… It works for 10 minutes.</Typography>
                        </>
                    )}
                    {!pin && plan?.linked && (
                        <>
                            <Alert severity='success'>This server is linked to a Varro account.</Alert>
                            <Typography>
                                {plan.product ? `Plan: ${PRODUCT_NAMES[plan.product]}. Everyone on this server gets its features.` : 'The linked account is on Varro Free.'}
                            </Typography>
                            <Stack direction='row' spacing={1}>
                                <Button component='a' href={plan.product ? ACCOUNT_URL : PLANS_URL} target='_blank' rel='noopener noreferrer' startIcon={<WorkspacePremium />}>
                                    {plan.product ? 'Manage on the Varro website' : 'See plans'}
                                </Button>
                                <Button variant='outlined' onClick={onLink}>Link to a different account</Button>
                            </Stack>
                        </>
                    )}
                    {!pin && !plan?.linked && (
                        <>
                            <Typography color='text.secondary'>
                                Link this server to your Varro account. Varro Remote or Varro Pass then covers everyone on this server.
                            </Typography>
                            <Button onClick={onLink} startIcon={<WorkspacePremium />} sx={{ alignSelf: 'flex-start' }}>Link this server</Button>
                        </>
                    )}
                </Stack>
            </Box>
        </Page>
    );
};

export const Component = VarroAccountPage;
