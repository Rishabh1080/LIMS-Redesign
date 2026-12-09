import { Fragment, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal/Modal';
import SecondaryButton from '../../components/SecondaryButton';
import StatusPill from '../../components/StatusPill';
import { getStatusPresentation } from '../../status/statusRegistry';
import { APPROVAL_TYPES } from '../../components/ActivityTrail/approvalRequest';
import './activity-trail-design.scss';

// Design Handoff copy of the Activity modal, with the design-system review
// fixes applied. The version on the details pages is untouched.

const RESPONSE_PILL = {
  Approved: { color: 'green', styleType: 'neutral' },
  Rejected: { color: 'red', styleType: 'neutral' },
  Pending: { color: 'gray', styleType: 'neutral' },
};

function groupByDate(items) {
  const groups = [];
  items.forEach((item, index) => {
    const last = groups[groups.length - 1];
    if (last && last.date === item.date) last.entries.push({ item, index });
    else groups.push({ date: item.date, entries: [{ item, index }] });
  });
  return groups;
}

function StatePill({ entityType, state }) {
  const presentation = getStatusPresentation(entityType, state);
  return <StatusPill color={presentation.color} styleType={presentation.styleType}>{state}</StatusPill>;
}

function Fields({ rows }) {
  return (
    <dl className="row gx-0 gy-3 mb-0 smplfy-trail2-fields">
      {rows.map((row) => (
        <Fragment key={row.label}>
          <dt className="col-2 fw-normal">{row.label}</dt>
          <dd className="col-10 mb-0">{row.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}


// A comment shows at most four lines, then an ellipsis. When it is cut off, the
// full text appears in a tooltip once the pointer has rested on it for 600ms
// (any movement restarts the wait), or straight away on keyboard focus. The
// tooltip stays open while the pointer is on it, so a long one can be scrolled.
const TOOLTIP_DELAY_MS = 600;
const TOOLTIP_LEAVE_MS = 200;
function CommentCell({ text }) {
  const tooltipId = useId();
  const clampRef = useRef(null);
  const showTimer = useRef(0);
  const hideTimer = useRef(0);
  const [tip, setTip] = useState(null);

  useEffect(() => () => {
    window.clearTimeout(showTimer.current);
    window.clearTimeout(hideTimer.current);
  }, []);

  const open = () => {
    const node = clampRef.current;
    if (!node || node.scrollHeight <= node.clientHeight + 1) return;
    const rect = node.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom > window.innerHeight * 0.4 + 16;
    setTip({
      below,
      top: rect.bottom,
      bottom: window.innerHeight - rect.top,
      // The comments column sits at the right, so the tooltip grows leftwards.
      right: window.innerWidth - rect.right,
    });
  };
  const wait = () => {
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(showTimer.current);
    showTimer.current = window.setTimeout(open, TOOLTIP_DELAY_MS);
  };
  const leave = () => {
    window.clearTimeout(showTimer.current);
    hideTimer.current = window.setTimeout(() => setTip(null), TOOLTIP_LEAVE_MS);
  };
  const keep = () => window.clearTimeout(hideTimer.current);

  return (
    <td className="smplfy-trail2-comment">
      <div
        ref={clampRef}
        className="smplfy-trail2-clamp"
        tabIndex={0}
        aria-describedby={tip ? tooltipId : undefined}
        onMouseEnter={wait}
        onMouseMove={tip ? undefined : wait}
        onMouseLeave={leave}
        onFocus={open}
        onBlur={leave}
      >
        {text}
      </div>
      {tip ? createPortal(
        <div
          id={tooltipId}
          role="tooltip"
          className="smplfy-trail2-tooltip"
          style={tip.below ? { top: tip.top + 4, right: tip.right } : { bottom: tip.bottom + 4, right: tip.right }}
          onMouseEnter={keep}
          onMouseLeave={leave}
        >
          {text}
        </div>,
        document.body,
      ) : null}
    </td>
  );
}

function ResponseTable({ recipients }) {
  const responded = recipients.filter((recipient) => recipient.status && recipient.status !== 'Pending').length;
  const cell = (value) => <td className="text-truncate" title={String(value ?? '')}>{value}</td>;
  return (
    <section className="border-top mt-4 pt-4" aria-label="Responses">
      <div className="d-flex align-items-baseline flex-wrap gap-2 mb-3">
        <h4 className="fs-6 fw-semibold mb-0">Sent to</h4>
        <span>({responded}/{recipients.length} responded)</span>
      </div>
      <div className="smplfy-trail2-table">
        <DataTable className="table-bordered" hover={false}>
          <colgroup>
            <col style={{ width: '6%' }} />
            <col style={{ width: '20%' }} />
            <col style={{ width: '14%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '20%' }} />
            <col style={{ width: '30%' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Sr.</th>
              <th scope="col">Approver</th>
              <th scope="col">Response</th>
              <th scope="col">Days taken</th>
              <th scope="col">Decision on</th>
              <th scope="col">Comments</th>
            </tr>
          </thead>
          <tbody>
            {recipients.map((recipient, position) => {
              const status = recipient.status ?? 'Pending';
              const pill = RESPONSE_PILL[status] ?? RESPONSE_PILL.Pending;
              return (
                <tr key={recipient.name}>
                  {cell(position + 1)}
                  {cell(recipient.name)}
                  <td><StatusPill color={pill.color} styleType={pill.styleType}>{status}</StatusPill></td>
                  {cell(recipient.daysTaken ?? '-')}
                  {cell(recipient.decisionOn ?? '-')}
                  <CommentCell text={String(recipient.comment ?? '-')} />
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      </div>
    </section>
  );
}

// The request a revoke withdrew, as plain text. The link opens the event that
// raised the request.
function OriginalRequest({ request, onOpen }) {
  const rows = [
    ...(request.fromState && request.toState ? [{ label: 'Requested change', value: `${request.fromState} → ${request.toState}` }] : []),
    { label: 'Requested by', value: request.requestedBy },
    { label: 'Requested on', value: request.requestedOn },
    { label: 'Approval type', value: APPROVAL_TYPES[request.approvalType] ?? APPROVAL_TYPES.any },
    ...(request.recipients?.length ? [{ label: 'Sent to', value: request.recipients.map((recipient) => recipient.name).join(', ') }] : []),
    ...(request.comment ? [{ label: 'Comment', value: request.comment }] : []),
  ].filter((row) => row.value);
  return (
    <section className="border-top mt-4 pt-4" aria-label="Original request">
      <h4 className="fs-6 fw-semibold mb-3">
        Original request
        {onOpen ? (
          <>
            {' ('}
            <button type="button" className="btn btn-link p-0 border-0 align-baseline fw-normal text-reset smplfy-trail2-view" onClick={onOpen}>View</button>
            )
          </>
        ) : null}
      </h4>
      <Fields rows={rows} />
    </section>
  );
}

function Detail({ item, position, total, onPrevious, onNext, onOpenOriginal }) {
  const { request, revoke } = item;
  const rows = request
    ? [
        { label: 'Requested by', value: request.requestedBy ?? item.person },
        { label: 'Requested on', value: request.requestedOn ?? `${item.date}, ${item.time}` },
        { label: 'Approval type', value: APPROVAL_TYPES[request.approvalType] ?? APPROVAL_TYPES.any },
        ...((request.comment ?? item.comment) ? [{ label: 'Comment', value: request.comment ?? item.comment }] : []),
      ]
    : [
        ...(item.person ? [{ label: revoke ? 'Revoked by' : 'Performed by', value: item.person }] : []),
        { label: revoke ? 'Revoked on' : 'Date and time', value: `${item.date}, ${item.time}` },
        // A revoke always shows its comment, with a dash when none was written.
        ...(revoke
          ? [{ label: 'Comment', value: item.comment || revoke.reason || '-' }]
          : (item.comment ? [{ label: 'Comment', value: item.comment }] : [])),
      ];
  return (
    <section className="d-flex flex-column min-w-0 smplfy-trail2-detail" aria-live="polite">
      {/* The scroller has no padding of its own, so the sticky table header sits flush with its top edge. */}
      <div className="flex-grow-1 overflow-auto">
        <div className="p-4">
        <header className="d-flex align-items-center flex-wrap gap-3">
          <h3 className="h5 fw-semibold mb-0">{item.label}</h3>
          {request?.fromState && request?.toState ? (
            <div className="smplfy-state-transition" aria-label={`From ${request.fromState} to ${request.toState}`}>
              <StatePill entityType={request.entityType} state={request.fromState} />
              <span aria-hidden="true">→</span>
              <StatePill entityType={request.entityType} state={request.toState} />
            </div>
          ) : null}
        </header>
        <div className="mt-3">
          <Fields rows={rows} />
        </div>
        {revoke?.original ? <OriginalRequest request={revoke.original} onOpen={onOpenOriginal} /> : null}
        {request?.recipients?.length ? <ResponseTable recipients={request.recipients} /> : null}
        </div>
      </div>
      <footer className="d-flex align-items-center justify-content-between px-4 py-3 border-top">
        <span className="smplfy-trail2-muted">{total - position + 1} of {total}</span>
        <div className="d-flex gap-2">
          <SecondaryButton leftIcon="chevron-up" size="default" onClick={onPrevious} disabled={position === 1}>Newer</SecondaryButton>
          <SecondaryButton rightIcon="chevron-down" size="default" onClick={onNext} disabled={position === total}>Older</SecondaryButton>
        </div>
      </footer>
    </section>
  );
}

export default function ActivityTrailDesignModal({ items, initialIndex = 0, entityLabel, onClose }) {
  const [index, setIndex] = useState(Math.min(initialIndex, items.length - 1));
  const groups = useMemo(() => groupByDate(items), [items]);
  const activeRef = useRef(null);
  const select = (next) => setIndex(Math.max(0, Math.min(items.length - 1, next)));

  useEffect(() => {
    activeRef.current?.focus({ preventScroll: true });
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      setIndex((current) => Math.max(0, Math.min(items.length - 1, current + (event.key === 'ArrowDown' ? 1 : -1))));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [items.length]);

  const item = items[index];
  const originalId = item.revoke?.original?.id;
  const originalIndex = originalId ? items.findIndex((entry) => entry.request?.id === originalId) : -1;
  return (
    <Modal
      open
      title="Activity Trail"
      titleId="activity-trail-title"
      titleIcon="history"
      subtitle={entityLabel ? `${entityLabel} · ${items.length} events` : `${items.length} events`}
      bodyClassName="p-0"
      cardClassName="smplfy-trail2-dialog"
      onClose={onClose}
    >
      <div className="smplfy-trail2 border-top">
        <nav className="smplfy-trail2-list border-end" aria-label="Activity events">
          {groups.map((group) => (
            <div key={group.date} className="smplfy-trail2-day">
              <h4>{group.date}</h4>
              <ol className="list-unstyled mb-0">
                {group.entries.map(({ item: entry, index: entryIndex }) => {
                  const active = entryIndex === index;
                  return (
                    <li key={entry.key ?? `${entry.label}-${entryIndex}`} className={`is-${entry.tone}${active ? ' is-active' : ''}`}>
                      <button
                        type="button"
                        ref={active ? activeRef : null}
                        aria-current={active ? 'true' : undefined}
                        onClick={() => select(entryIndex)}
                      >
                        <span className="smplfy-trail2-dot" />
                        <span className="d-flex flex-column min-w-0">
                          <span className="smplfy-trail2-label text-truncate">{entry.label}</span>
                          <span className="smplfy-trail2-meta text-truncate">{entry.time}{entry.person ? ` · ${entry.person}` : ''}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </nav>
        <Detail
          key={index}
          item={item}
          position={index + 1}
          total={items.length}
          onPrevious={() => select(index - 1)}
          onNext={() => select(index + 1)}
          onOpenOriginal={originalIndex >= 0 ? () => select(originalIndex) : undefined}
        />
      </div>
    </Modal>
  );
}
