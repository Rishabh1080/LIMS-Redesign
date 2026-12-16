import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import AppIcon from '../AppIcon';
import PrimaryButton from '../PrimaryButton/PrimaryButton';
import RadioButton from '../RadioButton/RadioButton';
import SecondaryButton from '../SecondaryButton';
import Calendar from './Calendar';
import { ALL_TIME, describeRange } from './dateRange';
import { formatDay, isAfter } from './dateUtils';
import '../MultiSelectDropdown/MultiSelectDropdown.scss';
import './Calendar.scss';

// A date filter button ("Created: All time"). It opens a list of presets:
// All time, Today, This week, This month, Last N days (with its own Apply) and
// Customised, which opens a From and a To calendar. See dateRange.js for the
// shape of value.
export default function DateFilterPill({ label, value = ALL_TIME, onChange }) {
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  // Which radio is selected while the menu is open; it only becomes the value
  // on Apply (or straight away for the presets with nothing to fill in).
  const [choice, setChoice] = useState(value.preset);
  const [days, setDays] = useState(String(value.days ?? 7));
  const [customFrom, setCustomFrom] = useState(value.from ?? null);
  const [customTo, setCustomTo] = useState(value.to ?? null);
  const active = value.preset !== 'all';

  useEffect(() => {
    if (!open) return undefined;
    const position = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const gap = 4;
      const width = menuRef.current?.offsetWidth ?? 280;
      setMenuStyle({
        position: 'fixed',
        top: `${rect.bottom + gap}px`,
        left: `${Math.max(gap, Math.min(rect.left, window.innerWidth - width - gap))}px`,
        zIndex: 1065,
      });
    };
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    position();
    // The menu is wider once Customised opens its calendars: place it again.
    const frame = window.requestAnimationFrame(position);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open, choice]);

  const toggleOpen = () => {
    if (!open) {
      setChoice(value.preset);
      setDays(String(value.days ?? 7));
      setCustomFrom(value.from ?? null);
      setCustomTo(value.to ?? null);
    }
    setOpen((current) => !current);
  };
  const apply = (next) => {
    onChange?.(next);
    setOpen(false);
  };
  const choosePreset = (preset) => {
    setChoice(preset);
    // These need nothing more from the user, so they apply on the spot.
    if (preset === 'all') apply(ALL_TIME);
    else if (['today', 'week', 'month'].includes(preset)) apply({ preset });
  };
  const daysValid = Number(days) >= 1;
  const customValid = customFrom && customTo && !isAfter(customFrom, customTo);

  const options = [
    { key: 'all', label: 'All time' },
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This week' },
    { key: 'month', label: 'This month' },
  ];

  return (
    <div ref={rootRef} className={`smplfy-filter-pill is-active${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="smplfy-filter-pill-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        onClick={toggleOpen}
      >
        <span className="smplfy-filter-pill-label">{`${label}:`}</span>
        <span className="smplfy-filter-pill-value">{describeRange(value)}</span>
        <AppIcon name={open ? 'chevron-up' : 'chevron-down'} size={14} aria-hidden="true" />
      </button>
      {open ? createPortal(
        <div
          ref={menuRef}
          className={`smplfy-date-popover smplfy-card card position-fixed shadow${choice === 'custom' ? ' is-custom' : ''}`}
          style={menuStyle}
          role="dialog"
          aria-label={`${label} date`}
        >
          <div className="smplfy-date-options" role="radiogroup" aria-label={label}>
            {options.map((option) => (
              <label key={option.key} className="smplfy-date-option">
                <RadioButton checked={choice === option.key} aria-label={option.label} onChange={() => choosePreset(option.key)} />
                <span>{option.label}</span>
              </label>
            ))}
            <div className="smplfy-date-option">
              <label className="smplfy-date-option-main">
                <RadioButton checked={choice === 'last'} aria-label="Last number of days" onChange={() => setChoice('last')} />
                <span>Last</span>
              </label>
              <input
                type="number"
                min="1"
                inputMode="numeric"
                className="smplfy-form-control form-control smplfy-date-days"
                aria-label="Number of days"
                value={days}
                onFocus={() => setChoice('last')}
                onChange={(event) => { setChoice('last'); setDays(event.target.value); }}
              />
              <span>days</span>
              <PrimaryButton size="small" disabled={choice !== 'last' || !daysValid} onClick={() => apply({ preset: 'last', days: Number(days) })}>
                Apply
              </PrimaryButton>
            </div>
            <label className="smplfy-date-option">
              <RadioButton checked={choice === 'custom'} aria-label="Customised" onChange={() => setChoice('custom')} />
              <span>Customised</span>
            </label>
          </div>
          {choice === 'custom' ? (
            <div className="smplfy-date-custom">
              <div className="smplfy-date-calendars">
                <div>
                  <div className="smplfy-date-calendar-label">From</div>
                  <Calendar mode="single" value={customFrom} onChange={setCustomFrom} />
                </div>
                <div>
                  <div className="smplfy-date-calendar-label">To</div>
                  <Calendar mode="single" value={customTo} minDate={customFrom} onChange={setCustomTo} />
                </div>
              </div>
              <div className="smplfy-date-footer">
                <span className="smplfy-date-summary">
                  {customFrom && customTo ? `${formatDay(customFrom)} – ${formatDay(customTo)}` : 'Pick a From and a To date'}
                </span>
                <SecondaryButton size="small" onClick={() => setOpen(false)}>Cancel</SecondaryButton>
                <PrimaryButton size="small" disabled={!customValid} onClick={() => apply({ preset: 'custom', from: customFrom, to: customTo })}>
                  Apply
                </PrimaryButton>
              </div>
            </div>
          ) : null}
        </div>,
        document.body,
      ) : null}
    </div>
  );
}
