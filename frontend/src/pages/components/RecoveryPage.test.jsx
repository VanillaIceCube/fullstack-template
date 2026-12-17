import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test-helpers/utils';
import RecoveryPage from './RecoveryPage';
test('recovers from a failed sample request', async () => {
  const user = userEvent.setup();
  renderWithProviders(<RecoveryPage />);
  expect(screen.getByRole('status')).toHaveTextContent('No items yet.');
  await user.click(screen.getByRole('radio', { name: 'Failed' }));
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(screen.getByRole('status')).toHaveTextContent('Loading items');
  expect(await screen.findByText(/1 item loaded/)).toBeVisible();
});

test('changes the selected preview with the arrow keys', async () => {
  const user = userEvent.setup();
  renderWithProviders(<RecoveryPage />);
  await user.tab();
  expect(screen.getByRole('radio', { name: 'Empty' })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('radio', { name: 'Failed' })).toBeChecked();
  expect(screen.getByRole('alert')).toHaveTextContent('Could not load the list.');
});
