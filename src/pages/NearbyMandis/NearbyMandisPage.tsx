import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Clock, Compass, MapPin, Navigation, Search } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import {
  estimateStraightLineKm,
  getAllCrops,
  getAllMandis,
  getAvailableStates,
  getDistrictsForState,
  getLatestPricesForCrop,
} from '../../services/mandi/mandiService';
import { formatINR } from '../../utils/formatters';
import { sanitizeSearchQuery } from '../../utils/sanitize';

export function NearbyMandisPage() {
  const { language, t, getCropName } = useTranslation();
  const { preferences, toggleSavedMandi } = usePreferences();

  const mandis = useMemo(() => getAllMandis(), []);
  const crops = useMemo(() => getAllCrops(), []);
  const states = useMemo(() => getAvailableStates(), []);

  const [searchText, setSearchText] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [cropFilter, setCropFilter] = useState('ALL');

  const [geoStatus, setGeoStatus] = useState<'idle' | 'requesting' | 'active' | 'denied'>('idle');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const districts = useMemo(() => getDistrictsForState(stateFilter), [stateFilter]);

  const requestBrowserLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('denied');
      return;
    }
    setGeoStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus('active');
      },
      () => {
        setCoords(null);
        setGeoStatus('denied');
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 },
    );
  };

  const filteredMandis = useMemo(() => {
    const query = sanitizeSearchQuery(searchText).toLowerCase();
    const list = mandis
      .filter((m) => {
        if (stateFilter !== 'ALL' && m.state !== stateFilter) return false;
        if (districtFilter !== 'ALL' && m.district !== districtFilter) return false;
        if (cropFilter !== 'ALL' && !m.supportedCropIds.includes(cropFilter)) return false;
        if (query) {
          const match =
            m.name.toLowerCase().includes(query) ||
            m.district.toLowerCase().includes(query) ||
            m.state.toLowerCase().includes(query) ||
            m.address.toLowerCase().includes(query);
          if (!match) return false;
        }
        return true;
      })
      .map((m) => ({
        mandi: m,
        distanceKm: coords
          ? estimateStraightLineKm(coords.lat, coords.lng, m.coordinates.lat, m.coordinates.lng)
          : null,
      }));

    if (coords) {
      list.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }
    return list;
  }, [mandis, stateFilter, districtFilter, cropFilter, searchText, coords]);

  const sampleCropPricesByMandi = useMemo(() => {
    const targetCrop = cropFilter !== 'ALL' ? cropFilter : preferences.preferredCropId;
    const entries = getLatestPricesForCrop(targetCrop);
    return new Map(entries.map((e) => [e.mandiId, e]));
  }, [cropFilter, preferences.preferredCropId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">{t('nearby.title')}</h1>
        <p className="mt-1 text-sm text-[#4B5563]">{t('nearby.subtitle')}</p>
      </div>

      <SampleDataBanner />

      {/* Location & Filters */}
      <Card>
        <div className="flex flex-col justify-between gap-4 border-b border-[#EDE8DC] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#0F3D24]">
              <Compass className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
              {t('nearby.locationCardTitle')}
            </h2>
            <p className="mt-1 text-xs text-[#4B5563]">
              {geoStatus === 'active'
                ? t('nearby.geoActive')
                : geoStatus === 'denied'
                  ? t('nearby.geoDenied')
                  : t('nearby.manualModeLabel')}
            </p>
          </div>

          <button
            type="button"
            onClick={requestBrowserLocation}
            disabled={geoStatus === 'requesting'}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#0F3D24] bg-white px-4 py-2 text-sm font-semibold text-[#0F3D24] hover:bg-[#ECFDF5] disabled:opacity-60"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            {geoStatus === 'requesting' ? t('nearby.geoChecking') : t('nearby.geoButton')}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.search')}
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(sanitizeSearchQuery(e.target.value))}
                placeholder={t('explorer.searchMandiPlaceholder')}
                className="min-h-[44px] w-full rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] pl-9 pr-3 text-sm text-[#1E2522]"
              />
            </div>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.state')}
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setDistrictFilter('ALL');
              }}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allStates')}</option>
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
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allDistricts')}</option>
              {districts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.crop')}
            <select
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allCrops')}</option>
              {crops.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {getCropName(crop.id)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {coords && (
          <p className="mt-3 text-xs font-medium text-amber-800">{t('nearby.geoDisclaimer')}</p>
        )}
      </Card>

      {filteredMandis.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-6 w-6" aria-hidden="true" />}
          title={t('nearby.emptyTitle')}
          description={t('nearby.emptyDesc')}
          action={
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                setStateFilter('ALL');
                setDistrictFilter('ALL');
                setCropFilter('ALL');
              }}
              className="min-h-[44px] rounded-xl bg-[#0F3D24] px-5 py-2.5 text-sm font-semibold text-white"
            >
              {t('common.resetFilters')}
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredMandis.map(({ mandi, distanceKm }) => {
            const isSaved = preferences.savedMandiIds.includes(mandi.id);
            const samplePrice = sampleCropPricesByMandi.get(mandi.id);

            return (
              <Card key={mandi.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                        {mandi.district}, {mandi.state}
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-[#0F3D24]">{mandi.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSavedMandi(mandi.id)}
                      aria-label={isSaved ? t('common.saved') : t('common.save')}
                      className={`inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border ${
                        isSaved
                          ? 'border-[#15803D] bg-[#ECFDF5] text-[#0F3D24]'
                          : 'border-[#D5CEBE] bg-white text-[#4B5563]'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 flex items-start gap-1.5 text-xs text-[#4B5563]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {mandi.address} ({mandi.pinCode})
                    </span>
                  </p>

                  {distanceKm !== null && (
                    <p className="mt-2 inline-block rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#0F3D24]">
                      {t('nearby.approxDistance', { km: distanceKm })}
                    </p>
                  )}

                  {samplePrice && (
                    <div className="mt-3 rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] px-3 py-2 text-xs">
                      <span className="text-[#4B5563]">
                        {getCropName(samplePrice.cropId)} ({t('common.modalPrice')}):{' '}
                      </span>
                      <span className="font-mono-num font-bold text-[#0F3D24]">
                        {formatINR(samplePrice.modalPrice, language)}
                      </span>
                    </div>
                  )}

                  <div className="mt-3 space-y-1.5 text-xs text-[#4B5563]">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {t('nearby.marketHours')}: {mandi.marketHours} (
                        {mandi.marketDays.join(', ')})
                      </span>
                    </p>
                    <p>
                      <strong className="text-[#1E2522]">{t('nearby.facilities')}:</strong>{' '}
                      {mandi.facilities.join(' • ')}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#EDE8DC] pt-3">
                  {mandi.supportedCropIds.map((cid) => (
                    <span
                      key={cid}
                      className="rounded-full bg-[#EDE8DC]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E2522]"
                    >
                      {getCropName(cid)}
                    </span>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
