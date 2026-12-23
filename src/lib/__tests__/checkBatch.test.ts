import { describe, expect, it } from 'vitest';
import { checkBatch } from '../checkBatch';

const FIXED_YEAR = 2026;

describe('checkBatch', () => {
  it('handles empty input cleanly', () => {
    const result = checkBatch('', FIXED_YEAR);
    expect(result.items).toEqual([]);
    expect(result.summary).toEqual({
      total: 0,
      validCompanies: 0,
      validLlps: 0,
      invalid: 0,
      blankLinesSkipped: 0,
    });
  });

  it('checks mixed valid CIN, valid LLPIN, blank lines, foreign ID, and unknown strings', () => {
    const input = [
      'L17110MH1973PLC019786',
      '',
      'AAA-1234',
      'AAA1234',
      'F01234',
      'INVALID_ENTRY',
    ].join('\n');

    const result = checkBatch(input, FIXED_YEAR);

    expect(result.summary).toEqual({
      total: 5,
      validCompanies: 1,
      validLlps: 1,
      invalid: 3,
      blankLinesSkipped: 1,
    });

    expect(result.items[0]?.lineNumber).toBe(1);
    expect(result.items[0]?.status).toBe('valid');

    expect(result.items[1]?.lineNumber).toBe(3);
    expect(result.items[1]?.status).toBe('valid');
    expect(result.items[1]?.state).toEqual({ kind: 'not_encoded', label: 'Not encoded' });

    expect(result.items[2]?.lineNumber).toBe(4);
    expect(result.items[2]?.errors[0]?.suggestion).toBe('AAA-1234');

    expect(result.items[3]?.lineNumber).toBe(5);
    expect(result.items[3]?.entityKind).toBe('unknown');
    expect(result.items[3]?.errors[0]?.message).toContain('not supported');

    expect(result.items[4]?.lineNumber).toBe(6);
    expect(result.items[4]?.entityKind).toBe('unknown');
  });

  it('processes a very long 10,000-character unknown line accurately', () => {
    const result = checkBatch('Z'.repeat(10_000), FIXED_YEAR);

    expect(result.summary.invalid).toBe(1);
    expect(result.items[0]?.errors[0]?.message).toContain('10000');
  });

  it('processes 2,000 mixed lines accurately and quickly', () => {
    const lines: string[] = [];
    for (let i = 0; i < 2_000; i += 1) {
      if (i % 4 === 0) {
        lines.push('L17110MH1973PLC019786');
      } else if (i % 4 === 1) {
        lines.push('AAB-1234');
      } else if (i % 4 === 2) {
        lines.push('U74999XX2020PTC123456');
      } else {
        lines.push('AAA1234');
      }
    }

    const start = performance.now();
    const result = checkBatch(lines.join('\n'), FIXED_YEAR);
    const elapsedMs = performance.now() - start;

    expect(result.summary).toEqual({
      total: 2_000,
      validCompanies: 500,
      validLlps: 500,
      invalid: 1_000,
      blankLinesSkipped: 0,
    });
    expect(elapsedMs).toBeLessThan(2_000);
  });
});
