import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { LanguageProvider } from '../context/LanguageContext';
import { PreferencesProvider } from '../context/PreferencesContext';

function renderAtRoute(initialRoute: string) {
  return render(
    <LanguageProvider>
      <PreferencesProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <AppRoutes />
        </MemoryRouter>
      </PreferencesProvider>
    </LanguageProvider>,
  );
}

describe('MandiSetu User Workflows', () => {
  it('renders Landing Page headline and switches languages live with persistence', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    expect(
      screen.getByRole('heading', {
        name: 'The Right Market. The Right Price. Your Rightful Profit.',
      }),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'हिंदी' })[0]);
    expect(
      screen.getByRole('heading', {
        name: 'सही बाज़ार। सही दाम। आपका हक का मुनाफ़ा।',
      }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('hi');
    expect(window.localStorage.getItem('mandisetu_language_v1')).toBe('hi');

    await user.click(screen.getAllByRole('button', { name: 'मराठी' })[0]);
    expect(
      screen.getByRole('heading', {
        name: 'योग्य बाजारपेठ. योग्य दर. तुमचा हक्काचा नफा.',
      }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('mr');
  });

  it('filters Mandi Price Explorer and shows empty state when no match exists', async () => {
    const user = userEvent.setup();
    renderAtRoute('/explorer');

    const cropSearch = await screen.findByPlaceholderText(
      /Search crop or grade/i,
      {},
      { timeout: 5000 },
    );
    await user.type(cropSearch, 'Turmeric');
    const matches = await screen.findAllByText(/Sangli Vasantdada APMC/i);
    expect(matches.length).toBeGreaterThanOrEqual(1);

    await user.clear(cropSearch);
    await user.type(cropSearch, 'NonExistentCropXYZ');
    expect(await screen.findByText(/No matching mandi prices found/i)).toBeInTheDocument();
  });

  it('updates Profit Calculator outputs dynamically and validates negative expenses', async () => {
    renderAtRoute('/calculator');

    const qtyInput = await screen.findByLabelText(/Quantity \(Quintals\)/i, {}, { timeout: 5000 });
    fireEvent.change(qtyInput, { target: { value: '20' } });

    const transportInput = screen.getByLabelText(/Transportation Expense/i);
    fireEvent.change(transportInput, { target: { value: '-100' } });

    expect(await screen.findByText('Expenses cannot be negative.')).toBeInTheDocument();
  });

  it('compares mandis and displays modal-vs-net insight when they differ', async () => {
    renderAtRoute('/comparison?crop=onion&mandis=lasalgaon-apmc,azadpur-mandi');
    expect(
      await screen.findByText(/Price vs\. Profit Insight/i, {}, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it('renders Testing Lab and executes live browser tests when clicked', async () => {
    const user = userEvent.setup();
    renderAtRoute('/testing-lab');

    const runBtn = await screen.findByRole(
      'button',
      { name: /Run Live Browser Tests/i },
      { timeout: 5000 },
    );
    await user.click(runBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/EN, HI, MR translation dictionaries have complete key parity/i),
      ).toBeInTheDocument();
    });
  });
});
