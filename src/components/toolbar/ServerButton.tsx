import icon from '@jellyfin/ux-web/icon-transparent.png';
import Button from '@mui/material/Button/Button';
import React, { FC } from 'react';
import { Link } from 'react-router-dom';

import { useSystemInfo } from 'hooks/useSystemInfo';
import { BRAND_WORDMARK } from 'themes/_base/theme';

const ServerButton: FC = () => {
    const { data: systemInfo } = useSystemInfo();

    return (
        <Button
            variant='text'
            size='large'
            color='inherit'
            sx={{ ...BRAND_WORDMARK, fontSize: '1.5rem' }}
            startIcon={
                <img
                    src={icon}
                    alt=''
                    aria-hidden
                    style={{
                        maxHeight: '1.25em',
                        maxWidth: '1.25em'
                    }}
                />
            }
            component={Link}
            to='/'
        >
            {systemInfo?.ServerName || 'Varro'}
        </Button>
    );
};

export default ServerButton;
