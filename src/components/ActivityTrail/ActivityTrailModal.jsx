import { useEffect, useMemo, useRef, useState } from 'react';
import DataTable from '../DataTable';
import Modal from '../Modal/Modal';
import SecondaryButton from '../SecondaryButton';
import StatusPill from '../StatusPill';
import { getStatusPresentation } from '../../status/statusRegistry';
import { APPROVAL_TYPES } from './approvalRequest';
import './activity-trail.scss';

// Events grouped by day, newest first (the order the trail already has).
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
// A cell shows one line. When the text is cut off, hovering it shows all of it.
function Cell({ children, className = '' }) {
  const text = children == null ? '' : String(children);
  return <td className={`text-truncate ${className}`.trim()} title={text.length > 18 ? text : undefined}>{text}</td>;
}
// Approved reads green, rejected red, anything still open (pending, revoked) gray.
function responseTextClass(status) {
  if (status === 'Approved') return 'text-success';
  if (status === 'Rejected') return 'text-danger';
  return 'text-secondary';
}
function ResponseTable({ recipients }) {
  const responded = recipients.filter((recipient) => recipient.status && recipient.status !== 'Pending' && recipient.status !== 'Revoked').length;
  return (
    <section className="smplfy-trail-responses" aria-label="Responses">
      <div className="smplfy-trail-responses-head">
        <h4>Sent to</h4>
        <span>{responded}/{recipients.length} responded</span>
      </div>
      <div className="smplfy-trail-table">
        <DataTable className="table-bordered">
          <colgroup>
            <col style={{ width: 64 }} />
            <col style={{ width: '20%' }} />
            <col style={{ width: 128 }} />
            <col style={{ width: 120 }} />
            <col style={{ width: 200 }} />
            <col />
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
            {recipients.map((recipient, position) => (
              <tr key={recipient.name}>
                <Cell>{position + 1}</Cell>
                <Cell>{recipient.name}</Cell>
                <Cell className={responseTextClass(recipient.status)}>{recipient.status ?? 'Pending'}</Cell>
                <Cell>{recipient.daysTaken ?? '-'}</Cell>
                <Cell>{recipient.decisionOn ?? '-'}</Cell>
                <Cell>{recipient.comment ?? '-'}</Cell>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </div>
    </section>
  );
}
// The request a revoke withdrew, as plain text. There is no state change to
// show as pills and nobody to collect responses from. The link opens the event
// that raised the request.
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
    <section className="smplfy-trail-responses" aria-label="Original request">
      <div className="smplfy-trail-responses-head">
        <h4>
          Original request
          {onOpen ? (
            <>
              {' ('}
              <button type="button" className="smplfy-trail-view-link" onClick={onOpen}>View</button>
              )
            </>
          ) : null}
        </h4>
      </div>
      <dl className="smplfy-trail-fields mt-0">
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
// What the trail records: who, when, and a comment if one was written. An
// approval request also shows the state change it asks for, how it must be
// approved and every recipient's response.
function Detail({ item, position, total, onPrevious, onNext, onOpenOriginal }) {
  const { request, revoke } = item;
  const fields = request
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
    <section className="smplfy-trail-detail" aria-live="polite">
      <div className="smplfy-trail-detail-scroll">
        <header className="smplfy-trail-detail-head">
          <h3>{item.label}</h3>
          {request?.fromState && request?.toState ? (
            <div className="smplfy-trail-transition" aria-label={`From ${request.fromState} to ${request.toState}`}>
              <StatePill entityType={request.entityType} state={request.fromState} />
              <span aria-hidden="true">→</span>
              <StatePill entityType={request.entityType} state={request.toState} />
            </div>
          ) : null}
        </header>
        <dl className="smplfy-trail-fields">
          {fields.map((field) => (
            <div key={field.label}>
              <dt>{field.label}</dt>
              <dd>{field.value}</dd>
            </div>
          ))}
        </dl>
        {revoke?.original ? <OriginalRequest request={revoke.original} onOpen={onOpenOriginal} /> : null}
        {request?.recipients?.length ? (
          <ResponseTable recipients={request.recipients} />
        ) : null}
      </div>
      <footer className="smplfy-trail-detail-foot">
        <span>{total - position + 1} of {total}</span>
        <div className="d-flex gap-2">
          <SecondaryButton leftIcon="chevron-up" size="default" onClick={onPrevious} disabled={position === 1}>Newer</SecondaryButton>
          <SecondaryButton rightIcon="chevron-down" size="default" onClick={onNext} disabled={position === total}>Older</SecondaryButton>
        </div>
      </footer>
    </section>
  );
}

// "See all" for an activity trail: every event on the left, the selected one
// in full on the right. Mount it only while open, so it starts on the event
// that was clicked.
export default function ActivityTrailModal({ items, initialIndex = 0, entityLabel, onClose }) {
  const [index, setIndex] = useState(Math.min(initialIndex, items.length - 1));
  const groups = useMemo(() => groupByDate(items), [items]);
  const activeRef = useRef(null);
  const select = (next) => setIndex(Math.max(0, Math.min(items.length - 1, next)));

  useEffect(() => {
    // Focus follows the selection, so arrow keys never leave a stray focus ring.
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
  // A revoke links to the event that raised the request it withdrew.
  const originalId = item.revoke?.original?.id;
  const originalIndex = originalId ? items.findIndex((entry) => entry.request?.id === originalId) : -1;
  return (
    <Modal
      open
      title="Activity Trail"
      titleId="activity-trail-title"
      titleIcon="history"
      subtitle={entityLabel ? `${entityLabel} · ${items.length} events` : `${items.length} events`}
      size="xl"
      bodyClassName="p-0"
      cardClassName="smplfy-trail-dialog"
      onClose={onClose}
    >
      <div className="smplfy-trail">
        <nav className="smplfy-trail-list" aria-label="Activity events">
          {groups.map((group) => (
            <div key={group.date} className="smplfy-trail-day">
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
                        <span className="smplfy-trail-dot" />
                        <span className="smplfy-trail-text">
                          <span className="smplfy-trail-label">{entry.label}</span>
                          <span className="smplfy-trail-meta">{entry.time}{entry.person ? ` · ${entry.person}` : ''}</span>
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
