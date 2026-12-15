import PrimaryButton from '../../components/PrimaryButton/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import { ButtonSample } from './RevokeFlowGuide';
import './revoke-flow-guide.scss';

const printInDialog = (
  <ButtonSample label="Print">
    <PrimaryButton className="pe-none" tabIndex={-1} size="small" leftIcon="printer">Print</PrimaryButton>
  </ButtonSample>
);

const acknowledgementReceipt = (
  <ButtonSample label="Acknowledgement Receipt">
    <SecondaryButton className="pe-none" tabIndex={-1} size="small" leftIcon="printer">Acknowledgement Receipt</SecondaryButton>
  </ButtonSample>
);

const STEPS = [
  <>Click the arrow next to <strong>Print</strong> in the page header to open the print menu. It lists <strong>Print</strong> and <strong>Print Config</strong>.</>,
  <>Choose <strong>Print Config</strong>. The print dialog opens with a preview of the report on the left and the settings on the right.</>,
  <>Change the settings and the preview follows: page size, watermark, scaling, margins, landscape, header, footer, signature and image. Tick <strong>Custom top</strong> or <strong>Custom bottom</strong> to unlock that margin.</>,
  <>Tick <strong>Use sample print configs</strong> to reset the layout settings to the sample's own and lock them.</>,
  <>Click {printInDialog} to print, or <strong>Cancel</strong> to close the dialog without printing.</>,
  <>Click {acknowledgementReceipt} in the page header. It opens the same dialog, titled <strong>Print Acknowledgment</strong>, with a preview of the acknowledgment receipt.</>,
];

// Instructions for the Design Handoff "Print config flow" page.
export default function PrintFlowGuide() {
  return (
    <section className="smplfy-card card overflow-hidden" aria-label="Print config flow">
      <div className="card-header">
        <h2 className="card-title mb-0">Print config flow</h2>
      </div>
      <div className="card-body">
        <p className="mb-4">
          This is a working Inward Details page. The print dialog works the same way for every document that can be printed: reports, acknowledgment receipts and so on.
        </p>
        <ol className="smplfy-revoke-guide list-unstyled mb-0">
          {STEPS.map((step, index) => (
            <li key={index} className="d-flex align-items-start gap-3">
              <span className="smplfy-revoke-guide-marker" aria-hidden="true">{index + 1}</span>
              <p className="mb-0">{step}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
