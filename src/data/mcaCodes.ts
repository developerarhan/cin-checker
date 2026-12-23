/**
 * Single data file for MCA Corporate Identification Number (CIN) state/UT codes
 * (positions 7–8) and company type/class codes (positions 13–15).
 *
 * Sources referenced (no single downloadable official MCA PDF specification was
 * available during research):
 * - Companies Act, 2013, Section 12(3)(c) (mandatory display of CIN)
 * - Wikipedia: "Corporate Identification Number" (India)
 *   https://en.wikipedia.org/wiki/Corporate_Identification_Number
 * - Compliance & filing guides referencing MCA data:
 *   https://www.falconebiz.com/
 *   https://www.cspratik.com/
 *   https://quicko.com/
 *   https://www.ddvat.gov.in/
 * - Real filing examples cross-checked on corporate registries (e.g., L17110MH1973PLC019786).
 *
 * Notes on code decisions:
 * - Paired state codes (OR/OD, TG/TS, UR/UT, CT/CG) are both accepted without
 *   labelling either form as "legacy", because no official MCA circular URL
 *   was linked to verify transition cutoffs.
 * - Unsourced state code alternates (BH, ME, MI, PN, LA) are intentionally excluded.
 * - FLC has conflicting definitions across secondary sources ("Foreign Subsidiary Public"
 *   vs "Financial Lease Company Public"), so it is accepted with the label
 *   "FLC (meaning not confirmed)".
 * - ULL and ULC are both accepted as "Public Company with Unlimited Liability",
 *   marked `unverified: true` pending confirmation against official MCA master data.
 * - Unverified company type aliases (NPO, NPN) are intentionally excluded.
 */

export interface StateCodeEntry {
  readonly code: string;
  readonly name: string;
}

export interface CompanyTypeEntry {
  readonly code: string;
  readonly label: string;
  readonly unverified?: true;
}

export const STATE_CODES: Readonly<Record<string, StateCodeEntry>> = {
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands' },
  AP: { code: 'AP', name: 'Andhra Pradesh' },
  AR: { code: 'AR', name: 'Arunachal Pradesh' },
  AS: { code: 'AS', name: 'Assam' },
  BR: { code: 'BR', name: 'Bihar' },
  CH: { code: 'CH', name: 'Chandigarh' },
  CT: { code: 'CT', name: 'Chhattisgarh' },
  CG: { code: 'CG', name: 'Chhattisgarh' },
  DN: { code: 'DN', name: 'Dadra and Nagar Haveli' },
  DD: { code: 'DD', name: 'Daman and Diu' },
  DL: { code: 'DL', name: 'Delhi' },
  GA: { code: 'GA', name: 'Goa' },
  GJ: { code: 'GJ', name: 'Gujarat' },
  HR: { code: 'HR', name: 'Haryana' },
  HP: { code: 'HP', name: 'Himachal Pradesh' },
  JK: { code: 'JK', name: 'Jammu and Kashmir' },
  JH: { code: 'JH', name: 'Jharkhand' },
  KA: { code: 'KA', name: 'Karnataka' },
  KL: { code: 'KL', name: 'Kerala' },
  LD: { code: 'LD', name: 'Lakshadweep' },
  MP: { code: 'MP', name: 'Madhya Pradesh' },
  MH: { code: 'MH', name: 'Maharashtra' },
  MN: { code: 'MN', name: 'Manipur' },
  ML: { code: 'ML', name: 'Meghalaya' },
  MZ: { code: 'MZ', name: 'Mizoram' },
  NL: { code: 'NL', name: 'Nagaland' },
  OD: { code: 'OD', name: 'Odisha' },
  OR: { code: 'OR', name: 'Odisha' },
  PY: { code: 'PY', name: 'Puducherry' },
  PB: { code: 'PB', name: 'Punjab' },
  RJ: { code: 'RJ', name: 'Rajasthan' },
  SK: { code: 'SK', name: 'Sikkim' },
  TN: { code: 'TN', name: 'Tamil Nadu' },
  TS: { code: 'TS', name: 'Telangana' },
  TG: { code: 'TG', name: 'Telangana' },
  TR: { code: 'TR', name: 'Tripura' },
  UP: { code: 'UP', name: 'Uttar Pradesh' },
  UT: { code: 'UT', name: 'Uttarakhand' },
  UR: { code: 'UR', name: 'Uttarakhand' },
  WB: { code: 'WB', name: 'West Bengal' },
};

export const COMPANY_TYPE_CODES: Readonly<Record<string, CompanyTypeEntry>> = {
  PTC: { code: 'PTC', label: 'Private Limited Company' },
  PLC: { code: 'PLC', label: 'Public Limited Company' },
  OPC: { code: 'OPC', label: 'One Person Company' },
  NPL: { code: 'NPL', label: 'Not-for-Profit / Section 8 Company' },
  FTC: { code: 'FTC', label: 'Private Company – Subsidiary of a Foreign Company' },
  // Meaning conflicts across secondary sources; accepted without guessing.
  FLC: { code: 'FLC', label: 'FLC (meaning not confirmed)', unverified: true },
  GOI: { code: 'GOI', label: 'Government of India Company' },
  SGC: { code: 'SGC', label: 'State Government Company' },
  GAP: { code: 'GAP', label: 'General Association Public' },
  GAT: { code: 'GAT', label: 'General Association Private' },
  ULT: { code: 'ULT', label: 'Private Company with Unlimited Liability' },
  // UNVERIFIED: Both ULL and ULC appear in secondary references for public unlimited
  // companies; official MCA master data verification is still pending.
  ULL: { code: 'ULL', label: 'Public Company with Unlimited Liability', unverified: true },
  // UNVERIFIED: Both ULL and ULC appear in secondary references for public unlimited
  // companies; official MCA master data verification is still pending.
  ULC: { code: 'ULC', label: 'Public Company with Unlimited Liability', unverified: true },
};

export function getStateCodeEntry(code: string): StateCodeEntry | undefined {
  return Object.prototype.hasOwnProperty.call(STATE_CODES, code)
    ? STATE_CODES[code]
    : undefined;
}

export function getCompanyTypeEntry(code: string): CompanyTypeEntry | undefined {
  return Object.prototype.hasOwnProperty.call(COMPANY_TYPE_CODES, code)
    ? COMPANY_TYPE_CODES[code]
    : undefined;
}
