import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { PlusCircle, MapPin, CheckCircle2, ShieldAlert, KeyRound, User, FilePlus } from 'lucide-react';

const AdminRegister = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    ulpin: 'PP-NVN-SRY-000101',
    survey_plot_number: 'Plot 105, Survey 42/1',
    state: 'Karnataka',
    district: 'Navanagar',
    tehsil: 'Suryapet Tehsil',
    village_ward: 'Aarohan Ward',
    jurisdiction_code: 'PP/NVN/SRY/AAROHAN',
    area_sq_m: 520.0,
    land_use: 'Residential',
    centroid_lon: 77.5946,
    centroid_lat: 12.9716,
    owner_reference: 'CITIZEN_DEMO_0001',
    linked_citizen_reference: 'CITIZEN_DEMO_0001',
    ror_status: 'Verified',
    registration_status: 'Registered Deed',
    encumbrance_status: 'No Known Encumbrance',
    property_tax_status: 'Paid',
    property_tax_due_amount: 0.0,
    building_permission_status: 'Approved',
    noc_status: 'Issued',
    verification_status: 'Verified',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const generateRandomUlpin = () => {
    const random6 = Math.floor(100000 + Math.random() * 900000);
    setFormData((prev) => ({
      ...prev,
      ulpin: `PP-NVN-SRY-${random6}`,
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'area_sq_m' || name === 'centroid_lon' || name === 'centroid_lat' || name === 'property_tax_due_amount'
        ? parseFloat(value) || 0
        : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessMsg('');

    try {
      await api.post('/admin/parcels', formData);
      setSuccessMsg(`Successfully registered new parcel ${formData.ulpin}! Audit log recorded.`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to register land record.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto font-sans pb-12">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <FilePlus className="text-bhoome-navy" /> Register New Land Parcel
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Admin Data Entry: Add & register new parcel identities and departmental datasets into Bhoome.
          </p>
        </div>
        <Link
          to="/app/admin/map"
          className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-200 transition border border-slate-300"
        >
          View Universal Map
        </Link>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-xl mb-6 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
            <div>
              <strong className="font-bold">Registration Complete</strong>
              <p className="text-xs text-emerald-700 mt-0.5">{successMsg}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                generateRandomUlpin();
                setSuccessMsg('');
              }}
              className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded hover:bg-emerald-800 transition"
            >
              Add Another Parcel
            </button>
            <Link
              to="/app/admin/map"
              className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded hover:bg-slate-800 transition"
            >
              Open Map
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: ULPIN & Core Identity */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-base font-bold text-slate-800 mb-4 pb-2 border-b flex items-center gap-2">
            <KeyRound size={18} className="text-bhoome-navy" /> 1. ULPIN Identity & Spatial Reference
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex justify-between">
                <span>Unique Land Parcel Identification Number (ULPIN) *</span>
                <button
                  type="button"
                  onClick={generateRandomUlpin}
                  className="text-bhoome-navy hover:underline text-xs font-normal"
                >
                  Auto-Generate
                </button>
              </label>
              <input
                type="text"
                name="ulpin"
                required
                value={formData.ulpin}
                onChange={handleChange}
                placeholder="PP-NVN-SRY-000101"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-mono focus:ring-bhoome-navy focus:border-bhoome-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Survey / Plot Number *
              </label>
              <input
                type="text"
                name="survey_plot_number"
                required
                value={formData.survey_plot_number}
                onChange={handleChange}
                placeholder="Plot 105, Survey 42/1"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-bhoome-navy focus:border-bhoome-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Land Area (Sq. Meters) *
              </label>
              <input
                type="number"
                name="area_sq_m"
                step="0.1"
                required
                value={formData.area_sq_m}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-bhoome-navy focus:border-bhoome-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Land Use Category *
              </label>
              <select
                name="land_use"
                value={formData.land_use}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-bhoome-navy focus:border-bhoome-navy"
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Agricultural">Agricultural</option>
                <option value="Industrial">Industrial</option>
                <option value="Special Public Zone">Special Public Zone</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Jurisdiction & Location */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-base font-bold text-slate-800 mb-4 pb-2 border-b flex items-center gap-2">
            <MapPin size={18} className="text-bhoome-navy" /> 2. Jurisdiction & Location Hierarchy
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tehsil</label>
              <input
                type="text"
                name="tehsil"
                value={formData.tehsil}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Ward</label>
              <input
                type="text"
                name="village_ward"
                value={formData.village_ward}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jurisdiction Code</label>
              <input
                type="text"
                name="jurisdiction_code"
                value={formData.jurisdiction_code}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Verification Status</label>
              <select
                name="verification_status"
                value={formData.verification_status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="Verified">Verified</option>
                <option value="Pending Review">Pending Review</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Ownership & Departmental Statuses */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-base font-bold text-slate-800 mb-4 pb-2 border-b flex items-center gap-2">
            <User size={18} className="text-bhoome-navy" /> 3. Ownership & Departmental Clearance Data
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Reference Name / ID *</label>
              <input
                type="text"
                name="owner_reference"
                required
                value={formData.owner_reference}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Linked Citizen Account Username *</label>
              <input
                type="text"
                name="linked_citizen_reference"
                required
                value={formData.linked_citizen_reference}
                onChange={handleChange}
                placeholder="CITIZEN_DEMO_0001"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">RoR Record Status</label>
              <select
                name="ror_status"
                value={formData.ror_status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="Verified">Verified</option>
                <option value="Under Mutation">Under Mutation</option>
                <option value="Disputed">Disputed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Registration Status</label>
              <input
                type="text"
                name="registration_status"
                value={formData.registration_status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Property Tax Status</label>
              <select
                name="property_tax_status"
                value={formData.property_tax_status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="Paid">Paid (No Dues)</option>
                <option value="Due">Due (Pending Dues)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Building Permission</label>
              <input
                type="text"
                name="building_permission_status"
                value={formData.building_permission_status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end gap-4">
          <Link
            to="/app/admin/map"
            className="px-5 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-md hover:bg-slate-200 transition text-sm border border-slate-300"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-bhoome-navy text-white font-medium rounded-md hover:bg-slate-800 transition text-sm shadow-sm flex items-center gap-2 disabled:opacity-50"
          >
            <PlusCircle size={16} />
            {submitting ? 'Registering Parcel Data...' : 'Register Parcel Data'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminRegister;
