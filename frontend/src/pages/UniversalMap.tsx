import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import UniversalMapComponent from '../components/UniversalMapComponent';
import { Globe, Search, Layers, CheckCircle, AlertCircle, MapPin, ExternalLink, Filter, Building, UserCheck } from 'lucide-react';

const UniversalMap = () => {
  const [parcels, setParcels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [landUseFilter, setLandUseFilter] = useState('ALL');
  const [selectedParcel, setSelectedParcel] = useState<any | null>(null);

  useEffect(() => {
    const fetchUniversalParcels = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/admin/universal-parcels');
        setParcels(data);
        if (data.length > 0) {
          setSelectedParcel(data[0]);
        }
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch universal parcel map data.');
      } finally {
        setLoading(false);
      }
    };

    fetchUniversalParcels();
  }, []);

  const filteredParcels = parcels.filter((p) => {
    const matchesSearch =
      p.ulpin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.owner_reference && p.owner_reference.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.survey_plot_number && p.survey_plot_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.village_ward && p.village_ward.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesLandUse = landUseFilter === 'ALL' || p.land_use.toLowerCase().includes(landUseFilter.toLowerCase());

    return matchesSearch && matchesLandUse;
  });

  const totalArea = parcels.reduce((acc, p) => acc + (p.area_sq_m || 0), 0);
  const verifiedCount = parcels.filter((p) => p.verification_status === 'Verified').length;

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading Universal GIS Map & Parcel Data...</div>;
  if (error) return <div className="p-8 text-center text-red-600 font-medium">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto font-sans pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Globe className="text-bhoome-navy" /> Universal GIS Land Portal
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Master Spatial View: Complete multi-departmental land record coverage across all jurisdictions and citizen accounts.
          </p>
        </div>
        
        <Link
          to="/app/admin/register"
          className="px-4 py-2 bg-bhoome-navy text-white text-sm font-medium rounded-md hover:bg-slate-800 transition flex items-center gap-2 self-start md:self-auto shadow-sm"
        >
          + Register New Parcel Data
        </Link>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-medium block">Total Universal Parcels</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">{parcels.length}</span>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-medium block">Mapped Land Area</span>
          <span className="text-2xl font-extrabold text-bhoome-navy mt-1 block">{totalArea.toLocaleString()} m²</span>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-medium block">Verified Records</span>
          <span className="text-2xl font-extrabold text-emerald-600 mt-1 block">{verifiedCount}</span>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-medium block">Active Jurisdictions</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">4 Wards</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by ULPIN, Owner Ref, Plot No, or Village..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-md text-sm focus:ring-bhoome-navy focus:border-bhoome-navy"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Filter size={16} className="text-slate-500" />
          <select
            value={landUseFilter}
            onChange={(e) => setLandUseFilter(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-700 focus:ring-bhoome-navy focus:border-bhoome-navy w-full md:w-auto"
          >
            <option value="ALL">All Land Uses</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Agricultural">Agricultural</option>
            <option value="Industrial">Industrial</option>
          </select>
        </div>
      </div>

      {/* Main Map & Parcel Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Universal OpenLayers Map */}
        <div className="lg:col-span-2 h-[600px] bg-white rounded-xl shadow-sm border border-slate-200 p-2">
          <UniversalMapComponent
            parcels={filteredParcels}
            selectedUlpin={selectedParcel?.ulpin}
            onSelectParcel={(parcel) => setSelectedParcel(parcel)}
          />
        </div>

        {/* Interactive Parcel Data Inspector Panel */}
        <div className="lg:col-span-1 space-y-4">
          {selectedParcel ? (
            <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden flex flex-col h-full">
              <div className="bg-slate-900 text-white p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">Universal Parcel Inspection</span>
                    <h3 className="text-xl font-extrabold font-mono text-white mt-1">{selectedParcel.ulpin}</h3>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                    selectedParcel.verification_status === 'Verified' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                  }`}>
                    {selectedParcel.verification_status}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-2 flex items-center gap-1">
                  <MapPin size={12} className="text-bhoome-green" /> {selectedParcel.village_ward}, {selectedParcel.district}
                </p>
              </div>

              <div className="p-5 space-y-4 text-sm text-slate-700 flex-1 overflow-y-auto">
                <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-xs text-slate-400 block">Survey / Plot No.</span>
                    <span className="font-semibold text-slate-800">{selectedParcel.survey_plot_number}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Area (Sq M)</span>
                    <span className="font-semibold text-slate-800">{selectedParcel.area_sq_m} m²</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Land Use Zoning</span>
                    <span className="font-semibold text-slate-800">{selectedParcel.land_use}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Jurisdiction Code</span>
                    <span className="font-mono text-xs font-semibold text-slate-800">{selectedParcel.jurisdiction_code}</span>
                  </div>
                </div>

                <div className="space-y-2 pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Ownership & Identity</span>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1"><UserCheck size={13} /> Owner Reference:</span>
                    <span className="font-mono font-semibold text-slate-800">{selectedParcel.owner_reference}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Linked Citizen Account:</span>
                    <span className="font-mono font-semibold text-bhoome-navy">{selectedParcel.linked_citizen_reference}</span>
                  </div>
                </div>

                <div className="space-y-2 pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Departmental Statuses</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-50 p-2 rounded border border-slate-200">
                      <span className="text-slate-400 block">RoR Status</span>
                      <span className="font-semibold text-slate-800">{selectedParcel.ror_status}</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded border border-slate-200">
                      <span className="text-slate-400 block">Registration</span>
                      <span className="font-semibold text-slate-800 truncate block">{selectedParcel.registration_status}</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded border border-slate-200">
                      <span className="text-slate-400 block">Encumbrance</span>
                      <span className="font-semibold text-slate-800 truncate block">{selectedParcel.encumbrance_status}</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded border border-slate-200">
                      <span className="text-slate-400 block">Tax Clearance</span>
                      <span className={`font-semibold ${selectedParcel.property_tax_due_amount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {selectedParcel.property_tax_due_amount > 0 ? `Due: ₹${selectedParcel.property_tax_due_amount}` : 'Cleared'}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/app/parcels/${selectedParcel.ulpin}`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-bhoome-navy text-white text-xs font-semibold rounded-md hover:bg-slate-800 transition shadow-sm"
                >
                  <ExternalLink size={14} /> Open Full Unified Parcel Profile
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
              Click any mapped parcel polygon on the universal GIS map to inspect detailed departmental land records.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default UniversalMap;
