import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import en from '../locales/en.json';
import hi from '../locales/hi.json';
import mr from '../locales/mr.json';
import { loadPreferences, saveLanguagePreference } from '../services/storage/storageService';
import type { CropCategory, LanguageCode } from '../types';
import { LanguageContext } from './contextInstances';

type TranslationDictionary = typeof en;

const DICTIONARIES: Record<LanguageCode, TranslationDictionary> = {
  en,
  hi,
  mr,
};

function resolvePath(obj: Record<string, unknown>, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{{${key}}}`,
  );
}

export function LanguageProvider({
  children,
  initialLanguage,
}: {
  children: ReactNode;
  initialLanguage?: LanguageCode;
}) {
  const [language, setLanguageState] = useState<LanguageCode>(
    () => initialLanguage ?? loadPreferences().language,
  );

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((nextLang: LanguageCode) => {
    setLanguageState(nextLang);
    saveLanguagePreference(nextLang);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      const dict = DICTIONARIES[language] as unknown as Record<string, unknown>;
      const fallback = DICTIONARIES.en as unknown as Record<string, unknown>;
      const raw = resolvePath(dict, key) ?? resolvePath(fallback, key) ?? key;
      return interpolate(raw, vars);
    },
    [language],
  );

  const getCropName = useCallback((cropId: string) => t(`crops.${cropId}`), [t]);
  const getCategoryName = useCallback((category: CropCategory) => t(`categories.${category}`), [t]);

  const value = useMemo(
    () => ({ language, setLanguage, t, getCropName, getCategoryName }),
    [language, setLanguage, t, getCropName, getCategoryName],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
