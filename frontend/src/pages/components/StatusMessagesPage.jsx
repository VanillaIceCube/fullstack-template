import { useState } from 'react';
import { useSnackbarState } from '../../components/app-core/AppSnackbar';
import {
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

export default function StatusMessagesPage({ showSnackbar }) {
  const [open, setOpen] = useState(false);
  const { showSnackbar: showDialogSnackbar, hideSnackbar, snackbar } = useSnackbarState();

  function closeDialog() {
    hideSnackbar();
    setOpen(false);
  }

  return (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 4, md: 7 } }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Status messages
      </Typography>
      <Paper
        variant="outlined"
        sx={{ p: { xs: 2, sm: 3 }, mt: 3, maxWidth: 440, borderRadius: '10px' }}
      >
        <Typography component="h2" variant="h6">
          Snackbar
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Repeat an action to restart its message timer.
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            onClick={() => showSnackbar('success', 'Example success message.')}
          >
            Show success
          </Button>
          <Button
            variant="outlined"
            onClick={() => showSnackbar('error', 'Example error message.')}
          >
            Show error
          </Button>
        </Stack>
        <Button sx={{ mt: 2 }} onClick={() => setOpen(true)}>
          Open sample dialog
        </Button>
        <Dialog open={open} onClose={closeDialog}>
          <DialogTitle>Dialog confirmation</DialogTitle>
          <DialogActions>
            <Button onClick={closeDialog}>Done</Button>
            <Button
              variant="contained"
              onClick={() => showDialogSnackbar('success', 'Example success message.')}
            >
              Show success
            </Button>
          </DialogActions>
          {snackbar}
        </Dialog>
      </Paper>
    </Container>
  );
}
