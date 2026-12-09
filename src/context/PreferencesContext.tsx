import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import { deletePreferencesOnServer, syncPreferencesToServer } from '../services/api/apiClient';
import {
  clearAllLocalPreferences,
  loadPreferences,
  savePreferences,
} from '../services/storage/storageService';
import type { UserPreferences } from '../types';
import { PreferencesContext } from './contextInstances';

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      void syncPreferencesToServer(next);
      return next;
    });
  }, []);

  const toggleSavedMandi = useCallback((mandiId: string) => {
    setPreferences((prev) => {
      const exists = prev.savedMandiIds.includes(mandiId);
      const savedMandiIds = exists
        ? prev.savedMandiIds.filter((id) => id !== mandiId)
        : [...prev.savedMandiIds, mandiId];
      const next = { ...prev, savedMandiIds };
      savePreferences(next);
      void syncPreferencesToServer(next);
      return next;
    });
  }, []);

  const toggleSavedCrop = useCallback((cropId: string) => {
    setPreferences((prev) => {
      const exists = prev.savedCropIds.includes(cropId);
      const savedCropIds = exists
        ? prev.savedCropIds.filter((id) => id !== cropId)
        : [...prev.savedCropIds, cropId];
      const next = { ...prev, savedCropIds };
      savePreferences(next);
      void syncPreferencesToServer(next);
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    clearAllLocalPreferences();
    void deletePreferencesOnServer();
    setPreferences({ ...APP_CONFIG.defaultPreferences });
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      updatePreferences,
      toggleSavedMandi,
      toggleSavedCrop,
      resetPreferences,
    }),
    [preferences, updatePreferences, toggleSavedMandi, toggleSavedCrop, resetPreferences],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
