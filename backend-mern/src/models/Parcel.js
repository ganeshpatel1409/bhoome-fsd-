import mongoose from 'mongoose';

const parcelSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    ulpin: { type: String, required: true, unique: true, index: true },
    parcel_id: { type: String, index: true },
    survey_plot_number: { type: String },

    // Jurisdiction
    state: { type: String },
    district: { type: String },
    tehsil: { type: String },
    village_ward: { type: String },
    jurisdiction_code: { type: String, index: true },

    // Geometry
    area_sq_m: { type: Number, default: 0 },
    land_use: { type: String },
    centroid_lon: { type: Number },
    centroid_lat: { type: Number },
    geometry: {
      type: {
        type: String,
        enum: ['Polygon', 'MultiPolygon'],
        default: 'MultiPolygon',
      },
      coordinates: {
        type: mongoose.Schema.Types.Mixed,
      },
    },

    // Ownership & References
    owner_reference: { type: String, index: true },
    linked_citizen_reference: { type: String, index: true },

    // Statuses
    ror_status: { type: String },
    registration_status: { type: String },
    encumbrance_status: { type: String },
    mortgage_reference: { type: String, default: null },
    property_tax_status: { type: String },
    property_tax_due_amount: { type: Number, default: 0.0 },
    property_tax_last_assessed_fy: { type: String, default: null },
    building_permission_status: { type: String },
    noc_status: { type: String },

    // Workflows
    citizen_workflow_status: { type: String, default: 'Clear' },
    admin_workflow_status: { type: String, default: 'Clear' },
    assigned_officer_reference: { type: String, index: true, default: null },
    verification_status: { type: String },
    risk_flag: { type: String, default: null },

    // Metadata
    synthetic_data_notice: { type: String },
    record_integrity_token: { type: String },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

parcelSchema.index({ geometry: '2dsphere' });

export default mongoose.model('Parcel', parcelSchema);
