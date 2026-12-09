import type { LanguageCode } from '../types';
import { DEFAULT_LANGUAGE, DEFAULT_USER_PREFERENCES, MAX_SAFE_INPUT_VALUE } from './defaults';

export const APP_CONFIG = {
  appName: 'MandiSetu',
  tagline: 'Transparent Markets for Farmers',
  version: '1.0.0',
  dataMode: (import.meta.env?.VITE_DATA_MODE as string | undefined) ?? 'sample',
  storageKeys: {
    preferences: 'mandisetu_preferences_v1',
    language: 'mandisetu_language_v1',
  },
  defaultLanguage: DEFAULT_LANGUAGE,
  supportedLanguages: [
    { code: 'en' as LanguageCode, label: 'English', nativeLabel: 'English', shortLabel: 'EN' },
    { code: 'hi' as LanguageCode, label: 'Hindi', nativeLabel: 'हिंदी', shortLabel: 'हिं' },
    { code: 'mr' as LanguageCode, label: 'Marathi', nativeLabel: 'मराठी', shortLabel: 'म' },
  ],
  defaultPreferences: DEFAULT_USER_PREFERENCES,
  comparisonLimits: {
    minMandis: 2,
    maxMandis: 4,
  },
  datasetUpdatedLabel: '2026-12-09',
  maxSafeInputValue: MAX_SAFE_INPUT_VALUE,
} as const;
