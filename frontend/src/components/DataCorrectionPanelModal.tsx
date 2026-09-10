import React, { useState } from 'react';
import { X, Save, Edit3, ShieldAlert, CheckCircle2 } from 'lucide-react';
import api from '../utils/api';

interface FieldConfig {
  key: string;
  label: string;
  type?: 'text' | 'number';
}

const PANEL_CONFIGS: Record<string, { title: string; defaultRole: string; fields: FieldConfig[] }> = {
  parcel: {
    title: 'Parcel & Cadastral Details',
    defaultRole: 'Surveyor',
    fields: [
      { key: 'survey_plot_no', label: 'Survey / Plot No' },
      { key: 'area_sq_m', label: 'Area (Sq Meters)', type: 'number' },
      { key: 'area_hectare', label: 'Area (Hectares)', type: 'number' },
      { key: 'centroid_lat', label: 'Centroid Latitude', type: 'number' },
      { key: 'centroid_lng', label: 'Centroid Longitude', type: 'number' },
      { key: 'geometry_quality', label: 'Geometry Quality Description' },
    ],
  },
  location: {
    title: 'Administrative & Location Hierarchy',
    defaultRole: 'Revenue Officer',
    fields: [
      { key: 'state_name', label: 'State Name' },
      { key: 'district_name', label: 'District Name' },
      { key: 'tehsil_name', label: 'Tehsil Name' },
      { key: 'village_ward_name', label: 'Village / Ward Name' },
      { key: 'location_record_ref', label: 'Location Record Reference' },
      { key: 'census_village_code', label: 'Census Village Code' },
    ],
  },
  planning: {
    title: 'Land Use & Planning Permissions',
    defaultRole: 'System Admin',
    fields: [
      { key: 'current_land_use', label: 'Current Land Use' },
      { key: 'land_use_code', label: 'Land Use Code' },
      { key: 'zoning_status', label: 'Zoning Status' },
      { key: 'building_permission_status', label: 'Building Permission Status' },
      { key: 'building_permission_ref', label: 'Permission Reference' },
      { key: 'max_permitted_floors', label: 'Max Permitted Floors', type: 'number' },
    ],
  },
  ror: {
    title: 'Record of Rights (RoR) & NOC',
    defaultRole: 'Revenue Officer',
    fields: [
      { key: 'ror_status', label: 'RoR Record Status' },
      { key: 'ror_reference', label: 'RoR Reference Code' },
      { key: 'noc_status', label: 'NOC Clearances Status' },
      { key: 'noc_reference', label: 'NOC Reference Code' },
      { key: 'property_tags', label: 'Property Classification Tags' },
    ],
  },
  registration: {
    title: 'Registration, Mortgage & Ownership',
    defaultRole: 'Registrar',
    fields: [
      { key: 'owner_display_name', label: 'Registered Owner Display Name' },
      { key: 'owner_reference', label: 'Owner Reference ID' },
      { key: 'registration_status', label: 'Registration Status' },
      { key: 'registration_reference', label: 'Deed / Title Reference' },
      { key: 'registration_date', label: 'Registration Date (YYYY-MM-DD)' },
      { key: 'mortgage_status', label: 'Mortgage Encumbrance Status' },
    ],
  },
  municipal_tax: {
    title: 'Municipal Land & Property Taxes',
    defaultRole: 'Municipality Officer',
    fields: [
      { key: 'property_tax_inr', label: 'Property Tax (₹)', type: 'number' },
      { key: 'land_tax_inr', label: 'Land Tax (₹)', type: 'number' },
      { key: 'water_tax_inr', label: 'Water Tax (₹)', type: 'number' },
      { key: 'sanitation_cess_inr', label: 'Sanitation Cess (₹)', type: 'number' },
      { key: 'development_cess_inr', label: 'Development Cess (₹)', type: 'number' },
      { key: 'outstanding_arrears_inr', label: 'Outstanding Arrears (₹)', type: 'number' },
    ],
  },
};

interface DataCorrectionPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  ulpin: string;
  sourcePanel: string;
  currentValues: Record<string, any>;
  onSuccess: () => void;
}

export const DataCorrectionPanelModal: React.FC<DataCorrectionPanelModalProps> = ({
  isOpen,
  onClose,
  ulpin,
  sourcePanel,
  currentValues,
  onSuccess,
}) => {
  const config = PANEL_CONFIGS[sourcePanel] || {
    title: 'Data Panel Correction',
    defaultRole: 'Revenue Officer',
    fields: [],
  };

  const [formValues, setFormValues] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {};
    config.fields.forEach((f) => {
      initial[f.key] = currentValues[f.key] ?? (f.type === 'number' ? 0 : '');
    });
    return initial;
  });

  const [assignedRole, setAssignedRole] = useState<string>(config.defaultRole);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleInputChange = (key: string, value: any, type?: string) => {
    setFormValues((prev) => ({
      ...prev,
      [key]: type === 'number' ? (parseFloat(value) || 0) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await api.post('/applications/submit', {
        ulpin,
        source_panel: sourcePanel,
        current_values: currentValues,
        proposed_values: formValues,
        assigned_role: assignedRole,
      });

      alert(`Data correction application submitted successfully for ${config.title}!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit data correction application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden font-sans max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-bhoome-navy text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Edit3 className="text-bhoome-green" size={20} />
              Request Correction: {config.title}
            </h3>
            <p className="text-xs text-slate-300 font-mono mt-0.5">ULPIN: {ulpin}</p>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs text-slate-800">
          
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-200 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
              Edit Proposed Field Values
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {config.fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-slate-600 font-semibold mb-1">{f.label}</label>
                  <input
                    type={f.type || 'text'}
                    step={f.type === 'number' ? '0.01' : undefined}
                    required
                    value={formValues[f.key] ?? ''}
                    onChange={(e) => handleInputChange(f.key, e.target.value, f.type)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-bhoome-navy bg-white font-medium text-slate-800 shadow-xs"
                  />
                  <small className="text-[10px] text-slate-400 block mt-0.5 truncate">
                    Current: {String(currentValues[f.key] ?? 'N/A')}
                  </small>
                </div>
              ))}
            </div>
          </div>

          {/* Target Official Selection */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <label className="block font-bold text-slate-700">
              Send Correction Request To (Target Official):
            </label>
            <select
              value={assignedRole}
              onChange={(e) => setAssignedRole(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-bhoome-navy bg-white font-medium text-slate-800 shadow-xs"
            >
              <optgroup label="Department Official">
                <option value="Surveyor">Surveyor (Parcel GIS)</option>
                <option value="Revenue Officer">Revenue Officer (Location & RoR)</option>
                <option value="Registrar">Sub-Registrar (Registration)</option>
                <option value="Municipality Officer">Municipality Officer (Taxes & Fees)</option>
              </optgroup>
              <optgroup label="System Escalation">
                <option value="System Admin">System Admin (Planning & Escalation)</option>
              </optgroup>
            </select>
          </div>

          {/* Footer Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-bhoome-navy text-white text-xs font-bold py-2.5 rounded-lg hover:bg-slate-800 transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
            >
              <Save size={15} /> Submit Correction Application
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default DataCorrectionPanelModal;
