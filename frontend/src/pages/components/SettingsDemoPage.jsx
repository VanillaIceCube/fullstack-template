import { useState } from 'react';
import { Button, FormControlLabel, List, ListItem, Switch, Typography } from '@mui/material';
import SettingsDialog from '../../components/app-core/SettingsDialog';
import ShowcasePageShell, {
  ShowcasePanel,
  ShowcaseRow,
} from '../../components/app/ShowcasePageShell';

export default function SettingsDemoPage() {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  return (
    <ShowcasePageShell title="Settings dialog">
      <ShowcasePanel>
        <ShowcaseRow
          title="Sample settings"
          description="Change the spacing for this list during your visit."
        >
          <Button variant="contained" onClick={() => setOpen(true)}>
            Open sample settings
          </Button>
        </ShowcaseRow>
        <ShowcaseRow title="List preview">
          <Typography variant="body2" color="text.secondary" role="status">
            {compact ? 'Compact spacing' : 'Comfortable spacing'}
          </Typography>
        </ShowcaseRow>
        <List disablePadding aria-label="Sample list">
          {['Calendar', 'Status messages', 'Settings dialog'].map((item) => (
            <ListItem
              key={item}
              disableGutters
              sx={{ py: compact ? 0.5 : 1.5, '& + li': { borderTop: 1, borderColor: 'divider' } }}
            >
              {item}
            </ListItem>
          ))}
        </List>
      </ShowcasePanel>
      <SettingsDialog open={open} title="Sample settings" onClose={() => setOpen(false)}>
        <FormControlLabel
          label="Compact list spacing"
          control={
            <Switch checked={compact} onChange={(event) => setCompact(event.target.checked)} />
          }
        />
      </SettingsDialog>
    </ShowcasePageShell>
  );
}
