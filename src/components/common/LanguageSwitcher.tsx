import { Globe } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useTranslation } from '../../hooks/useTranslation';
import type { LanguageCode } from '../../types';

export function LanguageSwitcher({ variant = 'pills' }: { variant?: 'pills' | 'select' }) {
  const { language, setLanguage, t } = useTranslation();

  if (variant === 'select') {
    return (
      <label className="inline-flex items-center gap-2">
        <span className="sr-only">{t('common.language')}</span>
        <select
          aria-label={t('common.language')}
          value={language}
          onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          className="min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 py-2 text-sm font-medium text-[#1E2522]"
        >
          {APP_CONFIG.supportedLanguages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeLabel}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className="inline-flex items-center rounded-xl border border-[#D5CEBE] bg-[#F8F7F2] p-1"
    >
      <Globe className="mx-1.5 hidden h-4 w-4 text-[#0F3D24] sm:block" aria-hidden="true" />
      {APP_CONFIG.supportedLanguages.map((lang) => {
        const active = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            aria-pressed={active}
            className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors sm:text-sm ${
              active ? 'bg-[#0F3D24] text-white shadow-xs' : 'text-[#1E2522] hover:bg-[#EDE8DC]'
            }`}
          >
            {lang.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
