import type { BatchSummary, FilterOption } from '../lib/types';

interface SummaryBarProps {
  readonly summary: BatchSummary;
  readonly filter: FilterOption;
  readonly onFilterChange: (nextFilter: FilterOption) => void;
}

const FILTER_OPTIONS: readonly { readonly value: FilterOption; readonly label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'valid', label: 'Valid' },
  { value: 'invalid', label: 'Invalid' },
  { value: 'company', label: 'Company' },
  { value: 'llp', label: 'LLP' },
];

export function SummaryBar({ summary, filter, onFilterChange }: SummaryBarProps) {
  return (
    <section className="summary-bar" aria-label="Results summary and filters">
      <div className="summary-counts" aria-live="polite">
        <div className="count-chip">
          <span className="count-value">{summary.total.toLocaleString()}</span>
          <span className="count-label">Total</span>
        </div>
        <div className="count-chip count-chip--valid">
          <span className="count-value">{summary.validCompanies.toLocaleString()}</span>
          <span className="count-label">Valid Companies</span>
        </div>
        <div className="count-chip count-chip--valid">
          <span className="count-value">{summary.validLlps.toLocaleString()}</span>
          <span className="count-label">Valid LLPs</span>
        </div>
        <div className="count-chip count-chip--invalid">
          <span className="count-value">{summary.invalid.toLocaleString()}</span>
          <span className="count-label">Invalid</span>
        </div>
      </div>

      <div className="filter-row">
        <span className="filter-label">Filter:</span>
        <div className="filter-chips" role="group" aria-label="Filter results">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={
                filter === option.value ? 'filter-chip filter-chip--active' : 'filter-chip'
              }
              aria-pressed={filter === option.value}
              onClick={() => onFilterChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {summary.blankLinesSkipped > 0 ? (
        <p className="blank-note">
          Skipped {summary.blankLinesSkipped.toLocaleString()} blank{' '}
          {summary.blankLinesSkipped === 1 ? 'line' : 'lines'}.
        </p>
      ) : null}
    </section>
  );
}
