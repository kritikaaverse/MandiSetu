import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-12 border-t border-[#E2DDD0] bg-[#FAF9F5]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <BrandLogo />
          <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{t('footer.about')}</p>
          <p className="mt-3 rounded-xl border border-[#E2DDD0] bg-[#EDE8DC]/60 px-3 py-2 text-xs text-[#1E2522]">
            {t('footer.disclaimer')}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F3D24]">
            {t('footer.linksTitle')}
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link className="text-[#1E2522] hover:text-[#15803D] hover:underline" to="/dashboard">
                {t('nav.dashboard')}
              </Link>
            </li>
            <li>
              <Link className="text-[#1E2522] hover:text-[#15803D] hover:underline" to="/explorer">
                {t('nav.explorer')}
              </Link>
            </li>
            <li>
              <Link
                className="text-[#1E2522] hover:text-[#15803D] hover:underline"
                to="/comparison"
              >
                {t('nav.comparison')}
              </Link>
            </li>
            <li>
              <Link
                className="text-[#1E2522] hover:text-[#15803D] hover:underline"
                to="/calculator"
              >
                {t('nav.calculator')}
              </Link>
            </li>
            <li>
              <Link className="text-[#1E2522] hover:text-[#15803D] hover:underline" to="/insights">
                {t('nav.insights')}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F3D24]">
            {t('footer.qualityTitle')}
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link className="text-[#1E2522] hover:text-[#15803D] hover:underline" to="/nearby">
                {t('nav.nearby')}
              </Link>
            </li>
            <li>
              <Link className="text-[#1E2522] hover:text-[#15803D] hover:underline" to="/watchlist">
                {t('nav.watchlist')}
              </Link>
            </li>
            <li>
              <Link className="text-[#1E2522] hover:text-[#15803D] hover:underline" to="/help">
                {t('nav.help')}
              </Link>
            </li>
            <li>
              <Link className="text-[#1E2522] hover:text-[#15803D] hover:underline" to="/settings">
                {t('nav.settings')}
              </Link>
            </li>
            <li>
              <Link
                className="font-semibold text-[#0F3D24] hover:text-[#15803D] hover:underline"
                to="/testing-lab"
              >
                {t('nav.testingLab')}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E2DDD0] bg-white px-4 py-4 text-center text-xs text-[#4B5563]">
        MandiSetu — {t('common.tagline')} • {t('common.sampleBadge')}
      </div>
    </footer>
  );
}
