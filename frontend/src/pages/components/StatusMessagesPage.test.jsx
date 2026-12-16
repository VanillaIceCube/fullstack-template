import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test-helpers/utils';
import StatusMessagesPage from './StatusMessagesPage';

test('previews success and error status messages', async () => {
  const showSnackbar = vi.fn();
  const user = userEvent.setup();
  renderWithProviders(<StatusMessagesPage showSnackbar={showSnackbar} />);
  for (const severity of ['success', 'error']) {
    await user.click(screen.getByRole('button', { name: 'Show ' + severity }));
    expect(showSnackbar).toHaveBeenCalledWith(severity, 'Example ' + severity + ' message.');
  }
});

test('the keyboard can dismiss a confirmation without leaving the dialog', async () => {
  const user = userEvent.setup();
  renderWithProviders(<StatusMessagesPage showSnackbar={vi.fn()} />);
  await user.click(screen.getByRole('button', { name: 'Open sample dialog' }));
  const dialog = within(await screen.findByRole('dialog'));
  await user.click(dialog.getByRole('button', { name: 'Show success' }));

  const alert = await dialog.findByRole('alert');
  expect(alert).toHaveTextContent('Example success message.');
  await user.tab();
  expect(within(alert).getByRole('button', { name: 'Close' })).toHaveFocus();
  await user.keyboard('{Enter}');
  await waitFor(() => expect(dialog.queryByRole('alert')).not.toBeInTheDocument());
  expect(dialog.getByRole('button', { name: 'Done' })).toBeVisible();
});
