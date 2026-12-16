import { useEffect, useRef, useState } from 'react';
import AppIcon from '../AppIcon';
import {
  MONTH_NAMES,
  MONTH_SHORT,
  WEEKDAYS,
  addDays,
  addMonths,
  endOfWeek,
  getMonthGrid,
  isAfter,
  isBefore,
  isBetween,
  isSameDay,
  startOfDay,
  startOfWeek,
} from './dateUtils';
import './Calendar.scss';

// A month calendar that picks one day or a range of days.
//
// mode="single": value is a Date (or null); onChange(date).
// mode="range":  value is { from, to } (to may be null while picking);
//                onChange({ from, to }). The first click sets the start, the
//                second sets the end (the earlier of the two becomes the start).
//
// Keyboard: arrows move by day/week, Home/End jump to the week's edges,
// PageUp/PageDown change month (with Shift, year), Enter or Space picks.
export default function Calendar({
  mode = 'single',
  value = null,
  minDate = null,
  maxDate = null,
  onChange,
}) {
  const from = mode === 'range' ? value?.from ?? null : value;
  const to = mode === 'range' ? value?.to ?? null : null;
  const today = startOfDay(new Date());
  const [focusDate, setFocusDate] = useState(() => startOfDay(from ?? today));
  const [view, setView] = useState('days');
  const [hoverDate, setHoverDate] = useState(null);
  const gridRef = useRef(null);
  const shouldFocusRef = useRef(false);
  const cells = getMonthGrid(focusDate);
  const isDisabled = (date) => (minDate && isBefore(date, minDate)) || (maxDate && isAfter(date, maxDate));

  // After a keyboard move, put focus on the new day once it has rendered.
  useEffect(() => {
    if (!shouldFocusRef.current) return;
    shouldFocusRef.current = false;
    gridRef.current?.querySelector('[data-focus="true"]')?.focus();
  }, [focusDate, view]);

  const pick = (date) => {
    if (isDisabled(date)) return;
    setFocusDate(date);
    if (mode === 'single') {
      onChange?.(date);
      return;
    }
    if (!from || to) {
      onChange?.({ from: date, to: null });
      return;
    }
    onChange?.(isBefore(date, from) ? { from: date, to: from } : { from, to: date });
  };

  const move = (next) => {
    shouldFocusRef.current = true;
    setFocusDate(next);
  };
  const onKeyDown = (event) => {
    const step = {
      ArrowLeft: () => addDays(focusDate, -1),
      ArrowRight: () => addDays(focusDate, 1),
      ArrowUp: () => addDays(focusDate, -7),
      ArrowDown: () => addDays(focusDate, 7),
      Home: () => startOfWeek(focusDate),
      End: () => endOfWeek(focusDate),
      PageUp: () => addMonths(focusDate, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focusDate, event.shiftKey ? 12 : 1),
    }[event.key];
    if (!step) return;
    event.preventDefault();
    move(step());
  };

  // While the end of a range is still to be picked, preview it under the pointer.
  const previewTo = mode === 'range' && from && !to ? hoverDate : null;
  const rangeEnd = to ?? (previewTo && !isBefore(previewTo, from) ? previewTo : null);
  const rangeStart = previewTo && isBefore(previewTo, from) ? previewTo : from;
  const rangeFinish = previewTo && isBefore(previewTo, from) ? from : rangeEnd;

  return (
    <div className="smplfy-calendar">
      <div className="smplfy-calendar-header">
        <button
          type="button"
          className="smplfy-calendar-nav"
          aria-label={view === 'days' ? 'Previous month' : 'Previous year'}
          onClick={() => setFocusDate(addMonths(focusDate, view === 'days' ? -1 : -12))}
        >
          <AppIcon name="chevron-left" size={16} />
        </button>
        <button
          type="button"
          className="smplfy-calendar-title"
          aria-live="polite"
          onClick={() => setView((current) => (current === 'days' ? 'months' : 'days'))}
        >
          {view === 'days' ? `${MONTH_NAMES[focusDate.getMonth()]} ${focusDate.getFullYear()}` : focusDate.getFullYear()}
          <AppIcon name={view === 'days' ? 'chevron-down' : 'chevron-up'} size={14} />
        </button>
        <button
          type="button"
          className="smplfy-calendar-nav"
          aria-label={view === 'days' ? 'Next month' : 'Next year'}
          onClick={() => setFocusDate(addMonths(focusDate, view === 'days' ? 1 : 12))}
        >
          <AppIcon name="chevron-right" size={16} />
        </button>
      </div>
      {view === 'months' ? (
        <div className="smplfy-calendar-months" role="group" aria-label="Choose a month">
          {MONTH_SHORT.map((month, index) => (
            <button
              key={month}
              type="button"
              className={`smplfy-calendar-month${index === focusDate.getMonth() ? ' is-current' : ''}`}
              onClick={() => {
                setFocusDate(new Date(focusDate.getFullYear(), index, Math.min(focusDate.getDate(), 28)));
                setView('days');
              }}
            >
              {month}
            </button>
          ))}
        </div>
      ) : (
        <div
          ref={gridRef}
          className="smplfy-calendar-grid"
          role="grid"
          aria-label={`${MONTH_NAMES[focusDate.getMonth()]} ${focusDate.getFullYear()}`}
          onKeyDown={onKeyDown}
          onMouseLeave={() => setHoverDate(null)}
        >
          {WEEKDAYS.map((day) => (
            <span key={day} className="smplfy-calendar-weekday" role="columnheader">{day}</span>
          ))}
          {cells.map((date) => {
            const outside = date.getMonth() !== focusDate.getMonth();
            const isStart = isSameDay(date, mode === 'range' ? rangeStart : from);
            const isEnd = mode === 'range' && isSameDay(date, rangeFinish);
            const selected = isStart || isEnd;
            const inRange = mode === 'range' && rangeFinish && isBetween(date, rangeStart, rangeFinish) && !selected;
            const isFocus = isSameDay(date, focusDate);
            const classes = [
              'smplfy-calendar-day',
              outside ? 'is-outside' : '',
              selected ? 'is-selected' : '',
              inRange ? 'is-in-range' : '',
              isStart && rangeFinish && !isSameDay(rangeStart, rangeFinish) ? 'is-range-start' : '',
              isEnd && !isSameDay(rangeStart, rangeFinish) ? 'is-range-end' : '',
              isSameDay(date, today) ? 'is-today' : '',
            ].filter(Boolean).join(' ');
            return (
              <button
                key={date.toISOString()}
                type="button"
                role="gridcell"
                className={classes}
                tabIndex={isFocus ? 0 : -1}
                data-focus={isFocus ? 'true' : undefined}
                aria-selected={selected || inRange}
                aria-label={date.toDateString()}
                aria-current={isSameDay(date, today) ? 'date' : undefined}
                disabled={isDisabled(date)}
                onClick={() => pick(date)}
                onMouseEnter={() => setHoverDate(date)}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
