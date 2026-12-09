import { cleanup, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { LanguageProvider } from '../context/LanguageContext';
import { PreferencesProvider } from '../context/PreferencesContext';

async function checkRouteA11y(route: string) {
  const { container } = render(
    <LanguageProvider>
      <PreferencesProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </PreferencesProvider>
    </LanguageProvider>,
  );
  // Ensure lazy-loaded route finishes rendering before running axe-core
  await screen.findByRole('heading', { level: 1 }, { timeout: 10000 });

  const results = await axe.run(container, {
    rules: {
      // jsdom does not compute visual layout/color-contrast pixels accurately
      'color-contrast': { enabled: false },
    },
  });
  cleanup();
  return results.violations;
}

describe('Accessibility (axe-core Automated Checks)', () => {
  it('has zero axe-core violations across all 11 application routes', async () => {
    const routes = [
      '/',
      '/dashboard',
      '/explorer',
      '/comparison',
      '/calculator',
      '/insights',
      '/nearby',
      '/watchlist',
      '/help',
      '/settings',
      '/testing-lab',
    ];
    for (const route of routes) {
      const violations = await checkRouteA11y(route);
      expect(violations, `Axe violations on ${route}: ${JSON.stringify(violations)}`).toEqual([]);
    }
  }, 45000);
});
