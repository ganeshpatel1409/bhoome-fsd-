import crypto from 'crypto';
import AuditLog from '../models/AuditLog.js';
import { getNextSequence } from '../models/Counter.js';

export async function createAuditLog({
  actorReference,
  actorRole,
  action,
  targetType,
  targetId,
  jurisdiction = null,
  outcome = 'SUCCESS',
  oldValueSummary = null,
  newValueSummary = null,
}) {
  const id = await getNextSequence('audit_logs');
  const eventId = `EVT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  return AuditLog.create({
    id,
    event_id: eventId,
    actor_reference: actorReference,
    actor_role: actorRole,
    action,
    target_type: targetType,
    target_id: targetId,
    jurisdiction,
    outcome,
    old_value_summary: oldValueSummary,
    new_value_summary: newValueSummary,
  });
}
