import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_LANGUAGE, DEFAULT_USER_PREFERENCES } from '../../src/config/defaults';
import type { UserPreferences } from '../../src/types';
import { isValidLanguageCode } from '../../src/utils/sanitize';

const memoryStore = new Map<string, UserPreferences>();
const DATA_DIR =
  process.env.VERCEL === '1'
    ? path.join(os.tmpdir(), 'mandisetu-store')
    : path.join(process.cwd(), 'server', '.data');
const STORE_FILE = path.join(DATA_DIR, 'preferences.json');

let hydrated = false;

function hydrateFromDisk(): void {
  if (hydrated) return;
  hydrated = true;
  try {
    if (!fs.existsSync(STORE_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) as Record<string, UserPreferences>;
    for (const [clientId, prefs] of Object.entries(raw)) {
      memoryStore.set(clientId, prefs);
    }
  } catch {
    // Graceful memory-only operation if filesystem is unavailable or read-only
  }
}

function persistToDisk(): void {
  if (process.env.NODE_ENV === 'test') return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const serialized = JSON.stringify(Object.fromEntries(memoryStore.entries()), null, 2);
    fs.writeFileSync(STORE_FILE, serialized);
  } catch {
    // Ignore disk write failure on ephemeral/read-only environments
  }
}

export function isValidClientId(clientId: unknown): clientId is string {
  return typeof clientId === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(clientId);
}

export function sanitizePreferencesInput(raw: unknown): UserPreferences | null {
  if (!raw || typeof raw !== 'object') return null;
  const input = raw as Partial<UserPreferences>;

  const sanitizeIdList = (arr: unknown, fallback: string[]): string[] => {
    if (!Array.isArray(arr)) return [...fallback];
    return arr
      .filter((item): item is string => typeof item === 'string' && /^[a-z0-9-]{2,48}$/.test(item))
      .slice(0, 30);
  };

  return {
    language: isValidLanguageCode(input.language) ? input.language : DEFAULT_LANGUAGE,
    preferredState:
      typeof input.preferredState === 'string' && input.preferredState.trim().length <= 50
        ? input.preferredState.trim()
        : DEFAULT_USER_PREFERENCES.preferredState,
    preferredDistrict:
      typeof input.preferredDistrict === 'string' && input.preferredDistrict.trim().length <= 50
        ? input.preferredDistrict.trim()
        : DEFAULT_USER_PREFERENCES.preferredDistrict,
    preferredCropId:
      typeof input.preferredCropId === 'string' && /^[a-z0-9_-]{2,32}$/.test(input.preferredCropId)
        ? input.preferredCropId
        : DEFAULT_USER_PREFERENCES.preferredCropId,
    savedMandiIds: sanitizeIdList(input.savedMandiIds, DEFAULT_USER_PREFERENCES.savedMandiIds),
    savedCropIds: sanitizeIdList(input.savedCropIds, DEFAULT_USER_PREFERENCES.savedCropIds),
    priceDropAlerts:
      typeof input.priceDropAlerts === 'boolean'
        ? input.priceDropAlerts
        : DEFAULT_USER_PREFERENCES.priceDropAlerts,
    weeklySummaryEnabled:
      typeof input.weeklySummaryEnabled === 'boolean'
        ? input.weeklySummaryEnabled
        : DEFAULT_USER_PREFERENCES.weeklySummaryEnabled,
  };
}

export function getClientPreferences(clientId: string): UserPreferences | null {
  hydrateFromDisk();
  return memoryStore.get(clientId) ?? null;
}

export function saveClientPreferences(clientId: string, prefs: UserPreferences): UserPreferences {
  hydrateFromDisk();
  memoryStore.set(clientId, prefs);
  persistToDisk();
  return prefs;
}

export function deleteClientPreferences(clientId: string): void {
  hydrateFromDisk();
  memoryStore.delete(clientId);
  persistToDisk();
}
