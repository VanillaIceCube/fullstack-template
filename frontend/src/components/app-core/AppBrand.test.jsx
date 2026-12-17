import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test-helpers/utils';
import AppBrand from './AppBrand';

test('keeps the logo decorative beside the application name', () => {
  renderWithProviders(<AppBrand />);
  const brand = screen.getByText('Full Stack Template');
  expect(brand).toBeVisible();
  expect(brand.querySelector('img')).toHaveAttribute('alt', '');
});
