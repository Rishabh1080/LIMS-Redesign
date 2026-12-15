import AppIcon from '../../components/AppIcon';
import PrimaryButton from '../../components/PrimaryButton/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import './revoke-flow-guide.scss';

// A button as it appears on the page, shown inline in an instruction. It is
// only a picture of the button, so it can't be clicked or tabbed to.
// Screen readers get the button's name as plain text instead.
export function ButtonSample({ label, children }) {
  return (
    <>
      <span className="smplfy-revoke-guide-sample" aria-hidden="true">{children}</span>
      <span className="visually-hidden">{label}</span>
    </>
  );
}
const sendForReview = (
  <ButtonSample label="Send for Review">
    <PrimaryButton className="pe-none" tabIndex={-1} size="small" leftIcon="check">Send for Review</PrimaryButton>
  </ButtonSample>
);
const sendRequest = (
  <ButtonSample label="Send Request">
    <PrimaryButton className="pe-none" tabIndex={-1} size="small" leftIcon="send">Send Request</PrimaryButton>
  </ButtonSample>
);
const revokeInCard = (
  <ButtonSample label="Revoke request">
    <SecondaryButton className="pe-none" tabIndex={-1} tone="danger" size="small" leftIcon="undo">Revoke request</SecondaryButton>
  </ButtonSample>
);
const revokeInModal = (
  <ButtonSample label="Revoke request">
    <PrimaryButton className="pe-none" tabIndex={-1} styleVariant="destructive" size="small" leftIcon="undo">Revoke request</PrimaryButton>
  </ButtonSample>
);

const STEPS = [
  <>Click {sendForReview} in the page header to send a state transition request.</>,
  <>In the <strong>Request Review</strong> modal, pick a state in <strong>Send to</strong> and add a comment if you like, then click {sendRequest}.</>,
  <>The Action card on the right now reads <strong>Action Pending</strong>, and the Send for Review button is gone. Click {revokeInCard} in that card to withdraw the request.</>,
  <>In the <strong>Revoke request?</strong> modal, add a reason if you like, then click {revokeInModal} to confirm. <strong>Keep request</strong> closes the modal and changes nothing.</>,
  <>A toast says <strong>Review request revoked.</strong>, the Action card goes back to <strong>Action Required</strong>, and the Activity trail gets a <strong>Review Request Revoked</strong> entry on top.</>,
  <>Every revoked request creates a new item in the activity trail. Click <strong>See all</strong> in the Activity section to see its details.</>,
];

// `completed` is how many steps the page has already moved past.
export default function RevokeFlowGuide({ completed, onRestart }) {
  return (
    <section className="smplfy-card card overflow-hidden" aria-label="Request revoke flow">
      <div className="card-header d-flex align-items-center justify-content-between gap-3">
        <h2 className="card-title mb-0">Request revoke flow</h2>
        <SecondaryButton leftIcon="undo" size="small" onClick={onRestart}>Start over</SecondaryButton>
      </div>
      <div className="card-body">
        <p className="mb-4">
          This is a working Inward Details page. The revoke functionality will work similarly for every workflow based entity- Test Requests, Inwards, etc.
        </p>
        <ol className="smplfy-revoke-guide list-unstyled mb-0">
          {STEPS.map((step, index) => {
            const done = index < completed;
            const current = index === completed;
            return (
              <li key={index} className={`d-flex align-items-start gap-3${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}>
                <span className="smplfy-revoke-guide-marker" aria-hidden="true">
                  {done ? <AppIcon name="check" size={14} stroke={3} /> : index + 1}
                </span>
                <p className="mb-0">{step}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
