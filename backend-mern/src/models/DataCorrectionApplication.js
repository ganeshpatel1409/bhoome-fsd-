import mongoose from 'mongoose';

const dataCorrectionApplicationSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    ulpin: { type: String, required: true, index: true },
    citizen_id: { type: String, required: true },
    source_panel: { type: String, required: true },
    proposed_values: { type: String, required: true },
    current_values: { type: String, required: true },
    assigned_role: { type: String, required: true },
    status: { type: String, default: 'pending', required: true },
    reviewed_by: { type: String, default: null },
    reviewed_at: { type: Date, default: null },
    review_notes: { type: String, default: null },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

export default mongoose.model('DataCorrectionApplication', dataCorrectionApplicationSchema);
