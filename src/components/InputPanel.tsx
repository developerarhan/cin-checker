import { useRef, type ChangeEvent, type KeyboardEvent } from 'react';

export interface UploadStatus {
  readonly kind: 'idle' | 'success' | 'error';
  readonly message: string;
}

interface InputPanelProps {
  readonly value: string;
  readonly emptyError: boolean;
  readonly uploadStatus: UploadStatus;
  readonly onChange: (nextValue: string) => void;
  readonly onSubmit: () => void;
  readonly onFileSelected: (file: File) => void;
  readonly onLoadSample: () => void;
  readonly onClear: () => void;
}

export function InputPanel({
  value,
  emptyError,
  uploadStatus,
  onChange,
  onSubmit,
  onFileSelected,
  onLoadSample,
  onClear,
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file !== undefined) {
      onFileSelected(file);
    }
    event.target.value = '';
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onSubmit();
    }
  }

  const lineCount =
    value.length === 0
      ? 0
      : value.split(/\r\n|\r|\n/).filter((line) => line.trim().length > 0).length;

  const describedByIds: string[] = ['input-hint'];
  if (emptyError) describedByIds.push('input-empty-error');
  if (value.length > 0) describedByIds.push('input-line-count');
  if (uploadStatus.kind !== 'idle') describedByIds.push('upload-status-msg');

  return (
    <section className="input-card" aria-label="Enter CINs and LLPINs">
      <div className="input-field">
        <label htmlFor="identifier-input" className="field-label">
          Paste numbers, one per line
        </label>
        <p id="input-hint" className="field-hint">
          For example: <span className="inline-code">L17110MH1973PLC019786</span> (company) or{' '}
          <span className="inline-code">AAA-1234</span> (LLP)
        </p>
        <textarea
          id="identifier-input"
          className="id-textarea"
          rows={7}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste your CINs or LLPINs here"
          spellCheck={false}
          autoCapitalize="characters"
          autoCorrect="off"
          aria-invalid={emptyError ? true : undefined}
          aria-describedby={describedByIds.join(' ')}
        />
        {emptyError ? (
          <p id="input-empty-error" className="input-error" role="alert">
            <svg
              className="input-error-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>Enter at least one CIN or LLPIN</span>
          </p>
        ) : null}
        {value.length > 0 ? (
          <p id="input-line-count" className="input-line-count" aria-live="polite">
            {lineCount.toLocaleString()} {lineCount === 1 ? 'line' : 'lines'}
          </p>
        ) : null}
      </div>

      <div className="input-primary-actions">
        <button type="button" className="btn btn--primary check-btn" onClick={onSubmit}>
          Check numbers
        </button>

        <div className="input-secondary-row">
          <div className="input-secondary-left">
            <input
              ref={fileInputRef}
              id="file-upload-input"
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              onChange={handleFileInputChange}
              className="visually-hidden"
            />
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              Upload .txt or .csv
            </button>

            <button type="button" className="link-button" onClick={onLoadSample}>
              Try sample data
            </button>
          </div>

          {value.length > 0 ? (
            <button type="button" className="btn btn--ghost" onClick={onClear}>
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {uploadStatus.kind === 'error' ? (
        <p id="upload-status-msg" className="upload-status upload-status--error" role="alert">
          {uploadStatus.message}
        </p>
      ) : null}
      {uploadStatus.kind === 'success' ? (
        <p
          id="upload-status-msg"
          className="upload-status upload-status--success"
          aria-live="polite"
        >
          {uploadStatus.message}
        </p>
      ) : null}
    </section>
  );
}
