import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Plus, Scale, Trash2 } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import {
  getAllCrops,
  getAllMandis,
  getLatestPricesForCrop,
} from '../../services/mandi/mandiService';
import { formatINR } from '../../utils/formatters';

export function WatchlistPage() {
  const { language, t, getCropName } = useTranslation();
  const { preferences, toggleSavedMandi, toggleSavedCrop } = usePreferences();

  const allMandis = useMemo(() => getAllMandis(), []);
  const allCrops = useMemo(() => getAllCrops(), []);

  const savedMandis = useMemo(
    () => allMandis.filter((m) => preferences.savedMandiIds.includes(m.id)),
    [allMandis, preferences.savedMandiIds],
  );

  const savedCrops = useMemo(
    () => allCrops.filter((c) => preferences.savedCropIds.includes(c.id)),
    [allCrops, preferences.savedCropIds],
  );

  const unsavedCrops = useMemo(
    () => allCrops.filter((c) => !preferences.savedCropIds.includes(c.id)),
    [allCrops, preferences.savedCropIds],
  );

  const compareParam = savedMandis
    .slice(0, 4)
    .map((m) => m.id)
    .join(',');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
            {t('watchlist.title')}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">{t('watchlist.subtitle')}</p>
        </div>

        {savedMandis.length >= 2 && (
          <Link
            to={`/comparison?mandis=${compareParam}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F3D24] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            <Scale className="h-4 w-4" aria-hidden="true" />
            {t('watchlist.compareSavedBtn')}
          </Link>
        )}
      </div>

      <SampleDataBanner />

      {/* Saved Mandis */}
      <section aria-labelledby="saved-mandis-heading" className="space-y-4">
        <h2 id="saved-mandis-heading" className="text-xl font-bold text-[#0F3D24]">
          {t('watchlist.savedMandisTitle')} ({savedMandis.length})
        </h2>

        {savedMandis.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
            title={t('watchlist.emptyMandisTitle')}
            description={t('watchlist.emptyMandisDesc')}
            action={
              <Link
                to="/explorer"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#0F3D24] px-5 py-2.5 text-sm font-semibold text-white"
              >
                {t('common.explorePrices')}
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savedMandis.map((mandi) => (
              <Card key={mandi.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-[#0F3D24]">{mandi.name}</h3>
                      <p className="text-xs text-[#4B5563]">
                        {mandi.district}, {mandi.state}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSavedMandi(mandi.id)}
                      aria-label={`${t('common.remove')} ${mandi.name}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[#4B5563]">{mandi.address}</p>
                </div>

                <div className="mt-4 flex gap-2 border-t border-[#EDE8DC] pt-3">
                  <Link
                    to={`/explorer`}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] text-xs font-semibold text-[#1E2522]"
                  >
                    {t('common.explorePrices')}
                  </Link>
                  <Link
                    to={`/calculator?mandi=${mandi.id}`}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-xl bg-[#0F3D24] text-xs font-semibold text-white"
                  >
                    {t('common.calculate')}
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Saved Crops */}
      <section aria-labelledby="saved-crops-heading" className="space-y-4">
        <h2 id="saved-crops-heading" className="text-xl font-bold text-[#0F3D24]">
          {t('watchlist.savedCropsTitle')} ({savedCrops.length})
        </h2>

        {savedCrops.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
            title={t('watchlist.emptyCropsTitle')}
            description={t('watchlist.emptyCropsDesc')}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedCrops.map((crop) => {
              const latest = getLatestPricesForCrop(crop.id)[0];
              return (
                <Card key={crop.id} className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#1E2522]">{getCropName(crop.id)}</h3>
                    <p className="text-xs text-[#4B5563]">
                      {latest
                        ? `${latest.mandi.name}: ${formatINR(latest.modalPrice, language)}`
                        : t('common.notAvailable')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSavedCrop(crop.id)}
                    aria-label={`${t('common.remove')} ${getCropName(crop.id)}`}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Card>
              );
            })}
          </div>
        )}

        {unsavedCrops.length > 0 && (
          <Card>
            <p className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
              {t('watchlist.addCropPrompt')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {unsavedCrops.map((crop) => (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => toggleSavedCrop(crop.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] px-3 text-xs font-semibold text-[#1E2522] hover:bg-[#ECFDF5]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                  {getCropName(crop.id)}
                </button>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
