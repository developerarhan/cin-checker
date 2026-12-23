import type { FileParseResult } from './types';

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = new Set(['.txt', '.csv']);

function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex === -1) return '';
  return fileName.slice(dotIndex).toLowerCase();
}

function stripBom(text: string): string {
  return text.startsWith('\uFEFF') ? text.slice(1) : text;
}

function countNonBlankLines(text: string): number {
  const lines = text.split(/\r\n|\r|\n/);
  let count = 0;
  for (const line of lines) {
    if (line.trim().length > 0) {
      count += 1;
    }
  }
  return count;
}

/**
 * RFC 4180-compatible CSV parser handling quoted fields, escaped quotes (""),
 * commas inside quotes, and embedded CR/LF/CRLF newlines inside quotes.
 */
export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i] ?? '';

    if (inQuotes) {
      if (ch === '"') {
        const next = text[i + 1];
        if (next === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') {
        i += 1;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

function findIdentifierColumn(headerRow: readonly string[]): number {
  for (let i = 0; i < headerRow.length; i += 1) {
    const normalizedHeader = (headerRow[i] ?? '').trim().toLowerCase();
    if (normalizedHeader === 'cin' || normalizedHeader === 'llpin') {
      return i;
    }
  }
  return -1;
}

function extractCsvValues(rawText: string): string[] {
  const rows = parseCsvRows(rawText);
  if (rows.length === 0) {
    return [];
  }

  const firstRow = rows[0] ?? [];
  const headerColIndex = findIdentifierColumn(firstRow);
  const columnIndex = headerColIndex >= 0 ? headerColIndex : 0;
  const startRow = headerColIndex >= 0 ? 1 : 0;

  const values: string[] = [];
  for (let i = startRow; i < rows.length; i += 1) {
    const currentRow = rows[i];
    if (currentRow === undefined) continue;
    const cellValue = (currentRow[columnIndex] ?? '').trim();
    if (cellValue.length > 0) {
      values.push(cellValue);
    }
  }

  return values;
}

/**
 * Pure text parser for uploaded .txt or .csv content.
 * - For .txt: returns lines intact (BOM stripped) so the textarea fills directly.
 * - For .csv: uses the column headed "CIN" or "LLPIN" (case-insensitive),
 *   otherwise falls back to the first column, keeping invalid values visible.
 */
export function parseUploadedText(rawContent: string, fileName: string): FileParseResult {
  const extension = getFileExtension(fileName);
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    return {
      ok: false,
      error: 'Unsupported file type. Please upload a .txt or .csv file.',
    };
  }

  const cleaned = stripBom(rawContent);
  if (cleaned.trim().length === 0) {
    return {
      ok: false,
      error: 'This file is empty. Choose a file containing CINs or LLPINs.',
    };
  }

  if (extension === '.csv') {
    const values = extractCsvValues(cleaned);
    if (values.length === 0) {
      return {
        ok: false,
        error: 'No values were found in the selected CSV column.',
      };
    }

    return {
      ok: true,
      text: values.join('\n'),
      fileName,
      lineCount: values.length,
    };
  }

  const normalizedNewlines = cleaned.replace(/\r\n|\r/g, '\n');
  const lineCount = countNonBlankLines(normalizedNewlines);

  if (lineCount === 0) {
    return {
      ok: false,
      error: 'This file is empty. Choose a file containing CINs or LLPINs.',
    };
  }

  return {
    ok: true,
    text: normalizedNewlines,
    fileName,
    lineCount,
  };
}

/**
 * Reads a user-selected File strictly inside the browser (no network requests).
 */
export async function parseUploadedFile(file: File): Promise<FileParseResult> {
  const extension = getFileExtension(file.name);
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    return {
      ok: false,
      error: 'Unsupported file type. Please upload a .txt or .csv file.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: 'File is too large (max 5 MB). Split it into smaller files and try again.',
    };
  }

  try {
    const content = await file.text();
    return parseUploadedText(content, file.name);
  } catch {
    return {
      ok: false,
      error: 'Could not read that file. Please try another .txt or .csv file.',
    };
  }
}
