export interface NormalizedLine {
  readonly lineNumber: number;
  readonly raw: string;
  readonly normalized: string;
}

export interface NormalizeResult {
  readonly lines: readonly NormalizedLine[];
  readonly blankLinesSkipped: number;
}

export type FormatCandidate = 'cin' | 'llpin' | 'foreign' | 'unknown';

const LINE_BREAK_REGEX = /\r\n|\r|\n/;
const FOREIGN_ID_REGEX = /^F[0-9]{4,6}$/;
const CIN_PREFIX_REGEX = /^[LU][0-9]{2,}/;
const DASH_CHARS = new Set(['-', '\u2013', '\u2014']);

function hasDashNearPosition3(value: string): boolean {
  for (let i = 2; i <= 4 && i < value.length; i += 1) {
    const ch = value[i];
    if (ch !== undefined && DASH_CHARS.has(ch)) {
      return true;
    }
  }
  return false;
}

/**
 * Splits raw pasted/uploaded text on CRLF, CR, or LF line breaks, preserves
 * 1-based line numbers and original line text (`raw`), trims outer whitespace,
 * converts letters to uppercase, and skips blank/whitespace-only lines.
 *
 * A single trailing empty segment produced by a final newline (e.g. "A\n") is
 * not counted as a skipped blank line.
 */
export function normalizeInput(input: string): NormalizeResult {
  if (input.length === 0) {
    return { lines: [], blankLinesSkipped: 0 };
  }

  const rawLines = input.split(LINE_BREAK_REGEX);
  const lastIndex = rawLines.length - 1;
  const endsWithNewline = rawLines[lastIndex] === '';
  const effectiveLength = endsWithNewline ? rawLines.length - 1 : rawLines.length;

  const lines: NormalizedLine[] = [];
  let blankLinesSkipped = 0;

  for (let i = 0; i < effectiveLength; i += 1) {
    const raw = rawLines[i] ?? '';
    const trimmed = raw.trim();

    if (trimmed.length === 0) {
      blankLinesSkipped += 1;
      continue;
    }

    lines.push({
      lineNumber: i + 1,
      raw,
      normalized: trimmed.toUpperCase(),
    });
  }

  return { lines, blankLinesSkipped };
}

/**
 * Heuristic format classifier used to route a normalized string to the most
 * helpful validator so users receive targeted positional errors.
 *
 * - Foreign IDs (FCRN / FLLPIN, e.g. F01234): explicitly unsupported in MVP.
 * - LLPIN-like: dash/en-dash/em-dash near position 4 (length <= 12), or length 7–9.
 * - CIN-like: length 21, length 18–24 without dash at index 3, or starts with
 *   L/U + 2+ digits with length 10–30.
 * - Otherwise: unknown.
 */
export function classifyFormat(normalized: string): FormatCandidate {
  const len = normalized.length;

  if (FOREIGN_ID_REGEX.test(normalized)) {
    return 'foreign';
  }

  if (hasDashNearPosition3(normalized) && len <= 12) {
    return 'llpin';
  }

  if (len >= 7 && len <= 9) {
    return 'llpin';
  }

  if (len === 21) {
    return 'cin';
  }

  const charAt3 = normalized[3];
  const hasDashAtIndex3 = charAt3 !== undefined && DASH_CHARS.has(charAt3);

  if (len >= 18 && len <= 24 && !hasDashAtIndex3) {
    return 'cin';
  }

  if (len >= 10 && len <= 30 && CIN_PREFIX_REGEX.test(normalized)) {
    return 'cin';
  }

  return 'unknown';
}
