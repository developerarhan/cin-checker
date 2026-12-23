import { checkLine } from './checkLine';
import { normalizeInput } from './normalize';
import type { BatchCheckResult, CheckResult } from './types';

/**
 * Checks a multi-line input string and returns all non-blank line results
 * alongside aggregate summary counts.
 */
export function checkBatch(
  input: string,
  currentYear: number = new Date().getFullYear(),
): BatchCheckResult {
  const { lines, blankLinesSkipped } = normalizeInput(input);

  const items: CheckResult[] = [];
  let validCompanies = 0;
  let validLlps = 0;
  let invalid = 0;

  for (const line of lines) {
    const result = checkLine(line, currentYear);
    items.push(result);

    if (result.status === 'valid') {
      if (result.entityKind === 'company') {
        validCompanies += 1;
      } else {
        validLlps += 1;
      }
    } else {
      invalid += 1;
    }
  }

  return {
    items,
    summary: {
      total: items.length,
      validCompanies,
      validLlps,
      invalid,
      blankLinesSkipped,
    },
  };
}
