import { Info } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

export function SampleDataBanner({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#15803D]/25 bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#0F3D24]">
        <Info className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
        {t('common.sampleBadge')}
      </span>
    );
  }

  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-[#D9CDB4] bg-[#EDE8DC]/70 px-4 py-3 text-sm text-[#1E2522]"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D24]" aria-hidden="true" />
      <p>
        <span className="font-semibold text-[#0F3D24]">{t('common.sampleBadge')}: </span>
        {t('common.sampleDisclaimer')}
      </p>
    </div>
  );
}
