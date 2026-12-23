import { describe, expect, it } from 'vitest';
import {
  COMPANY_TYPE_CODES,
  STATE_CODES,
  getCompanyTypeEntry,
  getStateCodeEntry,
} from '../../data/mcaCodes';

describe('MCA state codes', () => {
  const entries = Object.entries(STATE_CODES);

  it('uses exactly 2 uppercase ASCII letters for every key and matching entry code', () => {
    expect(entries.length).toBe(40);
    for (const [key, entry] of entries) {
      expect(key).toMatch(/^[A-Z]{2}$/);
      expect(entry.code).toBe(key);
      expect(entry.name.trim().length).toBeGreaterThan(0);
    }
  });

  it('accepts paired state codes with matching names', () => {
    expect(getStateCodeEntry('OR')?.name).toBe('Odisha');
    expect(getStateCodeEntry('OD')?.name).toBe('Odisha');
    expect(getStateCodeEntry('TG')?.name).toBe('Telangana');
    expect(getStateCodeEntry('TS')?.name).toBe('Telangana');
    expect(getStateCodeEntry('UR')?.name).toBe('Uttarakhand');
    expect(getStateCodeEntry('UT')?.name).toBe('Uttarakhand');
    expect(getStateCodeEntry('CT')?.name).toBe('Chhattisgarh');
    expect(getStateCodeEntry('CG')?.name).toBe('Chhattisgarh');
  });

  it('excludes unsourced alternate state codes', () => {
    for (const excluded of ['BH', 'ME', 'MI', 'PN', 'LA']) {
      expect(getStateCodeEntry(excluded)).toBeUndefined();
    }
  });

  it('safely ignores Object prototype property names', () => {
    expect(getStateCodeEntry('toString')).toBeUndefined();
    expect(getStateCodeEntry('constructor')).toBeUndefined();
  });

  it('decodes MH as Maharashtra', () => {
    expect(getStateCodeEntry('MH')?.name).toBe('Maharashtra');
  });
});

describe('MCA company type codes', () => {
  const entries = Object.entries(COMPANY_TYPE_CODES);

  it('uses exactly 3 uppercase ASCII letters for every key and matching entry code', () => {
    expect(entries.length).toBe(13);
    for (const [key, entry] of entries) {
      expect(key).toMatch(/^[A-Z]{3}$/);
      expect(entry.code).toBe(key);
      expect(entry.label.trim().length).toBeGreaterThan(0);
    }
  });

  it('returns unconfirmed label for FLC', () => {
    const flc = getCompanyTypeEntry('FLC');
    expect(flc?.label).toBe('FLC (meaning not confirmed)');
    expect(flc?.unverified).toBe(true);
  });

  it('accepts both ULL and ULC as public unlimited company marked unverified', () => {
    const ull = getCompanyTypeEntry('ULL');
    const ulc = getCompanyTypeEntry('ULC');
    expect(ull?.label).toBe('Public Company with Unlimited Liability');
    expect(ull?.unverified).toBe(true);
    expect(ulc?.label).toBe('Public Company with Unlimited Liability');
    expect(ulc?.unverified).toBe(true);
  });

  it('excludes unverified company type aliases', () => {
    expect(getCompanyTypeEntry('NPO')).toBeUndefined();
    expect(getCompanyTypeEntry('NPN')).toBeUndefined();
  });

  it('safely ignores Object prototype property names', () => {
    expect(getCompanyTypeEntry('toString')).toBeUndefined();
    expect(getCompanyTypeEntry('valueOf')).toBeUndefined();
  });

  it('decodes PLC as Public Limited Company', () => {
    expect(getCompanyTypeEntry('PLC')?.label).toBe('Public Limited Company');
  });
});
