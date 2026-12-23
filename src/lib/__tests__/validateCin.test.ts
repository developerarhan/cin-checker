import { describe, expect, it } from 'vitest';
import { checkLine } from '../checkLine';
import { validateCin } from '../validateCin';

const FIXED_YEAR = 2026;

function makeLine(value: string, lineNumber = 1) {
  return { lineNumber, raw: value, normalized: value.trim().toUpperCase() };
}

describe('validateCin', () => {
  it('accepts real sample CIN L17110MH1973PLC019786 and decodes all fields', () => {
    const result = validateCin(makeLine('L17110MH1973PLC019786'), FIXED_YEAR);

    expect(result.status).toBe('valid');
    expect(result.entityKind).toBe('company');
    expect(result.listingStatus).toEqual({ kind: 'decoded', code: 'L', label: 'Listed' });
    expect(result.industryCode).toEqual({ kind: 'decoded', code: '17110', label: '17110' });
    expect(result.state).toEqual({ kind: 'decoded', code: 'MH', label: 'Maharashtra' });
    expect(result.yearOfIncorporation).toEqual({ kind: 'decoded', code: '1973', label: 1973 });
    expect(result.companyType).toEqual({
      kind: 'decoded',
      code: 'PLC',
      label: 'Public Limited Company',
    });
    expect(result.registrationNumber).toEqual({
      kind: 'decoded',
      code: '019786',
      label: '019786',
    });
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('accepts unlisted company CIN and lowercase input via checkLine', () => {
    const result = checkLine(makeLine('u74999ka2020ptc123456'), FIXED_YEAR);

    expect(result.status).toBe('valid');
    expect(result.normalized).toBe('U74999KA2020PTC123456');
    expect(result.listingStatus).toEqual({ kind: 'decoded', code: 'U', label: 'Unlisted' });
    expect(result.state).toEqual({ kind: 'decoded', code: 'KA', label: 'Karnataka' });
    expect(result.companyType).toEqual({
      kind: 'decoded',
      code: 'PTC',
      label: 'Private Limited Company',
    });
    expect(result.warnings).toEqual([]);
  });

  it('accepts paired state codes OR/OD, TG/TS, UR/UT, CT/CG', () => {
    const pairs: Array<[string, string]> = [
      ['OR', 'Odisha'],
      ['OD', 'Odisha'],
      ['TG', 'Telangana'],
      ['TS', 'Telangana'],
      ['UR', 'Uttarakhand'],
      ['UT', 'Uttarakhand'],
      ['CT', 'Chhattisgarh'],
      ['CG', 'Chhattisgarh'],
    ];

    for (const [code, name] of pairs) {
      const result = validateCin(makeLine(`U74999${code}2020PTC123456`), FIXED_YEAR);
      expect(result.status).toBe('valid');
      expect(result.state).toEqual({ kind: 'decoded', code, label: name });
    }
  });

  it('rejects excluded unsourced state codes', () => {
    for (const badState of ['BH', 'ME', 'MI', 'PN', 'LA', 'XX']) {
      const result = validateCin(makeLine(`U74999${badState}2020PTC123456`), FIXED_YEAR);
      expect(result.status).toBe('invalid');
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        field: 'state',
        startIndex: 6,
        endIndex: 8,
        actual: badState,
      });
    }
  });

  it('accepts FLC with unconfirmed meaning label', () => {
    const result = validateCin(makeLine('U74999MH2020FLC123456'), FIXED_YEAR);

    expect(result.status).toBe('valid');
    expect(result.companyType).toEqual({
      kind: 'decoded',
      code: 'FLC',
      label: 'FLC (meaning not confirmed)',
    });
  });

  it('accepts both ULL and ULC as public unlimited company', () => {
    for (const code of ['ULL', 'ULC']) {
      const result = validateCin(makeLine(`U74999MH2020${code}123456`), FIXED_YEAR);
      expect(result.status).toBe('valid');
      expect(result.companyType).toEqual({
        kind: 'decoded',
        code,
        label: 'Public Company with Unlimited Liability',
      });
    }
  });

  it('rejects excluded/unrecognised company type codes', () => {
    for (const badType of ['NPO', 'NPN', 'ZZZ']) {
      const result = validateCin(makeLine(`U74999MH2020${badType}123456`), FIXED_YEAR);
      expect(result.status).toBe('invalid');
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        field: 'companyType',
        startIndex: 12,
        endIndex: 15,
        actual: badType,
      });
    }
  });

  it('enforces year bounds from 1850 to currentYear', () => {
    expect(validateCin(makeLine('U74999MH1850PTC123456'), FIXED_YEAR).status).toBe('valid');
    expect(validateCin(makeLine(`U74999MH${FIXED_YEAR}PTC123456`), FIXED_YEAR).status).toBe('valid');

    const tooEarly = validateCin(makeLine('U74999MH1849PTC123456'), FIXED_YEAR);
    expect(tooEarly.status).toBe('invalid');
    expect(tooEarly.errors[0]).toMatchObject({
      field: 'year',
      startIndex: 8,
      endIndex: 12,
      actual: '1849',
    });

    const future = validateCin(makeLine(`U74999MH${FIXED_YEAR + 1}PTC123456`), FIXED_YEAR);
    expect(future.status).toBe('invalid');
    expect(future.errors[0]).toMatchObject({
      field: 'year',
      startIndex: 8,
      endIndex: 12,
      actual: String(FIXED_YEAR + 1),
    });

    const nonDigits = validateCin(makeLine('U74999MH202XPTC123456'), FIXED_YEAR);
    expect(nonDigits.status).toBe('invalid');
    expect(nonDigits.errors[0]?.message).toContain('4-digit year');
  });

  it('treats all-zero registration number 000000 as valid with a warning', () => {
    const result = validateCin(makeLine('U74999MH2020PTC000000'), FIXED_YEAR);

    expect(result.status).toBe('valid');
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain('000000');
  });

  it('reports exact positional errors for listing, industry, and registration number', () => {
    const badListing = validateCin(makeLine('X74999MH2020PTC123456'), FIXED_YEAR);
    expect(badListing.errors[0]).toMatchObject({ field: 'listing', startIndex: 0, endIndex: 1 });

    const badIndustry = validateCin(makeLine('U74A99MH2020PTC123456'), FIXED_YEAR);
    expect(badIndustry.errors[0]).toMatchObject({ field: 'industry', startIndex: 1, endIndex: 6 });

    const badReg = validateCin(makeLine('U74999MH2020PTC12345A'), FIXED_YEAR);
    expect(badReg.errors[0]).toMatchObject({
      field: 'registrationNumber',
      startIndex: 15,
      endIndex: 21,
    });
  });

  it('collects multiple simultaneous errors while still decoding valid segments', () => {
    const result = validateCin(makeLine('X74A99XX1840ZZZ12345A'), FIXED_YEAR);

    expect(result.status).toBe('invalid');
    expect(result.errors.map((e) => e.field)).toEqual([
      'listing',
      'industry',
      'state',
      'year',
      'companyType',
      'registrationNumber',
    ]);
    expect(result.state).toEqual({ kind: 'unavailable' });

    const partial = validateCin(makeLine('X74999MH2020PLC12345A'), FIXED_YEAR);
    expect(partial.status).toBe('invalid');
    expect(partial.errors).toHaveLength(2);
    expect(partial.state).toEqual({ kind: 'decoded', code: 'MH', label: 'Maharashtra' });
    expect(partial.yearOfIncorporation).toEqual({ kind: 'decoded', code: '2020', label: 2020 });
  });

  it('rejects wrong lengths including inner spaces shifting length', () => {
    const short = validateCin(makeLine('U74999MH2020PTC12345'), FIXED_YEAR);
    expect(short.status).toBe('invalid');
    expect(short.errors).toHaveLength(1);
    expect(short.errors[0]?.field).toBe('length');
    expect(short.errors[0]?.message).toContain('1 missing');

    const long = validateCin(makeLine('U74999MH2020PTC1234567'), FIXED_YEAR);
    expect(long.status).toBe('invalid');
    expect(long.errors[0]?.message).toContain('1 extra');

    const spaced = validateCin(makeLine('U74999 MH2020PTC12345'), FIXED_YEAR);
    expect(spaced.status).toBe('invalid');
    expect(spaced.errors[0]?.field).toBe('state');
  });
});
