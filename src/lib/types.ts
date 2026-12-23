export type FormatStatus = 'valid' | 'invalid';
export type EntityKind = 'company' | 'llp' | 'unknown';
export type ListingLabel = 'Listed' | 'Unlisted';
export type FilterOption = 'all' | 'valid' | 'invalid' | 'company' | 'llp';

export type ValidationField =
  | 'length'
  | 'listing'
  | 'industry'
  | 'state'
  | 'year'
  | 'companyType'
  | 'registrationNumber'
  | 'llpinPrefix'
  | 'llpinSeparator'
  | 'llpinNumber'
  | 'format';

/**
 * Character indices are 0-based [startIndex, endIndex) on `normalized`.
 * UI displays them as 1-based positions (e.g., "pos 7–8").
 */
export interface ValidationError {
  readonly field: ValidationField;
  readonly message: string;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly expected: string;
  readonly actual: string;
  readonly suggestion?: string;
}

export interface DecodedValue<T = string> {
  readonly kind: 'decoded';
  readonly code: string;
  readonly label: T;
}

export interface NotEncodedValue {
  readonly kind: 'not_encoded';
  readonly label: 'Not encoded';
}

export interface UnavailableValue {
  readonly kind: 'unavailable';
}

export type ResultField<T = string> =
  | DecodedValue<T>
  | NotEncodedValue
  | UnavailableValue;

export interface BaseCheckResult {
  readonly lineNumber: number;
  readonly raw: string;
  readonly normalized: string;
  readonly status: FormatStatus;
  readonly entityKind: EntityKind;
  readonly errors: readonly ValidationError[];
  readonly warnings: readonly string[];
}

export interface ValidCinResult extends BaseCheckResult {
  readonly status: 'valid';
  readonly entityKind: 'company';
  readonly listingStatus: DecodedValue<ListingLabel>;
  readonly industryCode: DecodedValue<string>;
  readonly state: DecodedValue<string>;
  readonly yearOfIncorporation: DecodedValue<number>;
  readonly companyType: DecodedValue<string>;
  readonly registrationNumber: DecodedValue<string>;
  readonly errors: readonly [];
}

export interface ValidLlpinResult extends BaseCheckResult {
  readonly status: 'valid';
  readonly entityKind: 'llp';
  readonly listingStatus: NotEncodedValue;
  readonly industryCode: NotEncodedValue;
  readonly state: NotEncodedValue;
  readonly yearOfIncorporation: NotEncodedValue;
  readonly companyType: NotEncodedValue;
  readonly registrationNumber: NotEncodedValue;
  readonly errors: readonly [];
}

export interface InvalidResult extends BaseCheckResult {
  readonly status: 'invalid';
  readonly entityKind: EntityKind;
  readonly listingStatus: ResultField<ListingLabel>;
  readonly industryCode: ResultField<string>;
  readonly state: ResultField<string>;
  readonly yearOfIncorporation: ResultField<number>;
  readonly companyType: ResultField<string>;
  readonly registrationNumber: ResultField<string>;
}

export type CheckResult = ValidCinResult | ValidLlpinResult | InvalidResult;

export interface BatchSummary {
  readonly total: number;
  readonly validCompanies: number;
  readonly validLlps: number;
  readonly invalid: number;
  readonly blankLinesSkipped: number;
}

export interface BatchCheckResult {
  readonly items: readonly CheckResult[];
  readonly summary: BatchSummary;
}

export type FileParseResult =
  | {
      readonly ok: true;
      readonly text: string;
      readonly fileName: string;
      readonly lineCount: number;
    }
  | { readonly ok: false; readonly error: string };
