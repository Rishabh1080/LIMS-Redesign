import { useEffect, useState } from 'react';
import Checkbox from '../Checkbox/Checkbox';
import Modal from '../Modal/Modal';
import PrimaryButton from '../PrimaryButton/PrimaryButton';
import SecondaryButton from '../SecondaryButton';
import StatusPill from '../StatusPill';
import { getStatusPresentation } from '../../status/statusRegistry';
// The request modal's layout and table styles live with the Requests for me page.
import '../../pages/requests-for-me-page.scss';

// One modal for responding to any approval request: who asked, what state
// change they want, who has answered, and the Approve / Reject form. Used by
// Requests for me and by the Take action button on the details pages.

function joinClasses(...values) {
  return values.filter(Boolean).join(' ');
}
function normalizeRetentionLabel(value) {
  return value === 'To be retained' ? 'Retained' : value;
}
function StatePill({ presentation }) {
  return <StatusPill color={presentation.color} styleType={presentation.styleType}>{presentation.label}</StatusPill>;
}

const DEFAULT_APPROVERS = [
  { sr: '1', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '2', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '3', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '4', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '5', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '6', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '7', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '8', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '9', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
  { sr: '10', approverName: 'Technical Assistant', status: 'Approved', daysTaken: '4', decisionOn: '01-04-2026 12:34', comments: 'No comments' },
];
// Placeholder responses for the details pages, which have no approval data yet.
export const DETAILS_PAGE_APPROVERS = [
  { sr: '1', approverName: 'Technical Manager', status: 'Approved', daysTaken: '2', decisionOn: '15-06-2026 10:12', comments: 'Looks good' },
  { sr: '2', approverName: 'Quality Team', status: 'Pending', daysTaken: '-', decisionOn: '-', comments: '-' },
  { sr: '3', approverName: 'Lab Head', status: 'Pending', daysTaken: '-', decisionOn: '-', comments: '-' },
];
const requestActionChecklist = [
  { key: 'parametersPresent', label: 'All parameters information is present ?' },
  { key: 'sampleImagesPresent', label: 'Sample Images are present ?' },
  { key: 'customerInfoPresent', label: 'Customer information is present ?' },
  { key: 'nablMarked', label: 'NABL marking is done' },
];
const initialRequestChecklistState = requestActionChecklist.reduce((accumulator, item) => {
  accumulator[item.key] = false;
  return accumulator;
}, {});

export default function RequestDetailsModal({
  request,
  onClose,
  // Called with { action, comment } once the response passes validation.
  // Defaults to closing the modal.
  onSubmit,
  approvers = DEFAULT_APPROVERS,
  approvalType = 'Everyone Needs to approve',
  respondedLabel = '6/12 Responded',
}) {
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');
  const [checklistValues, setChecklistValues] = useState(initialRequestChecklistState);
  const [checklistError, setChecklistError] = useState('');

  useEffect(() => {
    if (!request) {
      setComment('');
      setCommentError('');
      setChecklistValues(initialRequestChecklistState);
      setChecklistError('');
    }
  }, [request]);

  const handleChecklistChange = (key, checked) => {
    const nextChecklistValues = {
      ...checklistValues,
      [key]: checked,
    };

    setChecklistValues(nextChecklistValues);

    if (requestActionChecklist.every((item) => nextChecklistValues[item.key])) {
      setChecklistError('');
    }
  };

  const handleAction = (actionType) => {
    let hasError = false;

    if (!comment.trim()) {
      setCommentError('Please add a comment to respond.');
      hasError = true;
    } else {
      setCommentError('');
    }

    if (
      actionType === 'approve'
      && !requestActionChecklist.every((item) => checklistValues[item.key])
    ) {
      setChecklistError('Complete all checks before approving this request.');
      hasError = true;
    } else if (actionType === 'approve') {
      setChecklistError('');
    } else {
      setChecklistError('');
    }

    if (hasError) return;
    if (onSubmit) onSubmit({ action: actionType, comment: comment.trim() });
    else onClose();
  };

  if (!request) {
    return null;
  }

  const title = normalizeRetentionLabel(request.title);

  const sourceState = getStatusPresentation(request.entityType, request.sourceState);
  const targetState = getStatusPresentation(request.entityType, request.targetState);

  return (
    <Modal
      open={Boolean(request)}
      title={title}
      titleId="request-details-title"
      size="xl"
      onClose={onClose}
      cardClassName="smplfy-request-modal"
      bodyClassName="p-0 d-flex overflow-hidden"
      titleExtra={
        <div className="smplfy-state-transition">
          <StatePill presentation={sourceState} />
          <span aria-hidden="true">→</span>
          <StatePill presentation={targetState} />
        </div>
      }
    >
      <section className="d-flex flex-column flex-grow-1 overflow-hidden border-end">
        <dl className="m-0 d-flex flex-column gap-3 border-bottom flex-shrink-0">
          <div className="row g-0 align-items-center">
            <dt className="col-auto mb-0">Request by</dt>
            <dd className="col mb-0">{request.requestedByName}</dd>
          </div>
          <div className="row g-0 align-items-center">
            <dt className="col-auto mb-0">Requested on</dt>
            <dd className="col mb-0">{request.requestedOn}</dd>
          </div>
          <div className="row g-0 align-items-center">
            <dt className="col-auto mb-0">Comment</dt>
            <dd className="col mb-0">
              {normalizeRetentionLabel(request.comments)}
            </dd>
          </div>
        </dl>

        <div className="flex-grow-1 overflow-auto">
          <div className="d-flex align-items-center gap-3 flex-wrap pb-3">
            <div className="smplfy-nav-link nav-link active">{approvalType}</div>
            <div className="fw-medium">{respondedLabel}</div>
            <SecondaryButton size="small" className="ms-auto">
              Remind All
            </SecondaryButton>
          </div>

          <div className="table-responsive overflow-hidden">
            <table className="smplfy-table table table-bordered mb-0 align-middle">
              <colgroup>
                <col style={{ width: '6%' }} />
                <col style={{ width: '22%' }} />
                <col style={{ width: '14%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '22%' }} />
                <col style={{ width: '24%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Sr.</th>
                  <th scope="col">Approver Name</th>
                  <th scope="col">Status</th>
                  <th scope="col">Days taken</th>
                  <th scope="col">Decision on</th>
                  <th scope="col">Comments</th>
                </tr>
              </thead>
              <tbody>
              {approvers.map((row) => (
                <tr key={`${request.id}-${row.sr}`}>
                  <td>{row.sr}</td>
                  <td>{row.approverName}</td>
                  <td>{row.status}</td>
                  <td>{row.daysTaken}</td>
                  <td>{row.decisionOn}</td>
                  <td>{row.comments}</td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <aside className="d-flex flex-column justify-content-between flex-shrink-0 overflow-hidden">
        <div className="d-flex flex-column gap-4">
          <div className="d-flex flex-column gap-2">
            <label className="smplfy-form-label form-label mb-0" htmlFor="request-comment">
              Comment <span className="text-danger">*</span>
            </label>
            <input
              id="request-comment"
              className={joinClasses('smplfy-form-control', 'form-control', commentError ? 'is-invalid' : '')}
              value={comment}
              placeholder="Add a comment to respond"
              onChange={(e) => {
                setComment(e.target.value);
                if (e.target.value.trim()) setCommentError('');
              }}
            />
            {commentError ? <div className="smplfy-form-feedback invalid-feedback d-block">{commentError}</div> : null}
          </div>

          <div className="d-flex flex-column gap-2">
            {requestActionChecklist.map((item) => {
              const isInvalid = Boolean(checklistError && !checklistValues[item.key]);

              return (
                <label
                  className="smplfy-request-checklist-item d-flex align-items-center gap-2"
                  key={item.key}
                >
                  <Checkbox
                    checked={checklistValues[item.key]}
                    invalid={isInvalid}
                    onChange={(nextChecked) => handleChecklistChange(item.key, nextChecked)}
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
            {checklistError ? (
              <div className="smplfy-form-feedback invalid-feedback d-block">{checklistError}</div>
            ) : null}
          </div>
        </div>
        <div className="modal-footer border-top d-flex align-items-center justify-content-between">
          <PrimaryButton styleVariant="destructive" size="large" onClick={() => handleAction('reject')} leftIcon="close">
            Reject
          </PrimaryButton>
          <PrimaryButton styleVariant="positive" size="large" onClick={() => handleAction('approve')} leftIcon="check">
            Approve
          </PrimaryButton>
        </div>
      </aside>
    </Modal>
  );
}
