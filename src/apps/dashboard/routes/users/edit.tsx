import React, { useCallback } from 'react';
import { useUser } from 'hooks/api/useUser';
import Loading from 'components/loading/LoadingComponent';
import Page from 'components/Page';
import { useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import globalize from 'lib/globalize';
import Stack from '@mui/material/Stack';
import { UserTab } from 'apps/dashboard/features/users/constants/userTab';
import Profile from 'apps/dashboard/features/users/components/Profile';
import Access from 'apps/dashboard/features/users/components/Access';
import ParentalControl from 'apps/dashboard/features/users/components/ParentalControl';
import Password from 'apps/dashboard/features/users/components/Password';
import Alert from '@mui/material/Alert';
import { PassChip, PassGate } from 'components/varro/PassGate';

export const Component = () => {
    const navigate = useNavigate();
    const { userId, tab } = useParams();
    const { data: user, isPending, isError } = useUser({ userId });

    const handleTabChange = useCallback((event: React.SyntheticEvent, newValue: UserTab) => {
        navigate(`/dashboard/users/${userId}/${newValue}`);
    }, [ navigate ]);

    if (isPending) return <Loading />;

    return (
        <Page
            id='usersEditPage'
            className='mainAnimatedPage type-interior'
        >
            <Box className='content-primary'>
                {isError ? (
                    <Alert
                        severity='error'
                        sx={{ marginBottom: 2 }}
                    >
                        {globalize.translate('UsersEditPageError')}
                    </Alert>
                ) : (
                    <Stack spacing={2}>
                        <Typography variant='h1'>{user.Name}</Typography>
                        <Tabs value={tab} onChange={handleTabChange}>
                            <Tab label={globalize.translate('Profile')} value={UserTab.Profile} />
                            <Tab label={globalize.translate('TabAccess')} value={UserTab.Access} />
                            <Tab label={<span>{globalize.translate('TabParentalControl')}<PassChip feature='parental' /></span>} value={UserTab.ParentalControl} />
                            <Tab label={globalize.translate('HeaderPassword')} value={UserTab.Password} />
                        </Tabs>

                        {tab == UserTab.Profile && (
                            <Profile userDto={user} />
                        )}
                        {tab == UserTab.Access && (
                            <Access userId={user.Id || ''} />
                        )}
                        {tab == UserTab.ParentalControl && (
                            <PassGate feature='parental' title={globalize.translate('TabParentalControl')}>
                                <ParentalControl userId={user.Id || ''} />
                            </PassGate>
                        )}
                        {tab == UserTab.Password && (
                            <Password user={user} />
                        )}
                    </Stack>
                )}
            </Box>
        </Page>
    );
};

Component.displayName = 'UsersEditPage';
