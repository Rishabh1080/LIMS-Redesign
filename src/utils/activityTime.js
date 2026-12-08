// Timestamp for a new activity-trail entry, in the format the trails already
// use ("12:36 PM" and "15/06/26").
export function activityStamp(now = new Date()) {
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const date = [now.getDate(), now.getMonth() + 1, now.getFullYear() % 100]
    .map((part) => String(part).padStart(2, '0'))
    .join('/');
  return { time, date };
}
