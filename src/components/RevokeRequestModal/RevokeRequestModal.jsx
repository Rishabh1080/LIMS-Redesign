import { useEffect, useState } from 'react';
import Modal from '../Modal/Modal';
import PrimaryButton from '../PrimaryButton/PrimaryButton';
import SecondaryButton from '../SecondaryButton';
import './revoke-request-modal.scss';

// Confirmation for withdrawing a request that is waiting on someone's review
// or approval. It names what is being revoked, spells out what happens next,
// and takes an optional reason that lands in the activity trail.
export default function RevokeRequestModal({
  open,
  requestLabel = 'request',
  summary = [],
  onCancel,
  onConfirm,
}) {
  const [reason, setReason] = useState('');
  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  return (
    <Modal
      open={open}
      title="Revoke request?"
      titleId="revoke-request-title"
      titleIcon="undo"
      size="md"
      onClose={onCancel}
      actions={(
        <>
          <SecondaryButton onClick={onCancel}>Keep request</SecondaryButton>
          <PrimaryButton styleVariant="destructive" leftIcon="undo" onClick={() => onConfirm?.(reason.trim())}>
            Revoke request
          </PrimaryButton>
        </>
      )}
    >
      <div className="smplfy-revoke">
        <p className="smplfy-revoke-lead">
          This withdraws your {requestLabel} from the approvers.
        </p>
        {summary.length ? (
          <dl className="smplfy-revoke-summary">
            {summary.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div>
          <label className="smplfy-revoke-heading" htmlFor="revoke-reason">
            Reason <span>(optional)</span>
          </label>
          <textarea
            id="revoke-reason"
            className="form-control"
            rows={2}
            maxLength={240}
            placeholder="Tell approvers why you are withdrawing this"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}
