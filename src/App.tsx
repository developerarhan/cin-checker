import { useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { InputPanel, type UploadStatus } from './components/InputPanel';
import { ResultsList } from './components/ResultsList';
import { SummaryBar } from './components/SummaryBar';
import { checkBatch } from './lib/checkBatch';
import { parseUploadedFile } from './lib/parseUploadedFile';
import { SAMPLE_INPUT, SAMPLE_LABEL } from './lib/sampleData';
import type { CheckResult, FilterOption } from './lib/types';

const PAGE_SIZE = 100;
const IDLE_UPLOAD: UploadStatus = { kind: 'idle', message: '' };

function matchesFilter(result: CheckResult, filter: FilterOption): boolean {
  if (filter === 'all') return true;
  if (filter === 'valid') return result.status === 'valid';
  if (filter === 'invalid') return result.status === 'invalid';
  return result.entityKind === filter;
}

export function App() {
  const [rawInput, setRawInput] = useState('');
  const [checkedInput, setCheckedInput] = useState<string | null>(null);
  const [checkRunCount, setCheckRunCount] = useState(0);
  const [emptyError, setEmptyError] = useState(false);
  const [filter, setFilter] = useState<FilterOption>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isSampleActive, setIsSampleActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>(IDLE_UPLOAD);

  const resultsRef = useRef<HTMLDivElement | null>(null);

  const batchResult = useMemo(
    () => (checkedInput !== null ? checkBatch(checkedInput) : null),
    [checkedInput],
  );

  const filteredItems = useMemo(() => {
    if (batchResult === null) return [];
    return batchResult.items.filter((item) => matchesFilter(item, filter));
  }, [batchResult, filter]);

  useEffect(() => {
    if (checkRunCount === 0 || resultsRef.current === null) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resultsRef.current.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [checkRunCount]);

  function handleInputChange(nextValue: string) {
    setRawInput(nextValue);
    setCheckedInput(null);
    setEmptyError(false);
    setIsSampleActive(false);
    setVisibleCount(PAGE_SIZE);
    if (uploadStatus.kind !== 'idle') {
      setUploadStatus(IDLE_UPLOAD);
    }
  }

  function handleSubmit() {
    if (rawInput.trim().length === 0) {
      setEmptyError(true);
      setCheckedInput(null);
      return;
    }

    setEmptyError(false);
    setCheckedInput(rawInput);
    setFilter('all');
    setVisibleCount(PAGE_SIZE);
    setCheckRunCount((prev) => prev + 1);
  }

  function handleLoadSample() {
    setRawInput(SAMPLE_INPUT);
    setEmptyError(false);
    setIsSampleActive(true);
    setCheckedInput(SAMPLE_INPUT);
    setFilter('all');
    setVisibleCount(PAGE_SIZE);
    setUploadStatus(IDLE_UPLOAD);
    setCheckRunCount((prev) => prev + 1);
  }

  function handleClear() {
    setRawInput('');
    setCheckedInput(null);
    setEmptyError(false);
    setIsSampleActive(false);
    setFilter('all');
    setVisibleCount(PAGE_SIZE);
    setUploadStatus(IDLE_UPLOAD);
  }

  async function handleFileSelected(file: File) {
    const parsed = await parseUploadedFile(file);
    if (!parsed.ok) {
      setUploadStatus({ kind: 'error', message: parsed.error });
      return;
    }

    setRawInput(parsed.text);
    setCheckedInput(null);
    setEmptyError(false);
    setIsSampleActive(false);
    setFilter('all');
    setVisibleCount(PAGE_SIZE);
    setUploadStatus({
      kind: 'success',
      message: `Loaded ${parsed.lineCount.toLocaleString()} ${parsed.lineCount === 1 ? 'line' : 'lines'} from ${parsed.fileName}. Click Check numbers to see results.`,
    });
  }

  function handleFilterChange(nextFilter: FilterOption) {
    setFilter(nextFilter);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div className="app-shell">
      <Header />

      <main className="main-content">
        <div className="container">
          <div className="entry-stack">
            <InputPanel
              value={rawInput}
              emptyError={emptyError}
              uploadStatus={uploadStatus}
              onChange={handleInputChange}
              onSubmit={handleSubmit}
              onFileSelected={(file) => {
                void handleFileSelected(file);
              }}
              onLoadSample={handleLoadSample}
              onClear={handleClear}
            />
            <p className="format-line">
              Checks format only, not whether the company or LLP exists.
            </p>
          </div>

          {batchResult !== null ? (
            <div ref={resultsRef} className="results-anchor">
              {isSampleActive ? (
                <p className="sample-note" role="status">
                  <strong>Sample data:</strong>{' '}
                  {SAMPLE_LABEL.replace('Sample data loaded: ', '')}
                </p>
              ) : null}

              <SummaryBar
                summary={batchResult.summary}
                filter={filter}
                onFilterChange={handleFilterChange}
              />

              <ResultsList
                filteredItems={filteredItems}
                visibleCount={visibleCount}
                filter={filter}
                onResetFilter={() => handleFilterChange('all')}
                onShowMore={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                onShowAll={() => setVisibleCount(filteredItems.length)}
              />
            </div>
          ) : null}
        </div>
      </main>

    </div>
  );
}
