export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F3D24] shadow-sm">
        <svg width="22" height="22" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M12 42C18 30 25 25 32 25C39 25 46 30 52 42"
            stroke="#34D399"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M10 47H54" stroke="#EDE8DC" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M32 13C32 13 22 19 22 27C22 31.5 26.5 35 32 35C37.5 35 42 31.5 42 27C42 19 32 13 32 13Z"
            fill="#10B981"
          />
          <path d="M32 17V33" stroke="#0F3D24" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-base font-bold tracking-tight text-[#0F3D24]">MandiSetu</span>
          <span className="text-[11px] font-medium text-[#4B5563]">Transparent Markets</span>
        </span>
      )}
    </span>
  );
}
