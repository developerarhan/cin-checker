import type { CheckResult, FilterOption } from '../lib/types';
import { ResultRow } from './ResultRow';

interface ResultsListProps {
  readonly filteredItems: readonly CheckResult[];
  readonly visibleCount: number;
  readonly filter: FilterOption;
  readonly onResetFilter: () => void;
  readonly onShowMore: () => void;
  readonly onShowAll: () => void;
}

const FILTER_LABELS: Readonly<Record<FilterOption, string>> = {
  all: 'All',
  valid: 'Valid',
  invalid: 'Invalid',
  company: 'Company',
  llp: 'LLP',
};

export function ResultsList({
  filteredItems,
  visibleCount,
  filter,
  onResetFilter,
  onShowMore,
  onShowAll,
}: ResultsListProps) {
  if (filteredItems.length === 0) {
    return (
      <section className="filtered-empty" aria-live="polite">
        <p>No lines match the &ldquo;{FILTER_LABELS[filter]}&rdquo; filter.</p>
        <button type="button" className="btn btn--secondary" onClick={onResetFilter}>
          Show all lines
        </button>
      </section>
    );
  }

  const visibleItems = filteredItems.slice(0, visibleCount);
  const remaining = filteredItems.length - visibleItems.length;

  return (
    <section aria-label="Check results">
      <div className="results-table-wrap">
        <table className="results-table">
          <thead>
            <tr>
              <th scope="col" className="col-line">
                Line
              </th>
              <th scope="col" className="col-id">
                Number &amp; Details
              </th>
              <th scope="col" className="col-status">
                Status
              </th>
              <th scope="col" className="col-entity">
                Entity
              </th>
              <th scope="col">Listed</th>
              <th scope="col">State</th>
              <th scope="col">Year</th>
              <th scope="col">Company Type</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((item) => (
              <ResultRow
                key={`${item.lineNumber}-${item.normalized}`}
                result={item}
                variant="table"
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="results-cards">
        {visibleItems.map((item) => (
          <ResultRow
            key={`${item.lineNumber}-${item.normalized}`}
            result={item}
            variant="card"
          />
        ))}
      </div>

      {remaining > 0 ? (
        <div className="pagination-bar">
          <p className="pagination-info">
            Showing {visibleItems.length.toLocaleString()} of{' '}
            {filteredItems.length.toLocaleString()} matching lines.
          </p>
          <div className="pagination-actions">
            <button type="button" className="btn btn--secondary" onClick={onShowMore}>
              Show {Math.min(100, remaining)} more
            </button>
            <button type="button" className="btn btn--ghost" onClick={onShowAll}>
              Show all ({remaining.toLocaleString()} remaining)
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
