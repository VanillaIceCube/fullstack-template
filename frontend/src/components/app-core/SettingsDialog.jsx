import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from 'react';
import { getSettings } from '../../services/settings/settingsApiClient';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
} from '@mui/material';

function SettingsContent() {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();
    getSettings(controller.signal).then(
      () => {
        if (!controller.signal.aborted) setStatus('ready');
      },
      () => {
        if (!controller.signal.aborted) setStatus('error');
      },
    );
    return () => controller.abort();
  }, [status]);

  if (status === 'error') {
    return (
      <>
        <Typography role="alert" variant="body2">
          Could not load settings.
        </Typography>
        <Button onClick={() => setStatus('loading')}>Retry</Button>
      </>
    );
  }
  return (
    <Typography role="status" variant="body2">
      {status === 'loading' ? 'Loading settings…' : 'No settings available yet.'}
    </Typography>
  );
}

export default function SettingsDialog({ open, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="settings-title"
      slotProps={{
        paper: {
          sx: {
            m: 2,
            width: 'calc(100% - 32px)',
            border: '2.5px solid var(--page-background)',
            borderRadius: 2,
            color: 'var(--surface-text)',
          },
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 1.5,
        }}
      >
        <DialogTitle id="settings-title" sx={{ p: 0, fontSize: 24, fontWeight: 'bold' }}>
          Settings
        </DialogTitle>
        <IconButton aria-label="Close settings" onClick={onClose} color="inherit">
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider sx={{ mx: 2.5, borderBottomWidth: 2, borderColor: 'var(--surface-text)' }} />
      <DialogContent sx={{ px: 2.5, py: 2 }}>{open && <SettingsContent />}</DialogContent>
    </Dialog>
  );
}
