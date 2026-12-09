import type { LanguageCode, UserPreferences } from '../types';

export const APP_CONFIG = {
  appName: 'MandiSetu',
  tagline: 'Transparent Markets for Farmers',
  version: '1.0.0',
  dataMode: (import.meta.env.VITE_DATA_MODE as string | undefined) ?? 'sample',
  storageKeys: {
    preferences: 'mandisetu_preferences_v1',
    language: 'mandisetu_language_v1',
  },
  defaultLanguage: 'en' as LanguageCode,
  supportedLanguages: [
    { code: 'en' as LanguageCode, label: 'English', nativeLabel: 'English', shortLabel: 'EN' },
    { code: 'hi' as LanguageCode, label: 'Hindi', nativeLabel: 'हिंदी', shortLabel: 'हिं' },
    { code: 'mr' as LanguageCode, label: 'Marathi', nativeLabel: 'मराठी', shortLabel: 'म' },
  ],
  defaultPreferences: {
    language: 'en',
    preferredState: 'Maharashtra',
    preferredDistrict: 'Nashik',
    preferredCropId: 'onion',
    savedMandiIds: ['lasalgaon-apmc', 'pune-gultekdi'],
    savedCropIds: ['onion', 'soybean', 'wheat'],
    priceDropAlerts: true,
    weeklySummaryEnabled: false,
  } satisfies UserPreferences,
  comparisonLimits: {
    minMandis: 2,
    maxMandis: 4,
  },
  datasetUpdatedLabel: '2026-12-09',
  maxSafeInputValue: 1_000_000_000,
} as const;
