import { describe, expect, it } from 'vitest';
import { validateLlpin } from '../validateLlpin';

function makeLine(value: string, lineNumber = 1) {
  return { lineNumber, raw: value, normalized: value.trim().toUpperCase() };
}

describe('validateLlpin', () => {
  it('accepts valid LLPINs and always sets unencoded fields to "Not encoded"', () => {
    for (const value of ['AAA-0001', 'AAB-1234', 'aaa-9999']) {
      const result = validateLlpin(makeLine(value));
      expect(result.status).toBe('valid');
      expect(result.entityKind).toBe('llp');
      expect(result.listingStatus).toEqual({ kind: 'not_encoded', label: 'Not encoded' });
      expect(result.industryCode).toEqual({ kind: 'not_encoded', label: 'Not encoded' });
      expect(result.state).toEqual({ kind: 'not_encoded', label: 'Not encoded' });
      expect(result.yearOfIncorporation).toEqual({ kind: 'not_encoded', label: 'Not encoded' });
      expect(result.companyType).toEqual({ kind: 'not_encoded', label: 'Not encoded' });
      expect(result.registrationNumber).toEqual({ kind: 'not_encoded', label: 'Not encoded' });
      expect(result.errors).toEqual([]);
      expect(result.warnings).toEqual([]);
    }
  });

  it('treats all-zero number 0000 as valid with a warning', () => {
    const result = validateLlpin(makeLine('AAA-0000'));
    expect(result.status).toBe('valid');
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain('0000');
  });

  it('rejects missing hyphen and suggests the corrected form', () => {
    const result = validateLlpin(makeLine('aaa1234'));
    expect(result.status).toBe('invalid');
    expect(result.entityKind).toBe('llp');
    expect(result.state).toEqual({ kind: 'not_encoded', label: 'Not encoded' });
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({
      field: 'llpinSeparator',
      startIndex: 3,
      endIndex: 4,
      expected: '-',
      actual: '(missing)',
      suggestion: 'AAA-1234',
    });
    expect(result.errors[0]?.message).toContain('AAA-1234');
  });

  it('rejects en-dash and em-dash separators and suggests ASCII hyphen form', () => {
    const enDash = validateLlpin(makeLine('AAA\u20131234'));
    expect(enDash.status).toBe('invalid');
    expect(enDash.errors[0]).toMatchObject({
      field: 'llpinSeparator',
      startIndex: 3,
      endIndex: 4,
      suggestion: 'AAA-1234',
    });
    expect(enDash.errors[0]?.message).toContain('en-dash');

    const emDash = validateLlpin(makeLine('AAB\u20145678'));
    expect(emDash.status).toBe('invalid');
    expect(emDash.errors[0]?.suggestion).toBe('AAB-5678');
    expect(emDash.errors[0]?.message).toContain('em-dash');
  });

  it('reports exact errors for invalid prefix, separator, and digit segments', () => {
    const badPrefix = validateLlpin(makeLine('A1A-1234'));
    expect(badPrefix.status).toBe('invalid');
    expect(badPrefix.errors[0]).toMatchObject({
      field: 'llpinPrefix',
      startIndex: 0,
      endIndex: 3,
      actual: 'A1A',
    });

    const badDigits = validateLlpin(makeLine('AAA-12A4'));
    expect(badDigits.status).toBe('invalid');
    expect(badDigits.errors[0]).toMatchObject({
      field: 'llpinNumber',
      startIndex: 4,
      endIndex: 8,
      actual: '12A4',
    });

    const allBad = validateLlpin(makeLine('123_ABCD'));
    expect(allBad.status).toBe('invalid');
    expect(allBad.errors.map((e) => e.field)).toEqual([
      'llpinPrefix',
      'llpinSeparator',
      'llpinNumber',
    ]);
  });

  it('rejects wrong lengths other than missing-hyphen 7-char form', () => {
    const short = validateLlpin(makeLine('AA-1234'));
    expect(short.status).toBe('invalid');
    expect(short.errors[0]?.field).toBe('length');

    const long = validateLlpin(makeLine('AAAA-1234'));
    expect(long.status).toBe('invalid');
    expect(long.errors[0]?.field).toBe('length');
  });
});
