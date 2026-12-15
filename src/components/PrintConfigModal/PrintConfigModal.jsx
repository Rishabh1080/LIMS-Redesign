import { useState } from 'react';
import Checkbox from '../Checkbox/Checkbox';
import { FormElement } from '../FormControls';
import Modal from '../Modal/Modal';
import PrimaryButton from '../PrimaryButton/PrimaryButton';
import SecondaryButton from '../SecondaryButton';
import PrintPreviewSheet from './PrintPreviewSheet';
import { DEFAULT_CONFIG, PAGE_SIZES, WATERMARKS, effectiveConfig } from './printConfig';
import './print-config-modal.scss';

const OPTION_CHECKS = [
  { key: 'landscape', label: 'Landscape' },
  { key: 'printHeader', label: 'Print Header' },
  { key: 'printFooter', label: 'Print Footer' },
  { key: 'withoutSignature', label: 'Print without signature' },
  { key: 'withoutImage', label: 'Print without image' },
];
const TITLE_BY_MODE = {
  config: 'Print Config',
  acknowledgment: 'Print Acknowledgment',
};
const numeric = (value) => value.replace(/[^0-9.]/g, '');

function CheckRow({ id, label, checked, disabled = false, onChange }) {
  return (
    <label className="smplfy-print-config-check d-flex align-items-center gap-2" htmlFor={id}>
      <Checkbox id={id} checked={checked} disabled={disabled} onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}

// Print settings beside a live preview of the page. Mount it only while open,
// so each opening starts from the default settings.
export default function PrintConfigModal({ mode = 'config', documentId, onClose, onSubmit }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const shown = effectiveConfig(config);
  const set = (key, value) => setConfig((current) => ({ ...current, [key]: value }));
  const layoutLocked = config.useSampleConfigs;

  return (
    <Modal
      open
      title={TITLE_BY_MODE[mode] ?? TITLE_BY_MODE.config}
      titleId="print-config-title"
      titleIcon="printer"
      subtitle={documentId}
      bodyClassName="p-0"
      cardClassName="smplfy-print-dialog"
      onClose={onClose}
      actions={(
        <>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton leftIcon="printer" onClick={() => onSubmit?.(shown)}>Print</PrimaryButton>
        </>
      )}
    >
      <div className="smplfy-print-config">
        <section className="smplfy-print-config-preview" aria-label="Preview">
          <PrintPreviewSheet config={shown} mode={mode} documentId={documentId} />
        </section>
        <aside className="smplfy-print-config-settings border-start" aria-label="Print settings">
          <div className="smplfy-print-config-section">
            <FormElement
              type="rich-dropdown"
              label="Page Size"
              inputProps={{
                value: shown.pageSize,
                options: PAGE_SIZES.map(({ value, label }) => ({ value, label })),
                disabled: layoutLocked,
                onChange: (event) => set('pageSize', event.target.value || DEFAULT_CONFIG.pageSize),
              }}
            />
            <FormElement
              type="rich-dropdown"
              label="Watermark"
              inputProps={{
                value: shown.watermark,
                options: WATERMARKS.map(({ value, label }) => ({ value, label })),
                disabled: layoutLocked,
                onChange: (event) => set('watermark', event.target.value || DEFAULT_CONFIG.watermark),
              }}
            />
            <div className="smplfy-print-config-pair">
              <FormElement
                label="Scaling Factor"
                inputProps={{
                  value: shown.scaling,
                  inputMode: 'decimal',
                  placeholder: '0.3 to 2',
                  disabled: layoutLocked,
                  onChange: (event) => set('scaling', numeric(event.target.value)),
                }}
              />
              <FormElement
                label="X-Axis Margin"
                inputProps={{
                  value: shown.xMargin,
                  inputMode: 'numeric',
                  disabled: layoutLocked,
                  onChange: (event) => set('xMargin', numeric(event.target.value)),
                }}
              />
            </div>
          </div>
          <div className="smplfy-print-config-section">
            <h3 className="smplfy-print-config-heading">Margins</h3>
            <div className="smplfy-print-config-pair">
              <div className="smplfy-print-config-stack">
                <CheckRow
                  id="print-custom-top"
                  label="Custom top"
                  checked={shown.customTop}
                  disabled={layoutLocked}
                  onChange={(checked) => set('customTop', checked)}
                />
                <FormElement
                  label="Top Margin"
                  inputProps={{
                    value: shown.topMargin,
                    inputMode: 'numeric',
                    disabled: layoutLocked || !shown.customTop,
                    onChange: (event) => set('topMargin', numeric(event.target.value)),
                  }}
                />
              </div>
              <div className="smplfy-print-config-stack">
                <CheckRow
                  id="print-custom-bottom"
                  label="Custom bottom"
                  checked={shown.customBottom}
                  disabled={layoutLocked}
                  onChange={(checked) => set('customBottom', checked)}
                />
                <FormElement
                  label="Bottom Margin"
                  inputProps={{
                    value: shown.bottomMargin,
                    inputMode: 'numeric',
                    disabled: layoutLocked || !shown.customBottom,
                    onChange: (event) => set('bottomMargin', numeric(event.target.value)),
                  }}
                />
              </div>
            </div>
          </div>
          <div className="smplfy-print-config-section">
            <h3 className="smplfy-print-config-heading">Options</h3>
            <div className="smplfy-print-config-pair">
              {OPTION_CHECKS.map((item) => (
                <CheckRow
                  key={item.key}
                  id={`print-${item.key}`}
                  label={item.label}
                  checked={config[item.key]}
                  onChange={(checked) => set(item.key, checked)}
                />
              ))}
              <CheckRow
                id="print-use-sample-configs"
                label="Use sample print configs"
                checked={config.useSampleConfigs}
                onChange={(checked) => set('useSampleConfigs', checked)}
              />
            </div>
          </div>
        </aside>
      </div>
    </Modal>
  );
}
