import RequestStatus from '../../components/app-core/RequestStatus';
import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import ShowcasePageShell, {
  ShowcasePanel,
  ShowcaseRow,
} from '../../components/app/ShowcasePageShell';
import styles from './RecoveryPage.module.css';

export default function RecoveryPage() {
  const [state, setState] = useState('empty');
  useEffect(() => {
    if (state !== 'retrying') return;
    const timer = setTimeout(() => setState('ready'), 650);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <ShowcasePageShell title="Loading & recovery">
      <ShowcasePanel>
        <ShowcaseRow title="Preview state" description="Choose a state for the sample list.">
          <div className={styles.options} role="radiogroup" aria-label="Preview state">
            {['Loading', 'Empty', 'Failed', 'Ready'].map((label) => (
              <label key={label}>
                <input
                  type="radio"
                  name="preview-state"
                  value={label.toLowerCase()}
                  checked={(state === 'retrying' ? 'loading' : state) === label.toLowerCase()}
                  onChange={(event) => setState(event.target.value)}
                />
                {label}
              </label>
            ))}
          </div>
        </ShowcaseRow>
        <ShowcaseRow title="Sample list">
          <Box className={styles.result}>
            {(state === 'loading' || state === 'retrying') && (
              <RequestStatus>Loading items…</RequestStatus>
            )}
            {state === 'empty' && (
              <Typography variant="body2" role="status">
                No items yet.
              </Typography>
            )}
            {state === 'failed' && (
              <RequestStatus onRetry={() => setState('retrying')}>
                Could not load the list.
              </RequestStatus>
            )}
            {state === 'ready' && (
              <Typography variant="body2" role="status">
                1 item loaded: Sample item
              </Typography>
            )}
          </Box>
        </ShowcaseRow>
      </ShowcasePanel>
    </ShowcasePageShell>
  );
}
