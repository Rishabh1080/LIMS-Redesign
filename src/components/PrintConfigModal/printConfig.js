// Settings the print dialog edits, and the numbers the preview needs from them.
export const PAGE_SIZES = [
  { value: 'a4', label: 'A4 (Default)', short: 'A4', widthMm: 210, heightMm: 297 },
  { value: 'a3', label: 'A3', short: 'A3', widthMm: 297, heightMm: 420 },
  { value: 'letter', label: 'Letter', short: 'Letter', widthMm: 215.9, heightMm: 279.4 },
  { value: 'legal', label: 'Legal', short: 'Legal', widthMm: 215.9, heightMm: 355.6 },
];
export const WATERMARKS = [
  { value: 'none', label: 'None', text: '' },
  { value: 'draft', label: 'Draft', text: 'DRAFT' },
  { value: 'confidential', label: 'Confidential', text: 'CONFIDENTIAL' },
  { value: 'copy', label: 'Copy', text: 'COPY' },
];
export const DEFAULT_CONFIG = {
  pageSize: 'a4',
  watermark: 'none',
  scaling: '1',
  customTop: false,
  topMargin: '120',
  customBottom: false,
  bottomMargin: '60',
  xMargin: '30',
  landscape: false,
  printHeader: true,
  printFooter: true,
  useSampleConfigs: false,
  withoutSignature: false,
  withoutImage: false,
};
// What "Use sample print configs" forces: the sample's own layout settings.
const SAMPLE_LAYOUT = {
  pageSize: 'a4',
  watermark: 'none',
  scaling: '1',
  customTop: false,
  topMargin: '120',
  customBottom: false,
  bottomMargin: '60',
  xMargin: '30',
};
export function effectiveConfig(config) {
  return config.useSampleConfigs ? { ...config, ...SAMPLE_LAYOUT } : config;
}

const PX_PER_MM = 96 / 25.4;
const toNumber = (value, fallback) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

// Everything the preview sheet draws from, in units of the sheet's own width.
export function getPreviewGeometry(config) {
  const settings = effectiveConfig(config);
  const size = PAGE_SIZES.find((entry) => entry.value === settings.pageSize) ?? PAGE_SIZES[0];
  const widthMm = settings.landscape ? size.heightMm : size.widthMm;
  const heightMm = settings.landscape ? size.widthMm : size.heightMm;
  const pageWidthPx = widthMm * PX_PER_MM;
  const share = (px) => `${(px / pageWidthPx) * 100}cqw`;
  const top = settings.customTop ? toNumber(settings.topMargin, 0) : 0;
  const bottom = settings.customBottom ? toNumber(settings.bottomMargin, 0) : 0;
  const scale = Math.min(Math.max(toNumber(settings.scaling, 1), 0.3), 2);
  return {
    ratio: widthMm / heightMm,
    scale,
    padTop: share(top),
    padBottom: share(bottom),
    padX: share(toNumber(settings.xMargin, 0)),
    sizeLabel: `${size.short} · ${settings.landscape ? 'Landscape' : 'Portrait'}`,
    watermarkText: (WATERMARKS.find((entry) => entry.value === settings.watermark) ?? WATERMARKS[0]).text,
  };
}
