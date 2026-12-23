import { classifyFormat, type NormalizedLine } from './normalize';
import type { CheckResult, UnavailableValue } from './types';
import { validateCin } from './validateCin';
import { validateLlpin } from './validateLlpin';

const UNAVAILABLE: UnavailableValue = { kind: 'unavailable' };

/**
 * Checks a single normalized line by classifying its likely format and
 * dispatching to the appropriate pure validator.
 */
export function checkLine(
  line: NormalizedLine,
  currentYear: number = new Date().getFullYear(),
): CheckResult {
  const candidate = classifyFormat(line.normalized);

  if (candidate === 'cin') {
    return validateCin(line, currentYear);
  }

  if (candidate === 'llpin') {
    return validateLlpin(line);
  }

  if (candidate === 'foreign') {
    return {
      lineNumber: line.lineNumber,
      raw: line.raw,
      normalized: line.normalized,
      status: 'invalid',
      entityKind: 'unknown',
      listingStatus: UNAVAILABLE,
      industryCode: UNAVAILABLE,
      state: UNAVAILABLE,
      yearOfIncorporation: UNAVAILABLE,
      companyType: UNAVAILABLE,
      registrationNumber: UNAVAILABLE,
      errors: [
        {
          field: 'format',
          message:
            'Foreign IDs (FCRN / FLLPIN) are not supported. Enter a 21-character Indian CIN or an 8-character LLPIN like AAA-1234.',
          startIndex: 0,
          endIndex: line.normalized.length,
          expected: '21-character CIN or 8-character LLPIN',
          actual: line.normalized,
        },
      ],
      warnings: [],
    };
  }

  const len = line.normalized.length;
  return {
    lineNumber: line.lineNumber,
    raw: line.raw,
    normalized: line.normalized,
    status: 'invalid',
    entityKind: 'unknown',
    listingStatus: UNAVAILABLE,
    industryCode: UNAVAILABLE,
    state: UNAVAILABLE,
    yearOfIncorporation: UNAVAILABLE,
    companyType: UNAVAILABLE,
    registrationNumber: UNAVAILABLE,
    errors: [
      {
        field: 'length',
        message: `Length is ${len}; expected a 21-character CIN or an 8-character LLPIN like AAA-1234.`,
        startIndex: 0,
        endIndex: len,
        expected: '21-character CIN or 8-character LLPIN',
        actual: `${len} characters`,
      },
    ],
    warnings: [],
  };
}
