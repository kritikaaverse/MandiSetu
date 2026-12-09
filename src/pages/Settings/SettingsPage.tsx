import { useMemo, useState } from 'react';
import { CheckCircle2, Shield, Trash2 } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import {
  getAllCrops,
  getAvailableStates,
  getDistrictsForState,
} from '../../services/mandi/mandiService';

export function SettingsPage() {
  const { t, getCropName } = useTranslation();
  const { preferences, updatePreferences, resetPreferences } = usePreferences();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const states = useMemo(() => getAvailableStates(), []);
  const districts = useMemo(
    () => getDistrictsForState(preferences.preferredState),
    [preferences.preferredState],
  );
  const crops = useMemo(() => getAllCrops(), []);

  const handleClear = () => {
    resetPreferences();
    setStatusMessage(t('settings.clearedSuccess'));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
          {t('settings.title')}
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">{t('settings.subtitle')}</p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#15803D]/30 bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#0F3D24]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
          {statusMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold text-[#0F3D24]">{t('settings.languageSection')}</h2>
          <div className="mt-4">
            <LanguageSwitcher />
          </div>

          <h2 className="mt-6 text-lg font-bold text-[#0F3D24]">{t('settings.regionSection')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
              {t('common.state')}
              <select
                value={preferences.preferredState}
                onChange={(e) => {
                  const nextState = e.target.value;
                  const nextDistricts = getDistrictsForState(nextState);
                  updatePreferences({
                    preferredState: nextState,
                    preferredDistrict: nextDistricts[0] ?? '',
                  });
                  setStatusMessage(t('settings.savedSuccess'));
                }}
                className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
              >
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
              {t('common.district')}
              <select
                value={preferences.preferredDistrict}
                onChange={(e) => {
                  updatePreferences({ preferredDistrict: e.target.value });
                  setStatusMessage(t('settings.savedSuccess'));
                }}
                className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
              >
                {districts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col text-xs font-semibold text-[#4B5563] sm:col-span-2">
              {t('common.crop')}
              <select
                value={preferences.preferredCropId}
                onChange={(e) => {
                  updatePreferences({ preferredCropId: e.target.value });
                  setStatusMessage(t('settings.savedSuccess'));
                }}
                className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
              >
                {crops.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {getCropName(crop.id)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F3D24]">
              {t('settings.notificationsSection')}
            </h2>
            <div className="mt-4 space-y-3">
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] px-4 py-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={preferences.priceDropAlerts}
                  onChange={(e) => {
                    updatePreferences({ priceDropAlerts: e.target.checked });
                    setStatusMessage(t('settings.savedSuccess'));
                  }}
                  className="h-4 w-4 accent-[#0F3D24]"
                />
                <span>{t('settings.priceDropAlerts')}</span>
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] px-4 py-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={preferences.weeklySummaryEnabled}
                  onChange={(e) => {
                    updatePreferences({ weeklySummaryEnabled: e.target.checked });
                    setStatusMessage(t('settings.savedSuccess'));
                  }}
                  className="h-4 w-4 accent-[#0F3D24]"
                />
                <span>{t('settings.weeklySummary')}</span>
              </label>
            </div>

            <div className="mt-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F3D24]">
                <Shield className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
                {t('settings.privacySection')}
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#4B5563]">
                <li>{t('settings.privacyPoints.p1')}</li>
                <li>{t('settings.privacyPoints.p2')}</li>
                <li>{t('settings.privacyPoints.p3')}</li>
                <li>{t('settings.privacyPoints.p4')}</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 border-t border-[#EDE8DC] pt-4">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t('settings.clearDataBtn')}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
