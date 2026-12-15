import { getPreviewGeometry } from './printConfig';

// A scaled-down page that follows the settings next to it. Sizes inside the
// sheet are in cqw (a share of the sheet's width), so it looks the same at any
// size the modal gives it.
const REPORT_FIELDS = [
  ['Report No.', 'URLS/2026/64'], ['Report Date', '14/12/2026'],
  ['ULR No.', '—'], ['Sample received on', '08/12/2026'],
  ['Customer Name', 'Nikeon Corporation'], ['Sampling Location', 'Mumbai'],
  ['Product', 'Melatonin'], ['Batch No./Lot No.', 'BATCH-HK-01'],
];
const REPORT_ROWS = [
  ['1', 'Assay', '99.2', '%', '0.1', '98.0–102.0', 'IS 1963'],
  ['2', 'Dissolution', '94', '%', '1', 'Not less than 80', 'ASTM D445'],
  ['3', 'pH', '6.8', '—', '0.1', '6.5–8.5', 'IP 123'],
  ['4', 'Moisture', '0.4', '%', '0.1', 'Not more than 1.0', 'IS 1963'],
];
const ACK_FIELDS = [
  ['Receipt No.', 'ACK/2026/1102'], ['Date', '08/12/2026'],
  ['Customer Name', 'Nikeon Corporation'], ['Inward ID', 'INW/2026/0147'],
];
const ACK_ROWS = [
  ['1', 'IICT/2026-2027/2003', 'Woollen Hand Knotted Carpet', '1', 'OK'],
  ['2', 'IICT/2026-2027/2004', 'Carded Cotton Yarn', '2', 'OK'],
];

function FieldGrid({ fields }) {
  return (
    <dl className="smplfy-print-fields">
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt>{label} :</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function MiniTable({ head, rows }) {
  return (
    <table className="smplfy-print-table">
      <thead>
        <tr>{head.map((cell) => <th key={cell}>{cell}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

export default function PrintPreviewSheet({ config, mode, documentId }) {
  const geometry = getPreviewGeometry(config);
  const isAcknowledgment = mode === 'acknowledgment';
  const withHeader = config.printHeader;
  const withFooter = config.printFooter;
  return (
    <div className="smplfy-print-preview" role="img" aria-label={`Print preview, ${geometry.sizeLabel}`}>
      <div
        className="smplfy-print-sheet"
        style={{ '--sheet-ratio': geometry.ratio, '--sheet-scale': geometry.scale }}
      >
        {geometry.watermarkText ? (
          <div className="smplfy-print-watermark" aria-hidden="true">{geometry.watermarkText}</div>
        ) : null}
        <div
          className="smplfy-print-page"
          style={{
            paddingTop: geometry.padTop,
            paddingBottom: geometry.padBottom,
            paddingInline: geometry.padX,
          }}
        >
          {withHeader ? (
            <header className="smplfy-print-letterhead">
              {config.withoutImage ? null : <span className="smplfy-print-logo" aria-hidden="true" />}
              <strong>INFLUX HEALTHTECH LTD.</strong>
            </header>
          ) : null}
          <h2 className="smplfy-print-title">
            {isAcknowledgment ? 'Acknowledgement Receipt' : 'Finish Product Test Reports'}
          </h2>
          {isAcknowledgment ? (
            <>
              <FieldGrid fields={ACK_FIELDS} />
              <p className="smplfy-print-note">
                We acknowledge receipt of the samples listed below for testing.
              </p>
              <MiniTable head={['Sr.', 'Sample ID', 'Product', 'Qty.', 'Condition']} rows={ACK_ROWS} />
            </>
          ) : (
            <>
              <FieldGrid fields={REPORT_FIELDS} />
              <p className="smplfy-print-note">
                The above sample was analysed as requested and results obtained are as follows :
              </p>
              <MiniTable
                head={['Sr.', 'Parameter', 'Results', 'Unit', 'LOQ', 'Requirement', 'Method']}
                rows={REPORT_ROWS}
              />
            </>
          )}
          {config.withoutSignature ? null : (
            <div className="smplfy-print-signature">
              <span>{isAcknowledgment ? 'Received by' : 'Authorised signatory'}</span>
            </div>
          )}
        </div>
        {withFooter ? (
          <footer className="smplfy-print-footer">
            <span>{documentId}</span>
            <span>1/1</span>
          </footer>
        ) : null}
      </div>
      <p className="smplfy-print-caption">{geometry.sizeLabel} · 1 page</p>
    </div>
  );
}
