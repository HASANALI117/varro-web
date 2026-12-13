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
    ACCOUNT_URL, LINK_URL, type LinkPin, PLANS_URL, PRODUCT_NAMES, type ServerPlan, currentServerId, linkStatus, recordOwner, refreshPlan, startLink
} from 'utils/premium';

const EXPIRED = 'The code expired. Get a new one.';

/** Varro: link this server to a Varro account with a PIN, so the account's plan covers everyone on it. */
const VarroAccountPage = () => {
    const { data: info } = useSystemInfo();
    const [ plan, setPlan ] = useState<ServerPlan | null | undefined>(undefined);
    const [ pin, setPin ] = useState<LinkPin | null>(null);
    const [ error, setError ] = useState('');

    useEffect(() => {
        void refreshPlan().then(p => {
            setPlan(p);
            // null: site unreachable and no plan stored for this server
            if (!p) setError('Could not reach the Varro website, so this server\'s plan is unknown. Is it running?');
        });
    }, []);

    useEffect(() => {
        if (!pin) return;
        let live = true;
        let busy = false; // skip ticks while a request is in flight
        const stop = (message: string) => {
            setPin(null); // cleanup below clears the timer
            setError(message);
        };
        const timer = window.setInterval(() => {
            if (Date.now() >= Date.parse(pin.expiresAt)) return stop(EXPIRED);
            if (busy) return;
            busy = true;
            linkStatus(pin.id)
                .then(async status => {
                    if (!live || status === 'pending') return;
                    if (status === 'expired') return stop(EXPIRED);
                    window.clearInterval(timer);
                    let owned = true;
                    try {
                        await recordOwner(pin.id);
                    } catch {
                        owned = false;
                    }
                    const next = await refreshPlan();
                    if (!live) return;
                    // Set together so the "Link this server" view doesn't flash
                    setPlan(next);
                    setPin(null);
                    if (!owned) setError('Linked, but this server could not record its owner, so Sign in with Varro is off. Link again.');
                })
                .catch(() => {
                    if (live) stop('Lost contact with the Varro website. Is it running?');
                })
                .finally(() => {
                    busy = false;
                });
        }, 3000);
        return () => {
            live = false;
            window.clearInterval(timer);
        };
    }, [ pin ]);

    const onLink = useCallback(() => {
        const serverId = currentServerId();
        if (!info || !serverId) return;
        setError('');
        startLink(serverId, info.ServerName || 'Varro server')
            .then(setPin)
            .catch(() => setError('Could not reach the Varro website. Is it running?'));
    }, [ info ]);

    if (plan === undefined) return <Loading />;

    const minutesLeft = pin ? Math.ceil((Date.parse(pin.expiresAt) - Date.now()) / 60000) : 0;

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
                            <Typography color='text.secondary'>Waiting for the code… It works for {minutesLeft} {minutesLeft === 1 ? 'minute' : 'minutes'}.</Typography>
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
                                <Button variant='outlined' onClick={onLink} disabled={!info}>Link to a different account</Button>
                            </Stack>
                        </>
                    )}
                    {!pin && !plan?.linked && (
                        <>
                            <Typography color='text.secondary'>
                                Link this server to your Varro account. Varro Remote or Varro Pass then covers everyone on this server.
                            </Typography>
                            <Button onClick={onLink} disabled={!info} startIcon={<WorkspacePremium />} sx={{ alignSelf: 'flex-start' }}>Link this server</Button>
                        </>
                    )}
                </Stack>
            </Box>
        </Page>
    );
};

export const Component = VarroAccountPage;
