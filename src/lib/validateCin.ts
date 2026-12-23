import { getCompanyTypeEntry, getStateCodeEntry } from '../data/mcaCodes';
import type { NormalizedLine } from './normalize';
import type {
  InvalidResult,
  ListingLabel,
  ResultField,
  UnavailableValue,
  ValidCinResult,
  ValidationError,
} from './types';

export const CIN_LENGTH = 21;
export const MIN_INCORPORATION_YEAR = 1850;

const FIVE_DIGITS_REGEX = /^[0-9]{5}$/;
const FOUR_DIGITS_REGEX = /^[0-9]{4}$/;
const SIX_DIGITS_REGEX = /^[0-9]{6}$/;
const UNAVAILABLE: UnavailableValue = { kind: 'unavailable' };

/**
 * Validates a normalized string against the 21-character MCA CIN format.
 * Format check only — does not verify whether the company exists in MCA records.
 */
export function validateCin(
  line: NormalizedLine,
  currentYear: number = new Date().getFullYear(),
): ValidCinResult | InvalidResult {
  const { lineNumber, raw, normalized } = line;
  const len = normalized.length;

  if (len !== CIN_LENGTH) {
    const diff = len < CIN_LENGTH ? CIN_LENGTH - len : len - CIN_LENGTH;
    const detail = len < CIN_LENGTH ? `${diff} missing` : `${diff} extra`;
    return {
      lineNumber,
      raw,
      normalized,
      status: 'invalid',
      entityKind: 'company',
      listingStatus: UNAVAILABLE,
      industryCode: UNAVAILABLE,
      state: UNAVAILABLE,
      yearOfIncorporation: UNAVAILABLE,
      companyType: UNAVAILABLE,
      registrationNumber: UNAVAILABLE,
      errors: [
        {
          field: 'length',
          message: `Length is ${len}; a CIN must be ${CIN_LENGTH} characters (${detail}).`,
          startIndex: 0,
          endIndex: len,
          expected: `${CIN_LENGTH} characters`,
          actual: `${len} characters`,
        },
      ],
      warnings: [],
    };
  }

  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  // C2: Position 1 (index 0) — Listing status (L or U)
  const listingChar = normalized.slice(0, 1);
  let listingStatus: ResultField<ListingLabel> = UNAVAILABLE;
  if (listingChar === 'L') {
    listingStatus = { kind: 'decoded', code: 'L', label: 'Listed' };
  } else if (listingChar === 'U') {
    listingStatus = { kind: 'decoded', code: 'U', label: 'Unlisted' };
  } else {
    errors.push({
      field: 'listing',
      message: `Position 1: "${listingChar}" must be L (Listed) or U (Unlisted).`,
      startIndex: 0,
      endIndex: 1,
      expected: 'L or U',
      actual: listingChar,
    });
  }

  // C3: Positions 2–6 (indices 1..5) — 5-digit NIC industry code
  const industrySegment = normalized.slice(1, 6);
  let industryCode: ResultField<string> = UNAVAILABLE;
  if (FIVE_DIGITS_REGEX.test(industrySegment)) {
    industryCode = { kind: 'decoded', code: industrySegment, label: industrySegment };
  } else {
    errors.push({
      field: 'industry',
      message: `Positions 2–6: "${industrySegment}" must be 5 digits (NIC industry code).`,
      startIndex: 1,
      endIndex: 6,
      expected: '5 digits (0–9)',
      actual: industrySegment,
    });
  }

  // C4: Positions 7–8 (indices 6..7) — 2-letter MCA state/UT code
  const stateSegment = normalized.slice(6, 8);
  const stateEntry = getStateCodeEntry(stateSegment);
  let state: ResultField<string> = UNAVAILABLE;
  if (stateEntry !== undefined) {
    state = { kind: 'decoded', code: stateEntry.code, label: stateEntry.name };
  } else {
    errors.push({
      field: 'state',
      message: `Positions 7–8: "${stateSegment}" is not a recognised MCA state/UT code.`,
      startIndex: 6,
      endIndex: 8,
      expected: '2-letter MCA state/UT code',
      actual: stateSegment,
    });
  }

  // C5: Positions 9–12 (indices 8..11) — 4-digit incorporation year (1850..currentYear)
  const yearSegment = normalized.slice(8, 12);
  let yearOfIncorporation: ResultField<number> = UNAVAILABLE;
  if (!FOUR_DIGITS_REGEX.test(yearSegment)) {
    errors.push({
      field: 'year',
      message: `Positions 9–12: "${yearSegment}" must be a 4-digit year.`,
      startIndex: 8,
      endIndex: 12,
      expected: `4-digit year (${MIN_INCORPORATION_YEAR}–${currentYear})`,
      actual: yearSegment,
    });
  } else {
    const yearValue = Number(yearSegment);
    if (yearValue < MIN_INCORPORATION_YEAR) {
      errors.push({
        field: 'year',
        message: `Positions 9–12: year ${yearValue} is earlier than ${MIN_INCORPORATION_YEAR}.`,
        startIndex: 8,
        endIndex: 12,
        expected: `${MIN_INCORPORATION_YEAR}–${currentYear}`,
        actual: yearSegment,
      });
    } else if (yearValue > currentYear) {
      errors.push({
        field: 'year',
        message: `Positions 9–12: year ${yearValue} cannot be in the future (current year: ${currentYear}).`,
        startIndex: 8,
        endIndex: 12,
        expected: `${MIN_INCORPORATION_YEAR}–${currentYear}`,
        actual: yearSegment,
      });
    } else {
      yearOfIncorporation = { kind: 'decoded', code: yearSegment, label: yearValue };
    }
  }

  // C6: Positions 13–15 (indices 12..14) — 3-letter MCA company type code
  const typeSegment = normalized.slice(12, 15);
  const typeEntry = getCompanyTypeEntry(typeSegment);
  let companyType: ResultField<string> = UNAVAILABLE;
  if (typeEntry !== undefined) {
    companyType = { kind: 'decoded', code: typeEntry.code, label: typeEntry.label };
  } else {
    errors.push({
      field: 'companyType',
      message: `Positions 13–15: "${typeSegment}" is not a recognised MCA company type code.`,
      startIndex: 12,
      endIndex: 15,
      expected: '3-letter MCA company type code',
      actual: typeSegment,
    });
  }

  // C7: Positions 16–21 (indices 15..20) — 6-digit ROC registration number
  const regSegment = normalized.slice(15, 21);
  let registrationNumber: ResultField<string> = UNAVAILABLE;
  if (SIX_DIGITS_REGEX.test(regSegment)) {
    registrationNumber = { kind: 'decoded', code: regSegment, label: regSegment };
    if (regSegment === '000000') {
      warnings.push(
        'Registration number is 000000; double-check that it is not a placeholder.',
      );
    }
  } else {
    errors.push({
      field: 'registrationNumber',
      message: `Positions 16–21: "${regSegment}" must be 6 digits (ROC registration number).`,
      startIndex: 15,
      endIndex: 21,
      expected: '6 digits (0–9)',
      actual: regSegment,
    });
  }

  if (
    errors.length === 0 &&
    listingStatus.kind === 'decoded' &&
    industryCode.kind === 'decoded' &&
    state.kind === 'decoded' &&
    yearOfIncorporation.kind === 'decoded' &&
    companyType.kind === 'decoded' &&
    registrationNumber.kind === 'decoded'
  ) {
    return {
      lineNumber,
      raw,
      normalized,
      status: 'valid',
      entityKind: 'company',
      listingStatus,
      industryCode,
      state,
      yearOfIncorporation,
      companyType,
      registrationNumber,
      errors: [],
      warnings,
    };
  }

  return {
    lineNumber,
    raw,
    normalized,
    status: 'invalid',
    entityKind: 'company',
    listingStatus,
    industryCode,
    state,
    yearOfIncorporation,
    companyType,
    registrationNumber,
    errors,
    warnings,
  };
}
