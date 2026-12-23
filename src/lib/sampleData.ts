/**
 * Sample data for first-time users.
 * Includes:
 * - L17110MH1973PLC019786 (real CIN requested for sample data)
 * - Made-up valid CIN and LLPIN examples (including FLC and all-zero warnings)
 * - Exactly two invalid lines (invalid state code and LLPIN missing hyphen)
 */
export const SAMPLE_INPUT = [
  'L17110MH1973PLC019786',
  'U74999KA2020PTC123456',
  'U62011TS2022OPC000001',
  'U74999OD2019FLC000000',
  'AAA-1234',
  'aab-0000',
  'U74999XX2020PTC123456',
  'AAA1234',
].join('\n');

export const SAMPLE_LABEL =
  'Sample data loaded: includes L17110MH1973PLC019786, made-up examples, and 2 invalid lines.';
