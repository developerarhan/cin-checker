import { useState, type ReactNode } from 'react';
import type { ValidationError } from '../lib/types';

const PREVIEW_CHAR_LIMIT = 80;

interface ErrorHighlightProps {
  readonly normalized: string;
  readonly errors: readonly ValidationError[];
  readonly warnings: readonly string[];
}

interface Range {
  readonly start: number;
  readonly end: number;
}

function mergeErrorRanges(errors: readonly ValidationError[], maxLen: number): Range[] {
  const ranges: Range[] = [];
  for (const err of errors) {
    if (err.actual === '(missing)') continue;
    const start = Math.max(0, Math.min(err.startIndex, maxLen));
    const end = Math.max(start, Math.min(err.endIndex, maxLen));
    if (end > start) {
      ranges.push({ start, end });
    }
  }

  ranges.sort((a, b) => a.start - b.start);

  const merged: Range[] = [];
  for (const range of ranges) {
    const prev = merged[merged.length - 1];
    if (prev !== undefined && range.start <= prev.end) {
      merged[merged.length - 1] = {
        start: prev.start,
        end: Math.max(prev.end, range.end),
      };
    } else {
      merged.push(range);
    }
  }
  return merged;
}

function renderHighlightedText(text: string, ranges: readonly Range[]): ReactNode[] {
  if (ranges.length === 0) {
    return [text];
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const range of ranges) {
    if (range.start > text.length) break;
    if (range.start > cursor) {
      nodes.push(text.slice(cursor, range.start));
    }
    const safeEnd = Math.min(range.end, text.length);
    if (safeEnd > range.start) {
      nodes.push(
        <mark key={`${range.start}-${safeEnd}`} className="error-mark">
          {text.slice(range.start, safeEnd)}
        </mark>,
      );
    }
    cursor = safeEnd;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

export function ErrorHighlight({ normalized, errors, warnings }: ErrorHighlightProps) {
  const [expanded, setExpanded] = useState(false);

  const isLong = normalized.length > PREVIEW_CHAR_LIMIT;
  const displayText = isLong && !expanded ? normalized.slice(0, PREVIEW_CHAR_LIMIT) : normalized;
  const hiddenCount = normalized.length - PREVIEW_CHAR_LIMIT;
  const mergedRanges = errors.length > 0 ? mergeErrorRanges(errors, displayText.length) : [];
  const hasMissingHyphen = errors.some((e) => e.actual === '(missing)' && e.field === 'llpinSeparator');

  return (
    <div className="id-cell">
      <div className="id-value-line">
        <code className="id-code">
          {hasMissingHyphen && displayText.length >= 4 ? (
            <>
              {displayText.slice(0, 3)}
              <mark className="error-mark error-mark--missing" aria-label="missing hyphen">
                &#9141;
              </mark>
              {displayText.slice(3)}
            </>
          ) : (
            renderHighlightedText(displayText, mergedRanges)
          )}
          {isLong && !expanded ? <span className="truncate-ellipsis">&hellip; (+{hiddenCount.toLocaleString()} chars)</span> : null}
        </code>
        {isLong ? (
          <button
            type="button"
            className="text-button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
          >
            {expanded ? 'Show less' : 'Show full line'}
          </button>
        ) : null}
      </div>

      {errors.length > 0 ? (
        <ul className="issue-list issue-list--error">
          {errors.map((err, idx) => (
            <li key={`${err.field}-${err.startIndex}-${idx}`}>
              <span>{err.message}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {warnings.length > 0 ? (
        <ul className="issue-list issue-list--warning">
          {warnings.map((warning, idx) => (
            <li key={`warn-${idx}`}>
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
