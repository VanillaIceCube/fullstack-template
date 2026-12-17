import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from './HomePage';
import { renderWithProviders } from '../../test-helpers/utils';

describe('HomePage', () => {
  test('links to each example and opens the full drawer', async () => {
    const onOpenDrawer = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<HomePage onOpenDrawer={onOpenDrawer} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Explore components' })).toBeVisible();
    for (const [name, path] of [
      ['Calendar', 'calendar'],
      ['Settings dialog', 'settings-dialog'],
      ['Loading & recovery', 'loading-recovery'],
      ['Status messages', 'status-messages'],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/components/' + path);
    }
    await user.click(screen.getByRole('button', { name: 'All pages and services' }));
    expect(onOpenDrawer).toHaveBeenCalledOnce();
  });
});
