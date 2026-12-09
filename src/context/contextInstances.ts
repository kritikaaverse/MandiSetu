import { createContext } from 'react';
import type { CropCategory, LanguageCode, UserPreferences } from '../types';

export interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  getCropName: (cropId: string) => string;
  getCategoryName: (category: CropCategory) => string;
}

export interface PreferencesContextValue {
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleSavedMandi: (mandiId: string) => void;
  toggleSavedCrop: (cropId: string) => void;
  resetPreferences: () => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);
export const PreferencesContext = createContext<PreferencesContextValue | null>(null);
