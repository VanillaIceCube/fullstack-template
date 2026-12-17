import { useEffect, useState } from 'react';
import { Typography } from '@mui/material';
import RequestStatus from '../../components/app-core/RequestStatus';
import ShowcasePageShell, {
  ShowcasePanel,
  ShowcaseRow,
} from '../../components/app/ShowcasePageShell';
import styles from './RecoveryPage.module.css';

export default function RecoveryPage() {
  const [state, setState] = useState('empty');
  const preview = state === 'retrying' ? 'loading' : state;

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
                  checked={preview === label.toLowerCase()}
                  onChange={(event) => setState(event.target.value)}
                />
                {label}
              </label>
            ))}
          </div>
        </ShowcaseRow>
        <ShowcaseRow title="Sample list">
          <div className={styles.result}>
            {preview === 'loading' && <RequestStatus>Loading items…</RequestStatus>}
            {preview === 'empty' && (
              <Typography variant="body2" role="status">
                No items yet.
              </Typography>
            )}
            {preview === 'failed' && (
              <RequestStatus onRetry={() => setState('retrying')}>
                Could not load the list.
              </RequestStatus>
            )}
            {preview === 'ready' && (
              <Typography variant="body2" role="status">
                1 item loaded: Sample item
              </Typography>
            )}
          </div>
        </ShowcaseRow>
      </ShowcasePanel>
    </ShowcasePageShell>
  );
}
