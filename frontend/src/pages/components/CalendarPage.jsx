import ShowcasePageShell, { ShowcasePanel } from '../../components/app/ShowcasePageShell';
import { Stack, Typography } from '@mui/material';
import { useState } from 'react';
import Calendar from '../../components/app-core/Calendar';

export default function CalendarPage() {
  const [date, setDate] = useState(null);
  return (
    <ShowcasePageShell title="Calendar">
      <ShowcasePanel compact>
        <Stack spacing={2}>
          <Calendar label="Choose a date" value={date} onChange={setDate} />
          <Typography variant="body2" color="text.secondary" role="status">
            {date ? 'Selected date: ' + date : 'No date selected.'}
          </Typography>
        </Stack>
      </ShowcasePanel>
    </ShowcasePageShell>
  );
}
