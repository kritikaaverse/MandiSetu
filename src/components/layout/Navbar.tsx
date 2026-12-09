import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  Calculator,
  FlaskConical,
  HelpCircle,
  Home,
  LayoutDashboard,
  MapPin,
  Menu,
  Scale,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { BrandLogo } from '../common/BrandLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { SampleDataBanner } from '../common/SampleDataBanner';

interface NavItem {
  to: string;
  labelKey: string;
  icon: typeof Home;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/', labelKey: 'nav.home', icon: Home },
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/explorer', labelKey: 'nav.explorer', icon: Search },
  { to: '/comparison', labelKey: 'nav.comparison', icon: Scale },
  { to: '/calculator', labelKey: 'nav.calculator', icon: Calculator },
  { to: '/insights', labelKey: 'nav.insights', icon: BarChart3 },
  { to: '/nearby', labelKey: 'nav.nearby', icon: MapPin },
  { to: '/watchlist', labelKey: 'nav.watchlist', icon: Bookmark },
  { to: '/help', labelKey: 'nav.help', icon: HelpCircle },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
  { to: '/testing-lab', labelKey: 'nav.testingLab', icon: FlaskConical },
];

export function Navbar() {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DDD0] bg-white/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#0F3D24] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t('common.skipToContent')}
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="rounded-xl focus-visible:outline-2"
            aria-label={t('common.appName')}
          >
            <BrandLogo />
          </Link>
          <div className="hidden md:block">
            <SampleDataBanner compact />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <div className="sm:hidden">
            <LanguageSwitcher variant="select" />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t('common.closeMenu') : t('common.openMenu')}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D5CEBE] bg-white text-[#0F3D24] hover:bg-[#F8F7F2] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop module rail */}
      <nav
        aria-label="Primary Navigation"
        className="hidden border-t border-[#EDE8DC] bg-[#FAF9F5] lg:block"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1 px-4 py-1.5 sm:px-6">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0F3D24] text-white shadow-xs'
                      : 'text-[#1E2522] hover:bg-[#EDE8DC]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile Navigation"
          className="border-t border-[#E2DDD0] bg-white px-4 py-3 lg:hidden"
        >
          <div className="mb-3 md:hidden">
            <SampleDataBanner compact />
          </div>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#0F3D24] text-white'
                          : 'bg-[#FAF9F5] text-[#1E2522] hover:bg-[#EDE8DC]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(item.labelKey)}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
