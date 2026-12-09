import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppLayout } from './components/layout/AppLayout';
import { LanguageProvider } from './context/LanguageContext';
import { PreferencesProvider } from './context/PreferencesContext';
import { LandingPage } from './pages/Landing/LandingPage';

// Lazy-load secondary & heavy chart/lab routes to keep initial bundle lean
const DashboardPage = lazy(() =>
  import('./pages/Dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const PriceExplorerPage = lazy(() =>
  import('./pages/PriceExplorer/PriceExplorerPage').then((m) => ({
    default: m.PriceExplorerPage,
  })),
);
const MandiComparisonPage = lazy(() =>
  import('./pages/MandiComparison/MandiComparisonPage').then((m) => ({
    default: m.MandiComparisonPage,
  })),
);
const ProfitCalculatorPage = lazy(() =>
  import('./pages/ProfitCalculator/ProfitCalculatorPage').then((m) => ({
    default: m.ProfitCalculatorPage,
  })),
);
const MarketInsightsPage = lazy(() =>
  import('./pages/MarketInsights/MarketInsightsPage').then((m) => ({
    default: m.MarketInsightsPage,
  })),
);
const NearbyMandisPage = lazy(() =>
  import('./pages/NearbyMandis/NearbyMandisPage').then((m) => ({
    default: m.NearbyMandisPage,
  })),
);
const WatchlistPage = lazy(() =>
  import('./pages/Watchlist/WatchlistPage').then((m) => ({ default: m.WatchlistPage })),
);
const HelpPage = lazy(() => import('./pages/Help/HelpPage').then((m) => ({ default: m.HelpPage })));
const SettingsPage = lazy(() =>
  import('./pages/Settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const TestingLabPage = lazy(() =>
  import('./pages/TestingLab/TestingLabPage').then((m) => ({ default: m.TestingLabPage })),
);

function RouteSkeleton() {
  return (
    <div className="space-y-4 py-8" role="status" aria-busy="true" aria-label="Loading page">
      <div className="h-8 w-64 animate-pulse rounded-xl bg-[#EDE8DC]" />
      <div className="h-44 w-full animate-pulse rounded-2xl bg-[#EDE8DC]" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <AppLayout>
      <Suspense fallback={<RouteSkeleton />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/explorer" element={<PriceExplorerPage />} />
          <Route path="/comparison" element={<MandiComparisonPage />} />
          <Route path="/calculator" element={<ProfitCalculatorPage />} />
          <Route path="/insights" element={<MarketInsightsPage />} />
          <Route path="/nearby" element={<NearbyMandisPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/testing-lab" element={<TestingLabPage />} />
        </Routes>
      </Suspense>
    </AppLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <PreferencesProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </PreferencesProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
