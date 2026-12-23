import type { CheckResult, EntityKind, ResultField } from '../lib/types';
import { ErrorHighlight } from './ErrorHighlight';
import { StatusBadge } from './StatusBadge';

interface ResultRowProps {
  readonly result: CheckResult;
  readonly variant: 'table' | 'card';
}

function formatEntityKind(kind: EntityKind): string {
  if (kind === 'company') return 'Company';
  if (kind === 'llp') return 'LLP';
  return 'Unknown';
}

function renderFieldText<T extends string | number>(
  field: ResultField<T>,
  includeCode = false,
): { readonly text: string; readonly muted: boolean } {
  if (field.kind === 'not_encoded') {
    return { text: 'Not encoded', muted: true };
  }
  if (field.kind === 'unavailable') {
    return { text: '—', muted: true };
  }
  if (includeCode && typeof field.label === 'string' && field.label !== field.code) {
    return { text: `${field.label} (${field.code})`, muted: false };
  }
  return { text: String(field.label), muted: false };
}

function renderCompanyType(result: CheckResult): { readonly text: string; readonly muted: boolean } {
  const field = result.companyType;
  if (field.kind === 'not_encoded') {
    return { text: 'Not encoded', muted: true };
  }
  if (field.kind === 'unavailable') {
    return { text: '—', muted: true };
  }
  return { text: field.label, muted: false };
}

export function ResultRow({ result, variant }: ResultRowProps) {
  const isInvalid = result.status === 'invalid';
  const hasWarning = result.warnings.length > 0;
  const entityLabel = formatEntityKind(result.entityKind);
  const listing = renderFieldText(result.listingStatus);
  const state = renderFieldText(result.state, true);
  const year = renderFieldText(result.yearOfIncorporation);
  const companyType = renderCompanyType(result);

  const showCinDetails =
    result.entityKind === 'company' &&
    result.industryCode.kind === 'decoded' &&
    result.registrationNumber.kind === 'decoded';

  if (variant === 'table') {
    return (
      <tr className={isInvalid ? 'result-row result-row--invalid' : 'result-row'}>
        <td className="col-line">{result.lineNumber}</td>
        <td className="col-id">
          <ErrorHighlight
            normalized={result.normalized}
            errors={result.errors}
            warnings={result.warnings}
          />
          {showCinDetails ? (
            <p className="cin-extra">
              NIC: {result.industryCode.code} &middot; Reg: {result.registrationNumber.code}
            </p>
          ) : null}
        </td>
        <td className="col-status">
          <StatusBadge status={result.status} hasWarning={hasWarning} />
        </td>
        <td className="col-entity">{entityLabel}</td>
        <td className={listing.muted ? 'cell-muted' : undefined}>{listing.text}</td>
        <td className={state.muted ? 'cell-muted' : undefined}>{state.text}</td>
        <td className={year.muted ? 'cell-muted' : undefined}>{year.text}</td>
        <td className={companyType.muted ? 'cell-muted' : undefined}>{companyType.text}</td>
      </tr>
    );
  }

  return (
    <article
      className={isInvalid ? 'result-card result-card--invalid' : 'result-card'}
      aria-label={`Line ${result.lineNumber}: ${result.status}`}
    >
      <div className="result-card-header">
        <span className="result-card-line">Line {result.lineNumber}</span>
        <StatusBadge status={result.status} hasWarning={hasWarning} />
      </div>

      <ErrorHighlight
        normalized={result.normalized}
        errors={result.errors}
        warnings={result.warnings}
      />

      {showCinDetails ? (
        <p className="cin-extra">
          NIC: {result.industryCode.code} &middot; Reg: {result.registrationNumber.code}
        </p>
      ) : null}

      <dl className="result-card-grid">
        <div>
          <dt>Entity</dt>
          <dd>{entityLabel}</dd>
        </div>
        <div>
          <dt>Listed</dt>
          <dd className={listing.muted ? 'cell-muted' : undefined}>{listing.text}</dd>
        </div>
        <div>
          <dt>State</dt>
          <dd className={state.muted ? 'cell-muted' : undefined}>{state.text}</dd>
        </div>
        <div>
          <dt>Year</dt>
          <dd className={year.muted ? 'cell-muted' : undefined}>{year.text}</dd>
        </div>
        <div className="result-card-wide">
          <dt>Company type</dt>
          <dd className={companyType.muted ? 'cell-muted' : undefined}>{companyType.text}</dd>
        </div>
      </dl>
    </article>
  );
}
