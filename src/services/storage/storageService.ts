import { APP_CONFIG } from '../../config/appConfig';
import type { LanguageCode, UserPreferences } from '../../types';
import { isValidLanguageCode } from '../../utils/sanitize';

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadPreferences(): UserPreferences {
  const storage = getStorage();
  if (!storage) return { ...APP_CONFIG.defaultPreferences };

  try {
    const raw = storage.getItem(APP_CONFIG.storageKeys.preferences);
    if (!raw) {
      const legacyLang = storage.getItem(APP_CONFIG.storageKeys.language);
      return {
        ...APP_CONFIG.defaultPreferences,
        language: isValidLanguageCode(legacyLang) ? legacyLang : APP_CONFIG.defaultLanguage,
      };
    }

    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language: isValidLanguageCode(parsed.language) ? parsed.language : APP_CONFIG.defaultLanguage,
      preferredState:
        typeof parsed.preferredState === 'string' && parsed.preferredState.trim()
          ? parsed.preferredState
          : APP_CONFIG.defaultPreferences.preferredState,
      preferredDistrict:
        typeof parsed.preferredDistrict === 'string' && parsed.preferredDistrict.trim()
          ? parsed.preferredDistrict
          : APP_CONFIG.defaultPreferences.preferredDistrict,
      preferredCropId:
        typeof parsed.preferredCropId === 'string' && parsed.preferredCropId.trim()
          ? parsed.preferredCropId
          : APP_CONFIG.defaultPreferences.preferredCropId,
      savedMandiIds: Array.isArray(parsed.savedMandiIds)
        ? parsed.savedMandiIds.filter((id): id is string => typeof id === 'string')
        : [...APP_CONFIG.defaultPreferences.savedMandiIds],
      savedCropIds: Array.isArray(parsed.savedCropIds)
        ? parsed.savedCropIds.filter((id): id is string => typeof id === 'string')
        : [...APP_CONFIG.defaultPreferences.savedCropIds],
      priceDropAlerts:
        typeof parsed.priceDropAlerts === 'boolean'
          ? parsed.priceDropAlerts
          : APP_CONFIG.defaultPreferences.priceDropAlerts,
      weeklySummaryEnabled:
        typeof parsed.weeklySummaryEnabled === 'boolean'
          ? parsed.weeklySummaryEnabled
          : APP_CONFIG.defaultPreferences.weeklySummaryEnabled,
    };
  } catch {
    return { ...APP_CONFIG.defaultPreferences };
  }
}

export function savePreferences(prefs: UserPreferences): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(APP_CONFIG.storageKeys.preferences, JSON.stringify(prefs));
    storage.setItem(APP_CONFIG.storageKeys.language, prefs.language);
    return true;
  } catch {
    return false;
  }
}

export function saveLanguagePreference(language: LanguageCode): boolean {
  const current = loadPreferences();
  return savePreferences({ ...current, language });
}

export function clearAllLocalPreferences(): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.removeItem(APP_CONFIG.storageKeys.preferences);
    storage.removeItem(APP_CONFIG.storageKeys.language);
    return true;
  } catch {
    return false;
  }
}
