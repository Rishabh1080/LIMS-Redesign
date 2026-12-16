import { addDays, endOfWeek, formatRange, startOfDay, startOfWeek } from './dateUtils';

// A "Created" style date filter holds a preset, not just two dates, so the
// button can say "This week" and the range follows the clock.
//
// value = { preset: 'all' | 'today' | 'week' | 'month' | 'last' | 'custom',
//           days?: number, from?: Date, to?: Date }
export const ALL_TIME = { preset: 'all' };

export function resolveRange(value, now = new Date()) {
  const today = startOfDay(now);
  switch (value?.preset) {
    case 'today':
      return { from: today, to: today };
    case 'week':
      return { from: startOfWeek(today), to: endOfWeek(today) };
    case 'month':
      return { from: new Date(today.getFullYear(), today.getMonth(), 1), to: new Date(today.getFullYear(), today.getMonth() + 1, 0) };
    case 'last': {
      const days = Math.max(1, Number(value.days) || 1);
      return { from: addDays(today, -(days - 1)), to: today };
    }
    case 'custom':
      return value.from && value.to ? { from: value.from, to: value.to } : null;
    default:
      return null;
  }
}

export function describeRange(value) {
  switch (value?.preset) {
    case 'today': return 'Today';
    case 'week': return 'This week';
    case 'month': return 'This month';
    case 'last': return `Last ${Math.max(1, Number(value.days) || 1)} ${Number(value.days) === 1 ? 'day' : 'days'}`;
    case 'custom': return formatRange(value.from, value.to);
    default: return 'All time';
  }
}
