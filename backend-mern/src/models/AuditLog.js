import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  id: { type: Number, unique: true, index: true },
  event_id: { type: String, unique: true, index: true },
  timestamp: { type: Date, default: Date.now },
  actor_reference: { type: String, index: true },
  actor_role: { type: String },
  action: { type: String, required: true },
  target_type: { type: String, required: true },
  target_id: { type: String, index: true },
  jurisdiction: { type: String, default: null },
  outcome: { type: String, required: true },
  ip_marker: { type: String, default: '127.0.0.1' },
  old_value_summary: { type: String, default: null },
  new_value_summary: { type: String, default: null },
});

export default mongoose.model('AuditLog', auditLogSchema);
