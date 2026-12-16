// Small date helpers for the calendar. Everything works on local midnight dates.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTH_NAMES = MONTHS;
export const MONTH_SHORT = MONTHS.map((month) => month.slice(0, 3));
// Monday first.
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
export const addMonths = (date, months) => {
  // Clamp the day so 31 Jan + 1 month is 28 Feb, not 3 Mar.
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
};
export const isSameDay = (a, b) => Boolean(a && b) && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const isBefore = (a, b) => startOfDay(a).getTime() < startOfDay(b).getTime();
export const isAfter = (a, b) => startOfDay(a).getTime() > startOfDay(b).getTime();
export const isBetween = (date, from, to) => Boolean(from && to) && !isBefore(date, from) && !isAfter(date, to);

// Index of the weekday with Monday as 0.
const weekdayIndex = (date) => (date.getDay() + 6) % 7;

// Six weeks of days covering the month, starting on a Monday.
export function getMonthGrid(viewDate) {
  const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
  const start = addDays(first, -weekdayIndex(first));
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}
export const startOfWeek = (date) => addDays(date, -weekdayIndex(date));
export const endOfWeek = (date) => addDays(startOfWeek(date), 6);

export const formatDay = (date) => `${date.getDate()} ${MONTH_SHORT[date.getMonth()]} ${date.getFullYear()}`;
export function formatRange(from, to) {
  if (!from) return '';
  if (!to || isSameDay(from, to)) return formatDay(from);
  if (from.getFullYear() === to.getFullYear()) {
    return `${from.getDate()} ${MONTH_SHORT[from.getMonth()]} – ${formatDay(to)}`;
  }
  return `${formatDay(from)} – ${formatDay(to)}`;
}
// "16/12/2026, 09:12" or "16/12/2026" to a Date.
export function parseDayMonthYear(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(String(value ?? '').trim());
  if (!match) return null;
  return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
}
