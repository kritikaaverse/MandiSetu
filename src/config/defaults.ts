import type { LanguageCode, UserPreferences } from '../types';

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const MAX_SAFE_INPUT_VALUE = 1_000_000_000;

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  language: 'en',
  preferredState: 'Maharashtra',
  preferredDistrict: 'Nashik',
  preferredCropId: 'onion',
  savedMandiIds: ['lasalgaon-apmc', 'pune-gultekdi'],
  savedCropIds: ['onion', 'soybean', 'wheat'],
  priceDropAlerts: true,
  weeklySummaryEnabled: false,
};
