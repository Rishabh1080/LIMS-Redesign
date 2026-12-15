import { useEffect, useMemo, useState } from 'react';
import ActivityTrailModal from './designHandoffActivity/ActivityTrailDesignModal';
import { buildApprovalRequest, buildRevocation } from '../components/ActivityTrail/approvalRequest';
import AppChrome from '../components/AppChrome/AppChrome';
import AppIcon from '../components/AppIcon';
import Checkbox from '../components/Checkbox/Checkbox';
import DataTable from '../components/DataTable';
import { FormElement } from '../components/FormControls';
import Modal from '../components/Modal/Modal';
import PrimaryButton from '../components/PrimaryButton/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import StatusPill from '../components/StatusPill';
import errorAccessIllustration from '../../error 1.png';
import errorCooldownIllustration from '../../error 2.png';
import './design-handoff-page.scss';

const badgeColorOptions = [
  { id: 'gray', label: 'Gray', swatch: '#99A0A7' },
  { id: 'blue', label: 'Blue', swatch: '#007BF8' },
  { id: 'orange', label: 'Orange', swatch: '#F68C38' },
  { id: 'yellow', label: 'Yellow', swatch: '#FFD24C' },
  { id: 'red', label: 'Red', swatch: '#FF2725' },
  { id: 'green', label: 'Green', swatch: '#00B242' },
];

const badgeStyleOptions = [
  { id: 'neutral', label: 'Light' },
  { id: 'strong', label: 'Dark' },
];

const nodeActionOptions = [
  'Positive Termination',
  'Show Sample Retest',
  'Show Sample Reissue',
  'Enable Template Validation',
  'Enable Critical Params Validation',
  'Show Sample Edit',
  'Show Add Result',
  'Show Proforma Invoice',
  'Generate Test Request',
  'Require All TRs Allocated',
  'Require All TRs Approved',
  'Fetch Environment Data',
  'Can Work On TR',
  'Final State',
  'Enable Job Card',
];

// Sample events for the Activity trail handoff item, newest first. The sample
// moves Pending, Under Analysis, Under Review, Reviewed, Approved. A request
// carries the state change, approval type and every recipient's response. A
// revoke changes no state, so it carries only the original request.
const REVIEW_REQUEST_ORIGINAL = buildApprovalRequest({
  fromState: 'Under Analysis',
  toState: 'Under Review',
  requestedBy: 'Renuka',
  requestedOn: '03/12/26, 09:40 AM',
  comment: 'Please review the analysis results',
  approvalType: 'any',
  recipients: [{ name: 'Technical Manager', status: 'Pending' }],
});
const ACTIVITY_TRAIL_SAMPLE_ITEMS = [
  {
    label: 'Sample Approved',
    time: '10:15 AM',
    date: '08/12/26',
    person: 'Dr. Yogesh Potdar',
    tone: 'success',
    request: buildApprovalRequest({
      fromState: 'Reviewed',
      toState: 'Approved',
      requestedBy: 'Dr. Yogesh Potdar',
      comment: 'Final approval for release',
      approvalType: 'all',
      recipients: [
        { name: 'Cybit Admin', status: 'Approved', daysTaken: 1, decisionOn: '08/12/26, 10:15 AM', comment: 'Approved' },
        { name: 'Quality Team', status: 'Approved', daysTaken: 0, decisionOn: '07/12/26, 06:02 PM', comment: 'All checks complete' },
        { name: 'Dr. Yogesh Potdar', status: 'Approved', daysTaken: 0, decisionOn: '07/12/26, 05:30 PM', comment: 'Auto Approved' },
        { name: 'Dr. Arun', status: 'Approved', daysTaken: 1, decisionOn: '07/12/26, 04:45 PM', comment: 'Reviewed, no issues' },
        { name: 'Technical Manager', status: 'Approved', daysTaken: 2, decisionOn: '07/12/26, 11:10 AM', comment: 'Approved after the retest' },
        { name: 'Dharini Kakkad', status: 'Approved', daysTaken: 1, decisionOn: '06/12/26, 03:20 PM', comment: '-' },
        { name: 'Renuka', status: 'Approved', daysTaken: 0, decisionOn: '06/12/26, 01:05 PM', comment: 'Looks fine' },
        { name: 'Lab Head', status: 'Approved', daysTaken: 3, decisionOn: '06/12/26, 09:40 AM', comment: 'Approved' },
        { name: 'Store Manager', status: 'Approved', daysTaken: 1, decisionOn: '05/12/26, 05:15 PM', comment: 'Stock reserved' },
        { name: 'Compliance Officer', status: 'Approved', daysTaken: 2, decisionOn: '05/12/26, 02:30 PM', comment: 'Documents verified' },
      ],
    }),
  },
  {
    label: 'Sample Reviewed',
    time: '03:48 PM',
    date: '05/12/26',
    person: 'Dharini Kakkad',
    tone: 'warning',
    request: buildApprovalRequest({
      fromState: 'Under Review',
      toState: 'Reviewed',
      requestedBy: 'Dharini Kakkad',
      approvalType: 'any',
      recipients: [
        { name: 'Dr. Arun', status: 'Approved', daysTaken: 1, decisionOn: '06/12/26, 11:20 AM', comment: 'Reviewed, no issues' },
        { name: 'Technical Manager', status: 'Pending' },
        { name: 'Cybit Admin', status: 'Rejected', daysTaken: 2, decisionOn: '07/12/26, 09:05 AM', comment: 'Need the sample photos attached before this can move forward. The batch label in photo 2 is unreadable, so please recapture it and resubmit.' },
      ],
    }),
  },
  {
    label: 'Sample Under Review',
    time: '10:20 AM',
    date: '03/12/26',
    person: 'Renuka',
    tone: 'warning',
    request: buildApprovalRequest({
      fromState: 'Under Analysis',
      toState: 'Under Review',
      requestedBy: 'Renuka',
      comment: 'Results corrected, sending again',
      approvalType: 'all',
      recipients: [
        { name: 'Technical Manager', status: 'Approved', daysTaken: 0, decisionOn: '03/12/26, 02:10 PM', comment: 'Accepted for review' },
        { name: 'Quality Team', status: 'Approved', daysTaken: 2, decisionOn: '05/12/26, 09:30 AM', comment: 'Accepted for review after going through every batch record attached to this sample. The assay results for lots 4412 to 4419 are within limits, but lot 4417 showed a borderline dissolution value on the first run and passed on the repeat. The retained sample seal is intact in every photo. Moisture content was checked twice because the first balance reading drifted. The reference standard certificate is valid until March. Please keep the original chromatograms with the batch file and make sure the analyst initials every page before dispatch. Nothing further is needed from the quality team at this stage unless the customer asks for a revised report.' },
      ],
    }),
  },
  {
    label: 'Review Request Revoked',
    time: '09:55 AM',
    date: '03/12/26',
    person: 'Renuka',
    tone: 'neutral',
    comment: 'Wrong parameters attached',
    revoke: buildRevocation(REVIEW_REQUEST_ORIGINAL, 'Wrong parameters attached'),
  },
  {
    label: 'Review Requested',
    time: '09:40 AM',
    date: '03/12/26',
    person: 'Renuka',
    tone: 'warning',
    request: REVIEW_REQUEST_ORIGINAL,
  },
  {
    label: 'Sample Under Analysis',
    time: '11:30 AM',
    date: '02/12/26',
    person: 'Renuka',
    tone: 'warning',
    request: buildApprovalRequest({
      fromState: 'Pending',
      toState: 'Under Analysis',
      requestedBy: 'Renuka',
      approvalType: 'any',
      recipients: [
        { name: 'Dharini Kakkad', status: 'Approved', daysTaken: 0, decisionOn: '02/12/26, 11:45 AM', comment: 'Go ahead' },
      ],
    }),
  },
  { label: 'Sample Created', time: '10:05 AM', date: '02/12/26', person: 'Renuka', tone: 'success' },
];
// An item glares until it has been opened on this browser. Only items added in
// the last two weeks count as new, so a fresh laptop doesn't light up the
// whole list.
const SEEN_KEY = 'lims:design-handoff:seen';
const NEW_WINDOW_DAYS = 14;
function readSeen() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(SEEN_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}
function writeSeen(keys) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(keys));
  } catch {
    // Storage unavailable: the glare returns on the next visit.
  }
}
function isRecent(addedOn) {
  const added = parseDisplayDate(addedOn);
  if (!added) return false;
  return (Date.now() - added.getTime()) / 86400000 <= NEW_WINDOW_DAYS;
}

// Columns the listing can be sorted by.
const HANDOFF_COLUMNS = [
  { key: 'label', label: 'Name', type: 'text' },
  { key: 'type', label: 'Type', type: 'text' },
  { key: 'addedOn', label: 'Added on', type: 'date' },
];

function parseDisplayDate(value) {
  const [day, month, year] = String(value ?? '').split('/').map(Number);
  if (!day || !month || !year) return 0;
  return new Date(year, month - 1, day).getTime();
}

function DesignHandoffHeader() {
  return (
    <section className="bg-white border-bottom px-4 py-3">
      <div className="container-fluid px-0">
        <div className="row align-items-center gx-0">
          <div className="col-auto">
            <h1 className="h5 mb-0 fw-semibold text-dark">Design Handoff</h1>
          </div>
        </div>
      </div>
    </section>
  );
}

function SortableHeader({ column, sortState, onSort }) {
  const isActive = sortState.key === column.key;
  const direction = isActive ? sortState.direction : null;
  const ariaSort = isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <th scope="col" aria-sort={ariaSort}>
      <button
        type="button"
        className="smplfy-design-handoff-sort-btn"
        onClick={() => onSort(column.key)}
      >
        <span>{column.label}</span>
        <AppIcon
          name={isActive && direction === 'asc' ? 'chevron-up' : 'chevron-down'}
          size={14}
          stroke={2}
          className={isActive ? '' : 'smplfy-design-handoff-sort-icon-idle'}
        />
      </button>
    </th>
  );
}

function NodeDetailsModal({ open, onClose }) {
  const [nodeName, setNodeName] = useState('Pending');
  const [badgeColor, setBadgeColor] = useState('gray');
  const [badgeStyle, setBadgeStyle] = useState('neutral');
  const badgePreviewLabel = nodeName.trim() || 'Name';

  return (
    <Modal
      open={open}
      title="Node Details"
      titleId="node-details-handoff-modal-title"
      titleIcon="settings"
      onClose={onClose}
      size="xl"
      cardClassName="smplfy-design-handoff-node-modal-dialog"
      className="smplfy-design-handoff-node-modal"
      actions={(
        <>
          <SecondaryButton leftIcon="close" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton leftIcon="save" onClick={onClose}>
            Save Node
          </PrimaryButton>
        </>
      )}
    >
      <div className="smplfy-design-handoff-node-body d-flex flex-column gap-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-lg-4">
            <FormElement
              type="text"
              mandatory
              label="Name"
              inputProps={{
                state: 'filled',
                value: nodeName,
                onChange: (event) => setNodeName(event.target.value),
              }}
            />
          </div>
          <div className="col-6 col-lg-2">
            <FormElement
              type="number"
              mandatory
              label="Input"
              inputProps={{
                state: 'filled',
                value: '0',
                onChange: () => {},
              }}
            />
          </div>
          <div className="col-6 col-lg-2">
            <FormElement
              type="number"
              mandatory
              label="Output"
              inputProps={{
                state: 'filled',
                value: '1',
                onChange: () => {},
              }}
            />
          </div>
          <div className="col-12 col-lg-4">
            <FormElement
              type="dropdown"
              mandatory
              label="Template"
              inputProps={{
                state: 'default',
                value: '',
                placeholder: 'Select template',
                options: ['TR Approval Template', 'Sample Review Template', 'Final Report Template'],
                onChange: () => {},
              }}
            />
          </div>
        </div>

        <section className="d-flex flex-column gap-3">
          <h3 className="smplfy-design-handoff-section-title mb-0">Badge Style</h3>
          <div className="row g-3 align-items-start">
            <div className="col-12 col-lg-6">
              <div className="smplfy-design-handoff-field-label mb-2">Color</div>
              <div className="smplfy-design-handoff-color-grid">
                {badgeColorOptions.map((colorOption) => (
                  <button
                    key={colorOption.id}
                    type="button"
                    className={`smplfy-design-handoff-color-option btn ${badgeColor === colorOption.id ? 'is-active' : ''}`}
                    aria-label={colorOption.label}
                    aria-pressed={badgeColor === colorOption.id}
                    title={colorOption.label}
                    onClick={() => setBadgeColor(colorOption.id)}
                  >
                    <span
                      className="smplfy-design-handoff-color-swatch"
                      style={{ backgroundColor: colorOption.swatch }}
                      aria-hidden="true"
                    />
                    {badgeColor === colorOption.id ? (
                      <span className="smplfy-design-handoff-selection-mark d-inline-flex align-items-center justify-content-center" aria-hidden="true">
                        <AppIcon name="check" size={12} stroke={2.4} />
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="smplfy-design-handoff-field-label mb-2">Style</div>
              <div className="smplfy-design-handoff-style-switcher d-inline-flex align-items-center gap-2">
                {badgeStyleOptions.map((styleOption) => (
                  <button
                    key={styleOption.id}
                    type="button"
                    className={`smplfy-design-handoff-style-option btn ${badgeStyle === styleOption.id ? 'is-active' : ''}`}
                    aria-pressed={badgeStyle === styleOption.id}
                    onClick={() => setBadgeStyle(styleOption.id)}
                  >
                    {styleOption.label}
                    {badgeStyle === styleOption.id ? (
                      <span className="smplfy-design-handoff-selection-mark d-inline-flex align-items-center justify-content-center" aria-hidden="true">
                        <AppIcon name="check" size={12} stroke={2.4} />
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="smplfy-design-handoff-field-label mb-2">Preview</div>
              <div className="smplfy-design-handoff-badge-preview d-flex align-items-center">
                <StatusPill color={badgeColor} styleType={badgeStyle}>
                  {badgePreviewLabel}
                </StatusPill>
              </div>
            </div>
          </div>
        </section>

        <section className="d-flex flex-column gap-3">
          <h3 className="smplfy-design-handoff-section-title mb-0">Node Actions</h3>
          <div className="smplfy-design-handoff-action-grid">
            {nodeActionOptions.map((option) => {
              const inputId = `node-action-${option.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

              return (
                <label
                  key={option}
                  className="smplfy-design-handoff-action-option d-flex align-items-center gap-2"
                  htmlFor={inputId}
                >
                  <Checkbox id={inputId} />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </Modal>
  );
}

function TaskAccessErrorModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      title="Access Error"
      titleId="task-access-error-modal-title"
      onClose={onClose}
      size="md"
      className="smplfy-design-handoff-error-modal"
      showCloseButton={false}
    >
      <div className="smplfy-design-handoff-error-content d-flex flex-column align-items-center text-center">
        <img
          className="smplfy-design-handoff-error-illustration"
          src={errorAccessIllustration}
          alt=""
          aria-hidden="true"
        />
        <h2 className="smplfy-design-handoff-error-title mb-0" id="task-access-error-modal-title">
          Access Error
        </h2>
        <p className="smplfy-design-handoff-error-copy mb-0">
          Aarav Mehta is working on this task right now. Please wait until they finish before accessing it.
        </p>
        <PrimaryButton onClick={onClose}>
          I Understand
        </PrimaryButton>
      </div>
    </Modal>
  );
}

function TaskCooldownErrorModal({ open, onClose }) {
  const [remainingSeconds, setRemainingSeconds] = useState(60);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    setRemainingSeconds(60);
    const timer = window.setInterval(() => {
      setRemainingSeconds((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open]);

  return (
    <Modal
      open={open}
      title="Access Error"
      titleId="task-cooldown-error-modal-title"
      onClose={onClose}
      size="md"
      className="smplfy-design-handoff-error-modal"
      showCloseButton={false}
    >
      <div className="smplfy-design-handoff-error-content d-flex flex-column align-items-center text-center">
        <img
          className="smplfy-design-handoff-error-illustration"
          src={errorCooldownIllustration}
          alt=""
          aria-hidden="true"
        />
        <h2 className="smplfy-design-handoff-error-title mb-0" id="task-cooldown-error-modal-title">
          Access Error
        </h2>
        <p className="smplfy-design-handoff-error-copy mb-0">
          Please try again in {remainingSeconds} seconds.
        </p>

        <div className="smplfy-design-handoff-error-divider" aria-hidden="true" />

        <div className="smplfy-design-handoff-error-reasons d-flex flex-column gap-2 text-start">
          <h3 className="smplfy-design-handoff-error-subtitle mb-0">Why am I seeing this?</h3>
          <ul className="smplfy-design-handoff-error-list mb-0">
            <li>This task may already be open in another tab. Close the other tab and try again shortly.</li>
            <li>You may have closed the task without submitting it.</li>
          </ul>
        </div>

        <PrimaryButton onClick={onClose}>
          I Understand
        </PrimaryButton>
      </div>
    </Modal>
  );
}

export default function DesignHandoffPage({
  onNavigate,
  onNewSample,
  onOpenRevokeFlow,
  onOpenPrintFlow,
  sidebarCollapsed,
  onSidebarCollapsedChange,
  sidebarBadgeCounts,
}) {
  const [nodeDetailsModalOpen, setNodeDetailsModalOpen] = useState(false);
  const [taskAccessErrorModalOpen, setTaskAccessErrorModalOpen] = useState(false);
  const [taskCooldownErrorModalOpen, setTaskCooldownErrorModalOpen] = useState(false);
  const [activityTrailOpen, setActivityTrailOpen] = useState(false);
  const [sortState, setSortState] = useState({ key: 'addedOn', direction: 'desc' });
  const [seenKeys, setSeenKeys] = useState(readSeen);

  const handoffItems = [
    {
      key: 'print-config-flow',
      label: 'Print config flow',
      type: 'Page',
      addedOn: '15/12/2026',
      onClick: () => onOpenPrintFlow?.(),
    },
    {
      key: 'request-revoke-flow',
      label: 'Request revoke flow',
      type: 'Page',
      addedOn: '08/12/2026',
      onClick: () => onOpenRevokeFlow?.(),
    },
    {
      key: 'activity-trail',
      label: 'Activity trail',
      type: 'Modal',
      addedOn: '08/12/2026',
      onClick: () => setActivityTrailOpen(true),
    },
    {
      key: 'decision-rules-listing-v2',
      label: 'Decision Rules listing',
      type: 'Page',
      addedOn: '02/11/2026',
      onClick: () => onNavigate?.('decision-rules-listing-v2'),
    },
    {
      key: 'nabl-certificate-edit',
      label: 'Nabl certificate edit',
      type: 'Page',
      addedOn: '15/10/2026',
      onClick: () => onNavigate?.('nabl-certificate-edit'),
    },
    {
      key: 'new-tr-page',
      label: 'New TR Page',
      type: 'Page',
      addedOn: '14/10/2026',
      onClick: () => onNavigate?.('new-tr-page'),
    },
    {
      key: 'node-details-modal',
      label: 'Node Details Modal',
      type: 'Modal',
      addedOn: '02/09/2026',
      onClick: () => setNodeDetailsModalOpen(true),
    },
    {
      key: 'decision-rule',
      label: 'Decision rule',
      type: 'Page',
      addedOn: '18/08/2026',
      onClick: () => onNavigate?.('decision-rule'),
    },
    {
      key: 'task-access-error',
      label: 'Error 1',
      type: 'Modal',
      addedOn: '11/08/2026',
      onClick: () => setTaskAccessErrorModalOpen(true),
    },
    {
      key: 'task-cooldown-error',
      label: 'Error 2',
      type: 'Modal',
      addedOn: '11/08/2026',
      onClick: () => setTaskCooldownErrorModalOpen(true),
    },
    {
      key: 'new-assessment',
      label: 'New Assessment',
      type: 'Page',
      addedOn: '24/07/2026',
      onClick: () => onNavigate?.('new-assessment'),
    },
    {
      key: 'new-inward',
      label: 'New Inward (Sample Creation)',
      type: 'Page',
      addedOn: '30/06/2026',
      onClick: () => onNavigate?.('new-inward'),
    },
    {
      key: 'template-edit',
      label: 'Template Edit',
      type: 'Page',
      addedOn: '12/06/2026',
      onClick: () => onNavigate?.('template-edit'),
    },
    {
      key: 'training-management',
      label: 'Training & Assessment Management',
      type: 'Page',
      addedOn: '03/06/2026',
      onClick: () => onNavigate?.('training-management'),
    },
  ];

  // Superseded by the inward-based flow above, kept reachable for reference.
  const deprecatedItems = [
    {
      key: 'all-samples',
      label: 'All Samples (old listing page)',
      type: 'Page',
      addedOn: '20/05/2026',
      onClick: () => onNavigate?.('all-samples'),
    },
    {
      key: 'new-sample-long-form',
      label: 'New Sample (old creation form)',
      type: 'Page',
      addedOn: '05/05/2026',
      onClick: () => onNewSample?.({ sourcePage: 'design-handoff' }),
    },
  ];

  const handleSort = (key) => {
    setSortState((current) => {
      if (current.key === key) {
        return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const sortItems = (items) => {
    const column = HANDOFF_COLUMNS.find((item) => item.key === sortState.key) ?? HANDOFF_COLUMNS[0];

    return [...items].sort((first, second) => {
      const firstValue = column.type === 'date'
        ? parseDisplayDate(first[column.key])
        : String(first[column.key] ?? '').toLowerCase();
      const secondValue = column.type === 'date'
        ? parseDisplayDate(second[column.key])
        : String(second[column.key] ?? '').toLowerCase();

      let comparison = 0;
      if (firstValue < secondValue) comparison = -1;
      else if (firstValue > secondValue) comparison = 1;

      return sortState.direction === 'asc' ? comparison : -comparison;
    });
  };

  const sortedHandoffItems = useMemo(() => sortItems(handoffItems), [sortState]);
  const sortedDeprecatedItems = useMemo(() => sortItems(deprecatedItems), [sortState]);

  const openItem = (item) => {
    if (!seenKeys.includes(item.key)) {
      const next = [...seenKeys, item.key];
      setSeenKeys(next);
      writeSeen(next);
    }
    item.onClick?.();
  };
  const renderRow = (item) => (
    <tr
      key={item.key}
      className={`smplfy-design-handoff-row${!seenKeys.includes(item.key) && isRecent(item.addedOn) ? ' is-new' : ''}`}
      tabIndex={0}
      role="button"
      onClick={() => openItem(item)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openItem(item);
        }
      }}
    >
      <td className="smplfy-design-handoff-name-cell">
        <span className="smplfy-link link-primary fw-medium">{item.label}</span>
      </td>
      <td>
        <StatusPill color={item.type === 'Modal' ? 'orange' : 'blue'} styleType="neutral">
          {item.type}
        </StatusPill>
      </td>
      <td className="text-nowrap text-secondary">{item.addedOn}</td>
      <td className="smplfy-design-handoff-chevron-cell text-secondary" aria-hidden="true">
        <AppIcon name="chevron-right" />
      </td>
    </tr>
  );

  return (
    <AppChrome
      activeNav="design-handoff"
      onNavigate={onNavigate}
      breadcrumbs={[{ key: 'design-handoff', label: 'Design Handoff', current: true }]}
      sidebarCollapsed={sidebarCollapsed}
      onSidebarCollapsedChange={onSidebarCollapsedChange}
      sidebarBadgeCounts={sidebarBadgeCounts}
      pageHeader={<DesignHandoffHeader />}
    >
      <main className="smplfy-design-handoff-page bg-body-tertiary p-4 min-vh-100">
        <div className="container-fluid px-0 d-flex flex-column gap-4">
          <DataTable className="smplfy-design-handoff-table">
            <thead>
              <tr>
                {HANDOFF_COLUMNS.map((column) => (
                  <SortableHeader
                    key={column.key}
                    column={column}
                    sortState={sortState}
                    onSort={handleSort}
                  />
                ))}
                <th scope="col" aria-label="Open" />
              </tr>
            </thead>
            <tbody>
              {sortedHandoffItems.map(renderRow)}
            </tbody>
          </DataTable>

          <section className="d-flex flex-column gap-2">
            <h2 className="smplfy-design-handoff-section-heading mb-0">Deprecated</h2>
            <DataTable className="smplfy-design-handoff-table smplfy-design-handoff-table-deprecated">
              <thead>
                <tr>
                  {HANDOFF_COLUMNS.map((column) => (
                    <SortableHeader
                      key={column.key}
                      column={column}
                      sortState={sortState}
                      onSort={handleSort}
                    />
                  ))}
                  <th scope="col" aria-label="Open" />
                </tr>
              </thead>
              <tbody>
                {sortedDeprecatedItems.map(renderRow)}
              </tbody>
            </DataTable>
          </section>
        </div>
      </main>

      <NodeDetailsModal
        open={nodeDetailsModalOpen}
        onClose={() => setNodeDetailsModalOpen(false)}
      />
      <TaskAccessErrorModal
        open={taskAccessErrorModalOpen}
        onClose={() => setTaskAccessErrorModalOpen(false)}
      />
      <TaskCooldownErrorModal
        open={taskCooldownErrorModalOpen}
        onClose={() => setTaskCooldownErrorModalOpen(false)}
      />
      {activityTrailOpen ? (
        <ActivityTrailModal
          items={ACTIVITY_TRAIL_SAMPLE_ITEMS}
          initialIndex={0}
          entityLabel="Analab/2026/295"
          onClose={() => setActivityTrailOpen(false)}
        />
      ) : null}
    </AppChrome>
  );
}
