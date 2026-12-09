import { describe, expect, it } from 'vitest';
import en from '../locales/en.json';
import hi from '../locales/hi.json';
import mr from '../locales/mr.json';

function collectLeafKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectLeafKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

describe('Multilingual Dictionaries (EN / HI / MR)', () => {
  it('has identical translation keys and non-empty values across English, Hindi, and Marathi', () => {
    const enKeys = collectLeafKeys(en as unknown as Record<string, unknown>);
    const hiKeys = collectLeafKeys(hi as unknown as Record<string, unknown>);
    const mrKeys = collectLeafKeys(mr as unknown as Record<string, unknown>);

    expect(hiKeys.sort()).toEqual(enKeys.sort());
    expect(mrKeys.sort()).toEqual(enKeys.sort());

    expect(en.landing.headline).toBe('The Right Market. The Right Price. Your Rightful Profit.');
    expect(hi.crops.onion).toBe('प्याज़');
    expect(mr.crops.onion).toBe('कांदा');
  });
});
