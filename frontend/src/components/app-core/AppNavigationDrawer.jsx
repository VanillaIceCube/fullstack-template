import AppBrand from './AppBrand';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { useState } from 'react';
import NavigationDrawerFooter from './NavigationDrawerFooter';
import GestureDrawer from './GestureDrawer';
import LockIcon from '@mui/icons-material/LockOutlined';
import MailIcon from '@mui/icons-material/MailOutlined';
import NotificationsIcon from '@mui/icons-material/NotificationsOutlined';
import RecoveryIcon from '@mui/icons-material/AutorenewOutlined';
import CableIcon from '@mui/icons-material/CableOutlined';
import CalendarIcon from '@mui/icons-material/CalendarMonthOutlined';
import StatusIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close';
import HomeIcon from '@mui/icons-material/HomeOutlined';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import {
  Box,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Button,
  useMediaQuery,
} from '@mui/material';
import { NavLink, useLocation } from 'react-router';
import useSession from '../../hooks/authentication/useSession';

export const componentLinks = [
  { label: 'Calendar', to: '/components/calendar', Icon: CalendarIcon },
  { label: 'Settings dialog', to: '/components/settings-dialog', Icon: SettingsIcon },
  { label: 'Loading & recovery', to: '/components/loading-recovery', Icon: RecoveryIcon },
  { label: 'Status messages', to: '/components/status-messages', Icon: StatusIcon },
];

const groups = [
  {
    name: 'Pages',
    items: [
      { label: 'Home', to: '/', Icon: HomeIcon },
      { label: 'Account access', to: '/pages/account-access', Icon: LockIcon },
    ],
  },
  {
    name: 'Components',
    items: componentLinks,
  },
  {
    name: 'Services',
    items: [
      { label: 'Notifications', to: '/services/notifications', Icon: NotificationsIcon },
      { label: 'Email', to: '/services/email', Icon: MailIcon },
      { label: 'MCP connections', to: '/connections', Icon: CableIcon },
    ],
  },
];

function NavigationGroups({ onClose }) {
  const { pathname } = useLocation();
  const activeGroup = groups.find(({ items }) => items.some(({ to }) => to === pathname));
  const [expanded, setExpanded] = useState(pathname === '/' ? 'Components' : activeGroup?.name);

  return groups.map(({ name, items }) => {
    const isOpen = expanded === name;
    return (
      <Box key={name}>
        <Button
          fullWidth
          aria-expanded={isOpen}
          onClick={() => setExpanded(isOpen ? null : name)}
          endIcon={isOpen ? <ExpandMore /> : <ChevronRight />}
          sx={{
            justifyContent: 'space-between',
            px: 2,
            color: 'text.secondary',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
          }}
        >
          {name}
        </Button>
        {isOpen && (
          <List disablePadding aria-label={name}>
            {items.map(({ label, to, Icon }) => (
              <li key={to}>
                <ListItemButton
                  component={NavLink}
                  to={to}
                  end
                  onClick={onClose}
                  sx={{
                    '&[aria-current="page"]': {
                      bgcolor: 'action.selected',
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      fontWeight: 700,
                    },
                  }}
                >
                  <ListItemIcon>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={label} disableTypography />
                </ListItemButton>
              </li>
            ))}
          </List>
        )}
      </Box>
    );
  });
}

export default function AppNavigationDrawer({ open, setOpen, onOpenSettings, drawerGestureRef }) {
  const [lastIssue, setLastIssue] = useState(null);
  const { accessToken } = useSession();
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  return (
    <GestureDrawer
      gestureRef={drawerGestureRef}
      anchor="right"
      open={open}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
      disableSwipeToOpen
      disableBackdropTransition
      hysteresis={0.08}
      minFlingVelocity={220}
      ModalProps={{ keepMounted: false }}
      transitionDuration={reduceMotion ? 0 : undefined}
    >
      <Box
        component="nav"
        aria-label="Main navigation"
        sx={{
          width: 'min(330px, 92vw)',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          '& .MuiListItemButton-root': {
            minHeight: 48,
            px: 2,
            borderRadius: 1,
            borderInlineStart: '3px solid transparent',
            fontSize: 14,
            fontWeight: 500,
          },
          '& .MuiListItemIcon-root': { minWidth: 34, color: 'inherit' },
          '& .MuiListItemText-primary': { font: 'inherit' },
        }}
      >
        <Stack
          direction="row"
          sx={{ px: 2, minHeight: 64, alignItems: 'center', justifyContent: 'space-between' }}
        >
          <AppBrand />
          <IconButton
            sx={{ width: 44, height: 44 }}
            aria-label="close navigation"
            onClick={() => setOpen(false)}
          >
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider />
        <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5 }}>
          <NavigationGroups onClose={() => setOpen(false)} />
        </Box>
        {accessToken && (
          <NavigationDrawerFooter
            onOpenSettings={onOpenSettings}
            lastIssue={lastIssue}
            onPosted={(url) => {
              setLastIssue(url);
              setOpen(false);
            }}
          />
        )}
      </Box>
    </GestureDrawer>
  );
}
