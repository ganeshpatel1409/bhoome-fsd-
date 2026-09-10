import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Building, 
  MapPin, 
  FileText, 
  ShieldCheck, 
  Layers, 
  Receipt, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Database,
  Edit3,
  Clock,
  Save,
  RotateCcw
} from 'lucide-react';
import api from '../utils/api';
import MapComponent from '../components/Map';
import { useAuth } from '../context/AuthContext';
import DataCorrectionPanelModal from '../components/DataCorrectionPanelModal';

interface DepartmentSection<T> {
  status: 'available' | 'not_found' | 'unavailable';
  message?: string;
  data?: T;
}

interface UnifiedProfile {
  ulpin: string;
  location: DepartmentSection<any>;
  parcel: DepartmentSection<any>;
  planning: DepartmentSection<any>;
  ror: DepartmentSection<any>;
  registration: DepartmentSection<any>;
  tax: DepartmentSection<any>;
}

const ParcelDetails = () => {
  const { ulpin } = useParams();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<UnifiedProfile | null>(null);
  const [applications, setApplications] = useState<any[]>([]);

  // Active panel edit modal state
  const [activeEditPanel, setActiveEditPanel] = useState<string | null>(null);

  // Correction form state (General discrepancy notice)
  const [correctionDesc, setCorrectionDesc] = useState('');
  const [targetOfficial, setTargetOfficial] = useState('Revenue Officer');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchLandStackProfile = async () => {
    if (!ulpin) return;
    setLoading(true);
    setError('');

    try {
      // Fetch Unified Profile assembled from 6 independent departmental APIs by Land Stack Interoperability Gateway
      const { data } = await api.get(`/parcels/unified/${ulpin}`);
      setProfile(data);

      // Fetch active applications for this parcel
      try {
        const { data: appList } = await api.get(`/applications/parcel/${ulpin}`);
        setApplications(appList || []);
      } catch (appErr) {
        console.warn("Could not fetch applications for parcel:", appErr);
      }

    } catch (err: any) {
      console.error('Error fetching Land Stack unified profile:', err);
      try {
        const { data } = await api.get(`/api/v1/parcels/unified/${ulpin}`);
        setProfile(data);
      } catch (fallbackErr) {
        setError(err.response?.data?.detail || 'Failed to connect to Land Stack Interoperability API Gateway.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLandStackProfile();
  }, [ulpin]);

  const handleCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ulpin) return;
    setSubmitting(true);
    setMsg('');

    try {
      await api.post('/workflows/create-discrepancy', {
        ulpin,
        description: correctionDesc,
        assigned_role: targetOfficial
      });
      setMsg(`Discrepancy notice routed to ${targetOfficial} successfully!`);
      setCorrectionDesc('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to submit discrepancy notice');
    } finally {
      setSubmitting(false);
    }
  };

  const getPendingApp = (panelKey: string) => {
    return applications.find(a => a.source_panel === panelKey && a.status === 'pending');
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500 font-medium font-sans">
        <Building className="h-10 w-10 text-bhoome-navy animate-bounce mx-auto mb-3" />
        <p className="text-lg font-bold text-slate-800">Land Stack Interoperability Layer</p>
        <p className="text-sm text-slate-500 mt-1">Aggregating 6 independent departmental APIs via ULPIN key...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-8 text-center text-red-600 font-medium font-sans">
        <XCircle className="h-10 w-10 text-red-500 mx-auto mb-2" />
        <p className="text-lg font-bold">{error || 'Unified profile could not be loaded.'}</p>
      </div>
    );
  }

  // Extract individual departmental section payloads
  const loc = profile.location?.data;
  const par = profile.parcel?.data;
  const plan = profile.planning?.data;
  const ror = profile.ror?.data;
  const reg = profile.registration?.data;
  const tax = profile.tax?.data;

  // Status badge helper
  const renderStatusBadge = (sec: DepartmentSection<any>) => {
    if (sec.status === 'available') {
      return (
        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
          <CheckCircle size={12} /> Available
        </span>
      );
    }
    if (sec.status === 'not_found') {
      return (
        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
          <AlertTriangle size={12} /> Record Not Found
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
        <XCircle size={12} /> Service Unavailable
      </span>
    );
  };

  const getPanelCurrentValues = (panelKey: string): Record<string, any> => {
    switch (panelKey) {
      case 'parcel':
        return {
          survey_plot_no: par?.survey_plot_no || '',
          area_sq_m: par?.area_sq_m || 0,
          area_hectare: par?.area_hectare || roundHectares(par?.area_sq_m || 0),
          centroid_lat: par?.centroid_lat || 0,
          centroid_lng: par?.centroid_lng || 0,
          geometry_quality: par?.geometry_quality || 'Standard GIS',
        };
      case 'location':
        return {
          state_name: loc?.state || '',
          district_name: loc?.district || '',
          tehsil_name: loc?.tehsil || '',
          village_ward_name: loc?.village || '',
          location_record_ref: loc?.location_record_id || '',
          census_village_code: loc?.census_style_village_code || '',
        };
      case 'planning':
        return {
          current_land_use: plan?.current_land_use || '',
          land_use_code: plan?.land_use_code || '',
          zoning_status: plan?.zoning_status || '',
          building_permission_status: plan?.building_permission_status || '',
          building_permission_ref: plan?.permission_reference || '',
          max_permitted_floors: plan?.max_permitted_floors || 0,
        };
      case 'ror':
        return {
          ror_status: ror?.ror_status || '',
          ror_reference: ror?.ror_reference || '',
          noc_status: ror?.noc_status || '',
          noc_reference: ror?.noc_reference || '',
          property_tags: ror?.property_tags || '',
        };
      case 'registration':
        return {
          owner_display_name: reg?.owner_display_name || '',
          owner_reference: reg?.owner_reference || '',
          registration_status: reg?.registration_status || '',
          registration_reference: reg?.registration_reference || '',
          registration_date: reg?.registration_date || '',
          mortgage_status: reg?.mortgage_status || '',
        };
      case 'municipal_tax':
        return {
          property_tax_inr: tax?.property_tax_inr || 0,
          land_tax_inr: tax?.land_tax_inr || 0,
          water_tax_inr: tax?.water_tax_inr || 0,
          sanitation_cess_inr: tax?.sanitation_cess_inr || 0,
          development_cess_inr: tax?.development_cess_inr || 0,
          outstanding_arrears_inr: tax?.outstanding_arrears_inr || 0,
        };
      default:
        return {};
    }
  };

  return (
    <div className="max-w-7xl mx-auto font-sans pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              ULPIN: {ulpin}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-bhoome-navy text-white">
              SIH26014 Land Stack
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-1.5 flex items-center gap-1.5">
            <span>Interoperability Layer: Assembled from 6 independent departmental APIs linked by common ULPIN.</span>
          </p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={fetchLandStackProfile}
            className="px-3 py-1.5 rounded-lg bg-white text-slate-700 hover:bg-slate-100 text-xs font-bold transition flex items-center gap-1.5 border border-slate-200 shadow-xs"
            title="Fetch Fresh Data from Land Stack API Gateway"
          >
            <RotateCcw size={14} className="text-bhoome-navy" /> Refresh Data
          </button>
          <div className={`px-4 py-1.5 rounded-full font-bold text-sm ${
            ror?.ror_status === 'Active' || ror?.ror_status === 'Verified' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
          }`}>
            RoR: {ror?.ror_status || 'Verified'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: 6 Independent Departmental Cards */}
        <div className="lg:col-span-2 space-y-6">

          {/* 1. Parcel Geometry & Area (Department 2) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4 border-b pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Layers size={18} className="text-bhoome-navy" /> Parcel & Cadastral Details
                </h2>
                <span className="text-xs text-slate-400 font-mono">Source: {par?.data_source || 'Synthetic Parcel GIS API'}</span>
              </div>
              <div className="flex items-center gap-3">
                {renderStatusBadge(profile.parcel)}
                {user?.role === 'Citizen' && !getPendingApp('parcel') && (
                  <button
                    type="button"
                    onClick={() => setActiveEditPanel('parcel')}
                    className="px-3 py-1 rounded-lg bg-bhoome-navy text-white text-xs font-semibold hover:bg-slate-800 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Edit3 size={13} /> Edit / Request Correction
                  </button>
                )}
              </div>
            </div>

            {getPendingApp('parcel') && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-lg text-xs font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-600 animate-spin" />
                  <span>Correction request pending review (Assigned to: <strong className="underline font-bold">{getPendingApp('parcel')?.assigned_role}</strong>)</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 uppercase font-bold text-[10px] tracking-wider">
                  Pending Review
                </span>
              </div>
            )}

            {profile.parcel.status === 'available' && par ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Parcel ID</span>
                  <span className="font-semibold text-slate-900 font-mono">{par.parcel_id || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Survey / Plot No</span>
                  <span className="font-semibold text-slate-900">{par.survey_plot_no || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Area (Sq Meters)</span>
                  <span className="font-semibold text-slate-900">{par.area_sq_m} m²</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Area (Hectares)</span>
                  <span className="font-semibold text-slate-900">{par.area_hectare || roundHectares(par.area_sq_m)} ha</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Centroid (Lat, Lng)</span>
                  <span className="font-semibold text-slate-900 font-mono text-xs">{par.centroid_lat}, {par.centroid_lng}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Geometry Quality</span>
                  <span className="font-medium text-slate-700 text-xs">{par.geometry_quality || 'Standard GIS'}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No CAD / GIS data returned for this ULPIN.</p>
            )}
          </div>

          {/* 2. Location Hierarchy (Department 1) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4 border-b pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <MapPin size={18} className="text-bhoome-navy" /> Administrative & Location Hierarchy
                </h2>
                <span className="text-xs text-slate-400 font-mono">Source: {loc?.data_source || 'Synthetic Location Hierarchy API'}</span>
              </div>
              <div className="flex items-center gap-3">
                {renderStatusBadge(profile.location)}
                {user?.role === 'Citizen' && !getPendingApp('location') && (
                  <button
                    type="button"
                    onClick={() => setActiveEditPanel('location')}
                    className="px-3 py-1 rounded-lg bg-bhoome-navy text-white text-xs font-semibold hover:bg-slate-800 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Edit3 size={13} /> Edit / Request Correction
                  </button>
                )}
              </div>
            </div>

            {getPendingApp('location') && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-lg text-xs font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-600 animate-spin" />
                  <span>Correction request pending review (Assigned to: <strong className="underline font-bold">{getPendingApp('location')?.assigned_role}</strong>)</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 uppercase font-bold text-[10px] tracking-wider">
                  Pending Review
                </span>
              </div>
            )}

            {profile.location.status === 'available' && loc ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">State</span>
                  <span className="font-semibold text-slate-900">{loc.state} ({loc.state_code})</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">District</span>
                  <span className="font-semibold text-slate-900">{loc.district} ({loc.district_code})</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Tehsil</span>
                  <span className="font-semibold text-slate-900">{loc.tehsil} ({loc.tehsil_code})</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Village / Ward</span>
                  <span className="font-semibold text-slate-900">{loc.village} ({loc.village_code})</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Location Record Ref</span>
                  <span className="font-semibold text-slate-900 font-mono text-xs">{loc.location_record_id}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Census Village Code</span>
                  <span className="font-semibold text-slate-900 font-mono text-xs">{loc.census_style_village_code}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No administrative location data returned for this ULPIN.</p>
            )}
          </div>

          {/* 3. Land Use & Building Permission (Department 3) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4 border-b pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Building size={18} className="text-bhoome-navy" /> Land Use & Planning Permissions
                </h2>
                <span className="text-xs text-slate-400 font-mono">Source: {plan?.data_source || 'Synthetic Planning Department API'}</span>
              </div>
              <div className="flex items-center gap-3">
                {renderStatusBadge(profile.planning)}
                {user?.role === 'Citizen' && !getPendingApp('planning') && (
                  <button
                    type="button"
                    onClick={() => setActiveEditPanel('planning')}
                    className="px-3 py-1 rounded-lg bg-bhoome-navy text-white text-xs font-semibold hover:bg-slate-800 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Edit3 size={13} /> Edit / Request Correction
                  </button>
                )}
              </div>
            </div>

            {getPendingApp('planning') && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-lg text-xs font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-600 animate-spin" />
                  <span>Correction request pending review (Assigned to: <strong className="underline font-bold">{getPendingApp('planning')?.assigned_role}</strong>)</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 uppercase font-bold text-[10px] tracking-wider">
                  Pending Review
                </span>
              </div>
            )}

            {profile.planning.status === 'available' && plan ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Current Land Use</span>
                  <span className="font-semibold text-slate-900">{plan.current_land_use}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Land Use Code</span>
                  <span className="font-semibold text-slate-900 font-mono text-xs">{plan.land_use_code}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Zoning Status</span>
                  <span className="font-semibold text-slate-900">{plan.zoning_status}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Building Permission</span>
                  <span className={`font-bold ${plan.building_permission_status === 'Approved' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {plan.building_permission_status}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Permission Reference</span>
                  <span className="font-mono text-xs text-slate-800">{plan.permission_reference || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Max Permitted Floors</span>
                  <span className="font-bold text-slate-900">{plan.max_permitted_floors} Floors</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No planning permission record returned for this ULPIN.</p>
            )}
          </div>

          {/* 4. Record of Rights (RoR) & NOC (Department 4) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4 border-b pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <ShieldCheck size={18} className="text-bhoome-navy" /> Record of Rights (RoR) & NOC
                </h2>
                <span className="text-xs text-slate-400 font-mono">Source: {ror?.data_source || 'Synthetic Land Records API'}</span>
              </div>
              <div className="flex items-center gap-3">
                {renderStatusBadge(profile.ror)}
                {user?.role === 'Citizen' && !getPendingApp('ror') && (
                  <button
                    type="button"
                    onClick={() => setActiveEditPanel('ror')}
                    className="px-3 py-1 rounded-lg bg-bhoome-navy text-white text-xs font-semibold hover:bg-slate-800 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Edit3 size={13} /> Edit / Request Correction
                  </button>
                )}
              </div>
            </div>

            {getPendingApp('ror') && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-lg text-xs font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-600 animate-spin" />
                  <span>Correction request pending review (Assigned to: <strong className="underline font-bold">{getPendingApp('ror')?.assigned_role}</strong>)</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 uppercase font-bold text-[10px] tracking-wider">
                  Pending Review
                </span>
              </div>
            )}

            {profile.ror.status === 'available' && ror ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">RoR Record Status</span>
                  <span className="font-bold text-emerald-700">{ror.ror_status}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">RoR Reference</span>
                  <span className="font-mono text-xs text-slate-800">{ror.ror_reference}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">NOC Clearances</span>
                  <span className="font-semibold text-slate-900">{ror.noc_status}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Property Tags</span>
                  <span className="font-mono text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{ror.property_tags}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">NOC Reference</span>
                  <span className="font-mono text-xs text-slate-800">{ror.noc_reference}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Last Record Update</span>
                  <span className="font-mono text-xs text-slate-800">{ror.last_record_update}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No RoR land record returned.</p>
            )}
          </div>

          {/* 5. Registration, Mortgage & Ownership (Department 5) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4 border-b pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <FileText size={18} className="text-bhoome-navy" /> Registration, Mortgage & Ownership
                </h2>
                <span className="text-xs text-slate-400 font-mono">Source: {reg?.data_source || 'Synthetic Registration API'}</span>
              </div>
              <div className="flex items-center gap-3">
                {renderStatusBadge(profile.registration)}
                {user?.role === 'Citizen' && !getPendingApp('registration') && (
                  <button
                    type="button"
                    onClick={() => setActiveEditPanel('registration')}
                    className="px-3 py-1 rounded-lg bg-bhoome-navy text-white text-xs font-semibold hover:bg-slate-800 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Edit3 size={13} /> Edit / Request Correction
                  </button>
                )}
              </div>
            </div>

            {getPendingApp('registration') && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-lg text-xs font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-600 animate-spin" />
                  <span>Correction request pending review (Assigned to: <strong className="underline font-bold">{getPendingApp('registration')?.assigned_role}</strong>)</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 uppercase font-bold text-[10px] tracking-wider">
                  Pending Review
                </span>
              </div>
            )}

            {profile.registration.status === 'available' && reg ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Registered Owner</span>
                  <span className="font-bold text-slate-900">{reg.owner_display_name}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Owner Reference ID</span>
                  <span className="font-mono text-xs text-slate-800">{reg.owner_reference}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Registration Status</span>
                  <span className="font-semibold text-emerald-700">{reg.registration_status}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Deed Reference</span>
                  <span className="font-mono text-xs text-slate-800">{reg.registration_reference}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Registration Date</span>
                  <span className="font-mono text-xs text-slate-800">{reg.registration_date}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Mortgage Encumbrance</span>
                  <span className="font-semibold text-slate-900">{reg.mortgage_status}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No registration deed record returned.</p>
            )}
          </div>

          {/* 6. Land Applied Taxes (Department 6) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4 border-b pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Receipt size={18} className="text-bhoome-navy" /> Municipal Land & Property Taxes
                </h2>
                <span className="text-xs text-slate-400 font-mono">Source: {tax?.data_source || 'Synthetic Municipal Tax API'}</span>
              </div>
              
              <div className="flex items-center gap-3">
                {renderStatusBadge(profile.tax)}
                {user?.role === 'Citizen' && !getPendingApp('municipal_tax') && (
                  <button
                    type="button"
                    onClick={() => setActiveEditPanel('municipal_tax')}
                    className="px-3 py-1 rounded-lg bg-bhoome-navy text-white text-xs font-semibold hover:bg-slate-800 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Edit3 size={13} /> Edit / Request Correction
                  </button>
                )}
              </div>
            </div>

            {/* Pending Status Banner if Application Unresolved */}
            {getPendingApp('municipal_tax') && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-lg text-xs font-semibold flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-600 animate-spin" />
                  <span>Correction request pending review (Assigned to: <strong className="underline font-bold">{getPendingApp('municipal_tax')?.assigned_role}</strong>)</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 uppercase font-bold text-[10px] tracking-wider">
                  Pending Review
                </span>
              </div>
            )}

            {profile.tax.status === 'available' && tax ? (
              <div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-xs text-slate-500 block">Assessment FY</span>
                    <span className="font-bold text-slate-900">{tax.assessment_year}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Payment Status</span>
                    <span className={`font-bold ${tax.payment_status === 'Paid' ? 'text-emerald-700' : 'text-red-600'}`}>
                      {tax.payment_status}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Due Date</span>
                    <span className="font-mono text-xs text-slate-800">{tax.due_date}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Total Due (INR)</span>
                    <span className="font-bold text-slate-900 font-mono">₹ {tax.total_due_inr}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-700">
                  <div className="bg-white p-2.5 rounded border border-slate-200 shadow-xs">
                    <span className="text-slate-500 block text-[11px]">Property Tax</span>
                    <span className="font-mono font-bold text-slate-900">₹ {tax.property_tax_inr}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-slate-200 shadow-xs">
                    <span className="text-slate-500 block text-[11px]">Land Tax</span>
                    <span className="font-mono font-bold text-slate-900">₹ {tax.land_tax_inr}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-slate-200 shadow-xs">
                    <span className="text-slate-500 block text-[11px]">Water Tax</span>
                    <span className="font-mono font-bold text-slate-900">₹ {tax.water_tax_inr}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-slate-200 shadow-xs">
                    <span className="text-slate-500 block text-[11px]">Sanitation Cess</span>
                    <span className="font-mono font-bold text-slate-900">₹ {tax.sanitation_cess_inr}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-slate-200 shadow-xs">
                    <span className="text-slate-500 block text-[11px]">Development Cess</span>
                    <span className="font-mono font-bold text-slate-900">₹ {tax.development_cess_inr}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-slate-200 shadow-xs">
                    <span className="text-slate-500 block text-[11px]">Arrears</span>
                    <span className="font-mono font-bold text-slate-900">₹ {tax.outstanding_arrears_inr}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No municipal tax record returned.</p>
            )}
          </div>

          {/* Citizen General Discrepancy Notice */}
          {user?.role === 'Citizen' && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-bhoome-navy">
              <h2 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                <FileText size={18} className="text-bhoome-navy" /> General Land Discrepancy Notice
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                File a general discrepancy notice for ULPIN <span className="font-mono font-semibold text-slate-700">{ulpin}</span>.
              </p>
              <form onSubmit={handleCorrection}>
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Official / Department:
                  </label>
                  <select
                    value={targetOfficial}
                    onChange={(e) => setTargetOfficial(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-bhoome-navy bg-slate-50 font-medium text-slate-800 shadow-sm"
                  >
                    <option value="Revenue Officer">Revenue Officer</option>
                    <option value="Registrar">Sub-Registrar</option>
                    <option value="Municipality Officer">Municipality Officer</option>
                    <option value="System Admin">System Admin</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Discrepancy Description:
                  </label>
                  <textarea 
                    required
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-bhoome-navy shadow-sm"
                    rows={3}
                    placeholder="Describe general discrepancy in land records or owner details..."
                    value={correctionDesc}
                    onChange={(e) => setCorrectionDesc(e.target.value)}
                  />
                </div>

                <button 
                  disabled={submitting}
                  className="w-full bg-bhoome-navy text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-slate-800 transition shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : `Submit Notice to ${targetOfficial}`}
                </button>
                {msg && <p className="text-xs mt-3 text-emerald-700 font-bold bg-emerald-50 p-2.5 rounded border border-emerald-200">{msg}</p>}
              </form>
            </div>
          )}

        </div>

        {/* Right Column: GIS Map Component */}
        <div className="lg:col-span-1 h-[500px] lg:h-auto min-h-[450px]">
          <div className="sticky top-6">
            <h2 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <Layers size={16} className="text-bhoome-green" /> GIS Cadastral Layer
            </h2>
            <MapComponent ulpin={ulpin} />
          </div>
        </div>
      </div>

      {/* Dynamic Modal for Editing Data Panels */}
      {activeEditPanel && (
        <DataCorrectionPanelModal
          isOpen={!!activeEditPanel}
          onClose={() => setActiveEditPanel(null)}
          ulpin={ulpin || ''}
          sourcePanel={activeEditPanel}
          currentValues={getPanelCurrentValues(activeEditPanel)}
          onSuccess={fetchLandStackProfile}
        />
      )}
    </div>
  );
};

// Utility function to round hectares
function roundHectares(sqm: number) {
  if (!sqm) return '0.0000';
  return (sqm / 10000.0).toFixed(4);
}

export default ParcelDetails;
