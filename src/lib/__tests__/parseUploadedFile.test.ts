import { describe, expect, it } from 'vitest';
import {
  MAX_FILE_SIZE_BYTES,
  parseCsvRows,
  parseUploadedFile,
  parseUploadedText,
} from '../parseUploadedFile';

describe('parseCsvRows', () => {
  it('parses quoted fields, escaped quotes, and commas inside quotes', () => {
    const csv = 'Name,CIN\n"Acme, ""India"" Ltd",L17110MH1973PLC019786\nBeta,AAA-1234';
    expect(parseCsvRows(csv)).toEqual([
      ['Name', 'CIN'],
      ['Acme, "India" Ltd', 'L17110MH1973PLC019786'],
      ['Beta', 'AAA-1234'],
    ]);
  });

  it('handles CRLF and CR line endings', () => {
    expect(parseCsvRows('A,B\r\n1,2\r3,4')).toEqual([
      ['A', 'B'],
      ['1', '2'],
      ['3', '4'],
    ]);
  });
});

describe('parseUploadedText', () => {
  it('parses .txt files and strips UTF-8 BOM', () => {
    const result = parseUploadedText('\uFEFFL17110MH1973PLC019786\r\nAAA-1234\r\n', 'list.txt');
    expect(result).toEqual({
      ok: true,
      text: 'L17110MH1973PLC019786\nAAA-1234\n',
      fileName: 'list.txt',
      lineCount: 2,
    });
  });

  it('uses column headed CIN (case-insensitive) and keeps invalid values', () => {
    const csv = [
      'Company Name, cin ,Notes',
      'Sample Corp,L17110MH1973PLC019786,Real example',
      'Bad Entry,U74999XX2020PTC123456,Invalid state',
      'Missing Hyphen,AAA1234,Should remain visible',
    ].join('\n');

    const result = parseUploadedText(csv, 'companies.csv');
    expect(result).toEqual({
      ok: true,
      text: 'L17110MH1973PLC019786\nU74999XX2020PTC123456\nAAA1234',
      fileName: 'companies.csv',
      lineCount: 3,
    });
  });

  it('uses column headed LLPIN when present', () => {
    const csv = 'Firm,LLPIN\nAlpha Partners,AAA-1234\nBeta Partners,AAB1234';
    const result = parseUploadedText(csv, 'llps.CSV');
    expect(result).toEqual({
      ok: true,
      text: 'AAA-1234\nAAB1234',
      fileName: 'llps.CSV',
      lineCount: 2,
    });
  });

  it('falls back to the first column when no CIN or LLPIN header exists', () => {
    const csv = 'L17110MH1973PLC019786,Note 1\nAAA-1234,Note 2\nBAD_VALUE,Note 3';
    const result = parseUploadedText(csv, 'no-header.csv');
    expect(result).toEqual({
      ok: true,
      text: 'L17110MH1973PLC019786\nAAA-1234\nBAD_VALUE',
      fileName: 'no-header.csv',
      lineCount: 3,
    });
  });

  it('rejects unsupported extensions and empty files', () => {
    expect(parseUploadedText('hello', 'data.xlsx').ok).toBe(false);
    expect(parseUploadedText('   \n  ', 'empty.txt').ok).toBe(false);
    expect(parseUploadedText('Company,CIN\nAcme,', 'no-values.csv').ok).toBe(false);
  });
});

describe('parseUploadedFile', () => {
  it('reads a valid File via browser File.text()', async () => {
    const file = new File(['L17110MH1973PLC019786\nAAA-1234'], 'sample.txt', {
      type: 'text/plain',
    });
    const result = await parseUploadedFile(file);
    expect(result).toEqual({
      ok: true,
      text: 'L17110MH1973PLC019786\nAAA-1234',
      fileName: 'sample.txt',
      lineCount: 2,
    });
  });

  it('rejects unsupported extensions and oversized files', async () => {
    const badExt = new File(['abc'], 'notes.pdf', { type: 'application/pdf' });
    expect((await parseUploadedFile(badExt)).ok).toBe(false);

    const oversized = {
      name: 'huge.csv',
      size: MAX_FILE_SIZE_BYTES + 1,
      text: async () => 'AAA-1234',
    } as File;

    const result = await parseUploadedFile(oversized);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('5 MB');
    }
  });
});
