import type { ProfitCalculationInput, ProfitCalculationResult, UserPreferences } from '../../types';

export interface ApiHealthStatus {
  reachable: boolean;
  status?: string;
  dataMode?: string;
  liveFeedConfigured?: boolean;
  timestamp?: string;
}

const CLIENT_ID_KEY = 'mandisetu_client_id_v1';

export function getOrCreateClientId(): string {
  try {
    const existing = window.localStorage?.getItem(CLIENT_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated = `ms-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage?.setItem(CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return 'ms-anonymous-session';
  }
}

export async function fetchApiHealth(): Promise<ApiHealthStatus> {
  if (typeof fetch !== 'function') return { reachable: false };
  try {
    const res = await fetch('/api/health', {
      signal: AbortSignal.timeout(2500),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return { reachable: false };
    const data = (await res.json()) as {
      status?: string;
      dataMode?: string;
      liveFeedConfigured?: boolean;
      timestamp?: string;
    };
    return { reachable: true, ...data };
  } catch {
    return { reachable: false };
  }
}

export async function verifyProfitOnServer(
  input: ProfitCalculationInput,
): Promise<{ verified: boolean; result: ProfitCalculationResult | null }> {
  if (typeof fetch !== 'function') return { verified: false, result: null };
  try {
    const res = await fetch('/api/profit/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return { verified: false, result: null };
    const data = (await res.json()) as {
      valid?: boolean;
      result?: ProfitCalculationResult | null;
      verifiedBy?: string;
    };
    return {
      verified: Boolean(data.valid && data.verifiedBy === 'server'),
      result: data.result ?? null,
    };
  } catch {
    return { verified: false, result: null };
  }
}

export async function syncPreferencesToServer(prefs: UserPreferences): Promise<boolean> {
  if (typeof fetch !== 'function') return false;
  try {
    const res = await fetch('/api/preferences', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Id': getOrCreateClientId(),
      },
      body: JSON.stringify(prefs),
      signal: AbortSignal.timeout(2500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deletePreferencesOnServer(): Promise<boolean> {
  if (typeof fetch !== 'function') return false;
  try {
    const res = await fetch('/api/preferences', {
      method: 'DELETE',
      headers: { 'X-Client-Id': getOrCreateClientId() },
      signal: AbortSignal.timeout(2500),
    });
    return res.ok;
  } catch {
    return false;
  }
}
