import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AppNavigationDrawer from './AppNavigationDrawer';
import { renderWithProviders } from '../../test-helpers/utils';

describe('AppNavigationDrawer', () => {
  test('omits account settings when signed out on /login/', () => {
    sessionStorage.clear();
    renderWithProviders(<AppNavigationDrawer open setOpen={vi.fn()} />, {
      routeEntries: ['/login/'],
    });
    expect(screen.getByRole('navigation')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Settings' })).not.toBeInTheDocument();
  });

  test('opens one group at a time from the component index', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppNavigationDrawer open setOpen={vi.fn()} />);

    expect(screen.getByText('Full Stack Template')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pages', expanded: false })).toBeVisible();
    expect(screen.getByRole('list', { name: 'Components' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Calendar' })).toHaveAttribute(
      'href',
      '/components/calendar',
    );
    expect(screen.getByRole('link', { name: 'Status messages' })).toHaveAttribute(
      'href',
      '/components/status-messages',
    );
    await user.click(screen.getByRole('button', { name: 'Services' }));
    expect(screen.queryByRole('list', { name: 'Components' })).not.toBeInTheDocument();
    const services = screen.getByRole('list', { name: 'Services' });
    expect(within(services).getByRole('link', { name: 'MCP connections' })).toHaveAttribute(
      'href',
      '/connections',
    );
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Services', expanded: false })).toBeVisible();
  });

  test('expands the current route and closes on navigation', async () => {
    const setOpen = vi.fn();
    renderWithProviders(<AppNavigationDrawer open setOpen={setOpen} />, {
      routeEntries: ['/pages/account-access'],
    });
    expect(screen.getByRole('link', { name: 'Account access' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await userEvent.click(screen.getByRole('link', { name: 'Home' }));
    expect(setOpen).toHaveBeenCalledWith(false);
  });

  test('closes from the close control', async () => {
    const user = userEvent.setup();
    const setOpen = vi.fn();
    renderWithProviders(<AppNavigationDrawer open setOpen={setOpen} />);

    await user.click(screen.getByLabelText('close navigation'));

    expect(setOpen).toHaveBeenCalledWith(false);
  });
});
