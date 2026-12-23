import type { NormalizedLine } from './normalize';
import type {
  InvalidResult,
  NotEncodedValue,
  ValidLlpinResult,
  ValidationError,
} from './types';

export const LLPIN_LENGTH = 8;

const THREE_LETTERS_REGEX = /^[A-Z]{3}$/;
const FOUR_DIGITS_REGEX = /^[0-9]{4}$/;
const MISSING_HYPHEN_REGEX = /^([A-Z]{3})([0-9]{4})$/;
const NOT_ENCODED: NotEncodedValue = { kind: 'not_encoded', label: 'Not encoded' };

function describeDashChar(ch: string): string {
  if (ch === '\u2013') return 'en-dash "–"';
  if (ch === '\u2014') return 'em-dash "—"';
  return `"${ch}"`;
}

/**
 * Validates a normalized string against the 8-character MCA LLPIN format
 * (AAA-NNNN). An LLPIN does not encode listing status, state, year, or type,
 * so those fields are always returned as "Not encoded".
 */
export function validateLlpin(line: NormalizedLine): ValidLlpinResult | InvalidResult {
  const { lineNumber, raw, normalized } = line;
  const len = normalized.length;

  // Missing hyphen: e.g. "AAA1234" -> invalid, suggest "AAA-1234"
  const missingHyphenMatch = MISSING_HYPHEN_REGEX.exec(normalized);
  if (missingHyphenMatch !== null) {
    const prefix = missingHyphenMatch[1] ?? '';
    const digits = missingHyphenMatch[2] ?? '';
    const suggestion = `${prefix}-${digits}`;
    return {
      lineNumber,
      raw,
      normalized,
      status: 'invalid',
      entityKind: 'llp',
      listingStatus: NOT_ENCODED,
      industryCode: NOT_ENCODED,
      state: NOT_ENCODED,
      yearOfIncorporation: NOT_ENCODED,
      companyType: NOT_ENCODED,
      registrationNumber: NOT_ENCODED,
      errors: [
        {
          field: 'llpinSeparator',
          message: `Missing hyphen at position 4. Did you mean ${suggestion}?`,
          startIndex: 3,
          endIndex: 4,
          expected: '-',
          actual: '(missing)',
          suggestion,
        },
      ],
      warnings: [],
    };
  }

  if (len !== LLPIN_LENGTH) {
    return {
      lineNumber,
      raw,
      normalized,
      status: 'invalid',
      entityKind: 'llp',
      listingStatus: NOT_ENCODED,
      industryCode: NOT_ENCODED,
      state: NOT_ENCODED,
      yearOfIncorporation: NOT_ENCODED,
      companyType: NOT_ENCODED,
      registrationNumber: NOT_ENCODED,
      errors: [
        {
          field: 'length',
          message: `Length is ${len}; an LLPIN must be ${LLPIN_LENGTH} characters like AAA-1234.`,
          startIndex: 0,
          endIndex: len,
          expected: `${LLPIN_LENGTH} characters (AAA-NNNN)`,
          actual: `${len} characters`,
        },
      ],
      warnings: [],
    };
  }

  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  const prefix = normalized.slice(0, 3);
  const separator = normalized.slice(3, 4);
  const digits = normalized.slice(4, 8);

  const prefixValid = THREE_LETTERS_REGEX.test(prefix);
  const separatorValid = separator === '-';
  const digitsValid = FOUR_DIGITS_REGEX.test(digits);

  if (!prefixValid) {
    errors.push({
      field: 'llpinPrefix',
      message: `Positions 1–3: "${prefix}" must be 3 letters (A–Z).`,
      startIndex: 0,
      endIndex: 3,
      expected: '3 letters (A–Z)',
      actual: prefix,
    });
  }

  if (!separatorValid) {
    const isUnicodeDash = separator === '\u2013' || separator === '\u2014';
    const suggestion = prefixValid && digitsValid ? `${prefix}-${digits}` : undefined;
    const baseMessage = isUnicodeDash
      ? `Position 4: expected ASCII hyphen "-", found ${describeDashChar(separator)}.`
      : `Position 4: expected hyphen "-", found ${describeDashChar(separator)}.`;
    const message = suggestion !== undefined ? `${baseMessage} Did you mean ${suggestion}?` : baseMessage;

    const error: ValidationError =
      suggestion !== undefined
        ? {
            field: 'llpinSeparator',
            message,
            startIndex: 3,
            endIndex: 4,
            expected: '-',
            actual: separator,
            suggestion,
          }
        : {
            field: 'llpinSeparator',
            message,
            startIndex: 3,
            endIndex: 4,
            expected: '-',
            actual: separator,
          };

    errors.push(error);
  }

  if (!digitsValid) {
    errors.push({
      field: 'llpinNumber',
      message: `Positions 5–8: "${digits}" must be 4 digits (0–9).`,
      startIndex: 4,
      endIndex: 8,
      expected: '4 digits (0–9)',
      actual: digits,
    });
  } else if (digits === '0000') {
    warnings.push('LLPIN number is 0000; double-check that it is not a placeholder.');
  }

  if (errors.length === 0) {
    return {
      lineNumber,
      raw,
      normalized,
      status: 'valid',
      entityKind: 'llp',
      listingStatus: NOT_ENCODED,
      industryCode: NOT_ENCODED,
      state: NOT_ENCODED,
      yearOfIncorporation: NOT_ENCODED,
      companyType: NOT_ENCODED,
      registrationNumber: NOT_ENCODED,
      errors: [],
      warnings,
    };
  }

  return {
    lineNumber,
    raw,
    normalized,
    status: 'invalid',
    entityKind: 'llp',
    listingStatus: NOT_ENCODED,
    industryCode: NOT_ENCODED,
    state: NOT_ENCODED,
    yearOfIncorporation: NOT_ENCODED,
    companyType: NOT_ENCODED,
    registrationNumber: NOT_ENCODED,
    errors,
    warnings,
  };
}
