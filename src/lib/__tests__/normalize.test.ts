import { describe, expect, it } from 'vitest';
import { classifyFormat, normalizeInput } from '../normalize';

describe('normalizeInput', () => {
  it('returns empty results for empty input', () => {
    expect(normalizeInput('')).toEqual({ lines: [], blankLinesSkipped: 0 });
  });

  it('handles LF, CRLF, and CR line endings with accurate 1-based line numbers', () => {
    const input = 'L17110MH1973PLC019786\r\naaa-1234\rU74999MH2020PTC123456\n';
    const result = normalizeInput(input);

    expect(result.blankLinesSkipped).toBe(0);
    expect(result.lines).toEqual([
      { lineNumber: 1, raw: 'L17110MH1973PLC019786', normalized: 'L17110MH1973PLC019786' },
      { lineNumber: 2, raw: 'aaa-1234', normalized: 'AAA-1234' },
      { lineNumber: 3, raw: 'U74999MH2020PTC123456', normalized: 'U74999MH2020PTC123456' },
    ]);
  });

  it('skips blank and whitespace-only lines while keeping original line numbers', () => {
    const input = '\n  \t \nL17110MH1973PLC019786\n\nAAA-1234\n   \n';
    const result = normalizeInput(input);

    expect(result.blankLinesSkipped).toBe(4);
    expect(result.lines.map((line) => line.lineNumber)).toEqual([3, 5]);
  });

  it('trims outer whitespace, uppercases letters, preserves raw and inner spaces', () => {
    const input = '  u74999 mh2020ptc123456\t';
    const result = normalizeInput(input);

    expect(result.lines).toEqual([
      {
        lineNumber: 1,
        raw: '  u74999 mh2020ptc123456\t',
        normalized: 'U74999 MH2020PTC123456',
      },
    ]);
  });

  it('handles a very long 10,000-character line intact', () => {
    const longLine = 'a'.repeat(10_000);
    const result = normalizeInput(longLine);

    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]?.normalized.length).toBe(10_000);
    expect(result.lines[0]?.normalized.startsWith('AAA')).toBe(true);
    expect(result.blankLinesSkipped).toBe(0);
  });

  it('handles 1,500 lines cleanly without dropping entries', () => {
    const lines = Array.from({ length: 1_500 }, (_, i) => `AAA-${String(i).padStart(4, '0')}`);
    const result = normalizeInput(lines.join('\n'));

    expect(result.lines).toHaveLength(1_500);
    expect(result.blankLinesSkipped).toBe(0);
    expect(result.lines[0]?.lineNumber).toBe(1);
    expect(result.lines[1_499]?.lineNumber).toBe(1_500);
  });

  it('counts whitespace-only input lines as blank lines skipped', () => {
    const result = normalizeInput('   \n  ');
    expect(result.lines).toEqual([]);
    expect(result.blankLinesSkipped).toBe(2);
  });
});

describe('classifyFormat', () => {
  it('classifies valid and near-miss CIN strings as cin', () => {
    expect(classifyFormat('L17110MH1973PLC019786')).toBe('cin');
    expect(classifyFormat('U74999MH2020PTC12345')).toBe('cin'); // 20 chars
    expect(classifyFormat('U74999MH2020PTC1234567')).toBe('cin'); // 22 chars
    expect(classifyFormat('U74999MH202')).toBe('cin'); // 11 chars, starts with U + digits
    expect(classifyFormat('X74999MH2020PTC123456')).toBe('cin'); // 21 chars, wrong prefix
  });

  it('classifies valid and near-miss LLPIN strings as llpin', () => {
    expect(classifyFormat('AAA-1234')).toBe('llpin');
    expect(classifyFormat('FOO-1234')).toBe('llpin'); // must not be treated as foreign
    expect(classifyFormat('AAA1234')).toBe('llpin'); // missing hyphen
    expect(classifyFormat('AAA\u20131234')).toBe('llpin'); // en-dash
    expect(classifyFormat('AAA\u20141234')).toBe('llpin'); // em-dash
    expect(classifyFormat('AA-1234')).toBe('llpin');
    expect(classifyFormat('AAAA-1234')).toBe('llpin');
  });

  it('classifies FCRN/FLLPIN-like IDs as foreign', () => {
    expect(classifyFormat('F01234')).toBe('foreign');
    expect(classifyFormat('F0001')).toBe('foreign');
    expect(classifyFormat('F012345')).toBe('foreign');
  });

  it('classifies unrelated short or very long strings as unknown', () => {
    expect(classifyFormat('ABC')).toBe('unknown');
    expect(classifyFormat('12345')).toBe('unknown');
    expect(classifyFormat('A'.repeat(10_000))).toBe('unknown');
    expect(classifyFormat('U1234')).toBe('unknown');
  });
});
