import { useState } from 'react';
import { createPortal } from 'react-dom';
import SplitSecondaryButton from '../SplitSecondaryButton';
import PrintConfigModal from './PrintConfigModal';

// The Print split button used on report pages. Its menu opens the print dialog
// for the report (Print Config). The acknowledgment receipt has its own button.
export default function PrintSplitButton({ documentId }) {
  const [dialogMode, setDialogMode] = useState(null);
  return (
    <>
      <SplitSecondaryButton
        label="Print"
        leftIcon="file-text"
        menuItems={[
          { key: 'print', label: 'Print', icon: 'printer' },
          { key: 'print-config', label: 'Print Config', icon: 'settings', onClick: () => setDialogMode('config') },
        ]}
      />
      {/* The button sits in the page header, which has its own stacking context, so the dialog is drawn on the page body instead. */}
      {dialogMode ? createPortal(
        <PrintConfigModal
          mode={dialogMode}
          documentId={documentId}
          onClose={() => setDialogMode(null)}
          onSubmit={() => setDialogMode(null)}
        />,
        document.body,
      ) : null}
    </>
  );
}
