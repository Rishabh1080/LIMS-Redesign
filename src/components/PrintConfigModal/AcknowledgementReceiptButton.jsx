import { useState } from 'react';
import { createPortal } from 'react-dom';
import SecondaryButton from '../SecondaryButton';
import PrintConfigModal from './PrintConfigModal';

// The Acknowledgement Receipt button on an inward. It opens the print dialog
// for the receipt.
export default function AcknowledgementReceiptButton({ documentId }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SecondaryButton leftIcon="printer" onClick={() => setOpen(true)}>
        Acknowledgement Receipt
      </SecondaryButton>
      {/* Drawn on the page body: the button sits in the page header, which has its own stacking context. */}
      {open ? createPortal(
        <PrintConfigModal
          mode="acknowledgment"
          documentId={documentId}
          onClose={() => setOpen(false)}
          onSubmit={() => setOpen(false)}
        />,
        document.body,
      ) : null}
    </>
  );
}
