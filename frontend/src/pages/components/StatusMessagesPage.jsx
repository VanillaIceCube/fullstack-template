import ArrowForward from '@mui/icons-material/ArrowForward';
import ShowcasePageShell, {
  ShowcasePanel,
  ShowcaseRow,
} from '../../components/app/ShowcasePageShell';
import { useState } from 'react';
import { useSnackbarState } from '../../components/app-core/AppSnackbar';
import { Button, Dialog, DialogActions, DialogTitle, Stack } from '@mui/material';

export default function StatusMessagesPage({ showSnackbar }) {
  const [open, setOpen] = useState(false);
  const { showSnackbar: showDialogSnackbar, hideSnackbar, snackbar } = useSnackbarState();

  function closeDialog() {
    hideSnackbar();
    setOpen(false);
  }

  return (
    <ShowcasePageShell title="Status messages">
      <ShowcasePanel>
        <ShowcaseRow title="Snackbar" description="Repeat an action to restart its message timer.">
          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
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
        </ShowcaseRow>
        <ShowcaseRow
          title="Dialog confirmation"
          description="Show a message while a dialog stays open."
        >
          <Button
            endIcon={<ArrowForward />}
            sx={{ ml: { xs: -1, sm: 0 } }}
            onClick={() => setOpen(true)}
          >
            Open sample dialog
          </Button>
        </ShowcaseRow>
      </ShowcasePanel>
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
    </ShowcasePageShell>
  );
}
