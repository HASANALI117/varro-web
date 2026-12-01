import Backup from '@mui/icons-material/Backup';
import Lan from '@mui/icons-material/Lan';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import React from 'react';

import ListItemLink from 'components/ListItemLink';
import { PassChip } from 'components/varro/PassGate';
import globalize from 'lib/globalize';

const AdvancedDrawerSection = () => {
    return (
        <List
            aria-labelledby='advanced-subheader'
            subheader={
                <ListSubheader component='div' id='advanced-subheader'>
                    {globalize.translate('TabAdvanced')}
                </ListSubheader>
            }
        >
            <ListItem disablePadding>
                <ListItemLink to='/dashboard/networking'>
                    <ListItemIcon>
                        <Lan />
                    </ListItemIcon>
                    <ListItemText primary={<>{globalize.translate('TabNetworking')}<PassChip feature='remote' /></>} />
                </ListItemLink>
            </ListItem>
            <ListItem disablePadding>
                <ListItemLink to='/dashboard/backups'>
                    <ListItemIcon>
                        <Backup />
                    </ListItemIcon>
                    <ListItemText primary={<>{globalize.translate('HeaderBackups')}<PassChip feature='backup' /></>} />
                </ListItemLink>
            </ListItem>
        </List>
    );
};

export default AdvancedDrawerSection;
