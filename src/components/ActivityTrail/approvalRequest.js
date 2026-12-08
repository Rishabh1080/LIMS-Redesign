// Shape of the approval request an activity event can carry. Events that are
// not requests (Sample Created, Results Added) simply have no `request`.
//
// request = {
//   id,              // lets a revoke link back to this request; generated when not given
//   entityType,      // status registry key used to colour the states: 'sample' | 'testRequest' | 'service'
//   fromState,       // state the entity is in when the request is raised, e.g. 'Pending'
//   toState,         // state it moves to once approved, e.g. 'Under Analysis'
//   requestedBy,     // who raised it
//   requestedOn,     // optional; defaults to the event's own date and time
//   comment,         // optional note written with the request
//   approvalType,    // 'any' (anyone can approve) | 'all' (everyone needs to approve)
//   recipients: [{ name, status, daysTaken, decisionOn, comment }],
// }
export const APPROVAL_TYPES = {
  any: 'Anyone can approve',
  all: 'Everyone needs to approve',
};
let requestCounter = 0;
export function buildApprovalRequest({
  id,
  entityType = 'sample',
  fromState,
  toState,
  requestedBy,
  requestedOn,
  comment,
  approvalType = 'any',
  recipients = [],
}) {
  requestCounter += 1;
  return {
    id: id ?? `request-${requestCounter}`,
    entityType,
    fromState,
    toState,
    requestedBy,
    requestedOn,
    comment,
    approvalType,
    recipients: recipients.map((recipient) => (typeof recipient === 'string' ? { name: recipient } : recipient)),
  };
}
// Revoking is not a response: the original request keeps whatever its
// recipients had answered (Approved, Rejected or still Pending). The revoke is
// recorded as its own event.
export function markRequestRevoked(request) {
  return request;
}
// What a "Request Revoked" event carries. Revoking changes no state, so there
// are no state pills and no response table, only why it was withdrawn and
// what the original request was.
//
// revoke = { reason, original: request }. The trail links to the event whose
// request has the same id as `original`.
export function buildRevocation(request, reason) {
  return { reason: reason || undefined, original: request };
}
