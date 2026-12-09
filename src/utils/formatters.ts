import type { LanguageCode } from '../types';

const LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

export function formatINR(amount: number, lang: LanguageCode = 'en', decimals = 0): string {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }
  return new Intl.NumberFormat(LOCALE_MAP[lang], {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatNumber(value: number, lang: LanguageCode = 'en', decimals = 0): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  return new Intl.NumberFormat(LOCALE_MAP[lang], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatDateLabel(isoDate: string, lang: LanguageCode = 'en'): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatTimeStamp(isoTimestamp: string, lang: LanguageCode = 'en'): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function formatPctChange(
  current: number,
  previous: number,
): {
  pct: number;
  direction: 'up' | 'down' | 'flat';
  formatted: string;
} {
  if (!Number.isFinite(previous) || previous <= 0 || !Number.isFinite(current)) {
    return { pct: 0, direction: 'flat', formatted: '0.0%' };
  }
  const pct = ((current - previous) / previous) * 100;
  if (Math.abs(pct) < 0.05) {
    return { pct: 0, direction: 'flat', formatted: '0.0%' };
  }
  const direction = pct > 0 ? 'up' : 'down';
  const sign = pct > 0 ? '+' : '';
  return {
    pct,
    direction,
    formatted: `${sign}${pct.toFixed(1)}%`,
  };
}
