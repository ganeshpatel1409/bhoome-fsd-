import mongoose from 'mongoose';

const workflowCaseSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    ulpin: { type: String, required: true, index: true },
    case_type: { type: String, required: true },
    status: { type: String, default: 'PENDING' },
    description: { type: String, default: null },

    initiator_reference: { type: String, required: true },
    reviewer_reference: { type: String, default: null },
    jurisdiction_code: { type: String, default: null },
    assigned_role: { type: String, default: 'Revenue Officer', required: true },

    proposed_data: { type: String, default: null },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

export default mongoose.model('WorkflowCase', workflowCaseSchema);
