import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  Map as MapIcon, 
  ShieldAlert, 
  Building, 
  Layers, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  ChevronUp,
  History,
  FileCheck
} from 'lucide-react';
import { APP_NAME } from '../constants/branding';

const Dashboard = () => {
  const { user } = useAuth();
  const [parcels, setParcels] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'properties' | 'applications'>('properties');
  const [expandedAppId, setExpandedAppId] = useState<number | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [{ data: parcelData }, { data: appData }] = await Promise.all([
          api.get('/parcels').catch(() => ({ data: [] })),
          api.get('/applications/my-applications').catch(() => ({ data: [] }))
        ]);
        setParcels(parcelData || []);
        setApplications(appData || []);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const toggleExpand = (id: number) => {
    setExpandedAppId(expandedAppId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500 font-medium font-sans">
        <Building className="h-8 w-8 text-bhoome-navy animate-bounce mx-auto mb-2" />
        <p>Loading {APP_NAME} dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto font-sans pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            Welcome, {user?.username}
          </h1>
          <p className="text-slate-500 text-sm mt-1 flex items-center gap-2">
            <ShieldAlert size={16} className="text-bhoome-green" /> {APP_NAME} Portal Role: <span className="font-bold text-slate-800">{user?.role}</span>
          </p>
        </div>

        {/* Dynamic Summary Cards */}
        <div className="flex gap-3">
          <div className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-200 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Layers size={20} />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-semibold block uppercase tracking-wider">
                {user?.role === 'Citizen' ? 'Linked Land Portfolio' : 'Jurisdiction Scope'}
              </span>
              <span className="text-lg font-black text-slate-900 font-mono">
                {parcels.length} {parcels.length === 1 ? 'Property' : 'Properties'}
              </span>
            </div>
          </div>

          {user?.role === 'Citizen' && (
            <div className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-200 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                <History size={20} />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 font-semibold block uppercase tracking-wider">
                  Submitted Requests
                </span>
                <span className="text-lg font-black text-slate-900 font-mono">
                  {applications.length} {applications.length === 1 ? 'Request' : 'Requests'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs for Citizen */}
      {user?.role === 'Citizen' && (
        <div className="flex border-b border-slate-200 mb-6 text-sm font-bold">
          <button
            onClick={() => setActiveTab('properties')}
            className={`pb-3 px-4 border-b-2 transition flex items-center gap-2 ${
              activeTab === 'properties'
                ? 'border-bhoome-navy text-bhoome-navy font-black'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers size={16} /> Linked Properties ({parcels.length})
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`pb-3 px-4 border-b-2 transition flex items-center gap-2 ${
              activeTab === 'applications'
                ? 'border-bhoome-navy text-bhoome-navy font-black'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileCheck size={16} /> Application History / Requests ({applications.length})
          </button>
        </div>
      )}

      {/* TAB 1: LINKED PROPERTIES */}
      {activeTab === 'properties' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FileText size={18} className="text-bhoome-navy" /> {user?.role === 'Citizen' ? 'Your Linked Land Parcels' : 'Parcels in Jurisdiction'}
            </h2>
            <span className="text-xs font-semibold text-slate-500 bg-slate-200/70 px-2.5 py-1 rounded-full font-mono">
              Count: {parcels.length}
            </span>
          </div>
          
          {parcels.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-medium">No land parcels linked to this account.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">ULPIN</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Verification Status</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Administrative Location</th>
                    <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {parcels.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-900">{p.ulpin}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2.5 py-0.5 inline-flex text-xs font-bold rounded-full border ${
                          p.verification_status === 'Verified' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {p.verification_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                        {p.village_ward}, {p.district}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Link to={`/app/parcels/${p.ulpin}`} className="inline-flex items-center gap-1.5 text-bhoome-navy hover:text-slate-800 font-bold bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-xs transition">
                          View Details <MapIcon size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CITIZEN APPLICATION HISTORY */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <History size={18} className="text-bhoome-navy" /> Submitted Correction Applications
            </h2>
            <span className="text-xs font-semibold text-slate-500 bg-slate-200/70 px-2.5 py-1 rounded-full font-mono">
              Total: {applications.length}
            </span>
          </div>

          {applications.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-medium">
              No data correction applications submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">App ID</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">ULPIN</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Data Type</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Assigned Official</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Details</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {applications.map((app) => (
                    <React.Fragment key={app.id}>
                      <tr className="hover:bg-slate-50/80 transition cursor-pointer" onClick={() => toggleExpand(app.id)}>
                        <td className="px-6 py-4 text-sm font-bold font-mono text-slate-900">#{app.id}</td>
                        <td className="px-6 py-4 text-sm font-mono font-semibold text-slate-800">{app.ulpin}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200 uppercase">
                            {app.source_panel}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 font-medium">{app.assigned_role}</td>
                        <td className="px-6 py-4 text-sm">
                          {app.status === 'pending' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1 w-fit">
                              <Clock size={12} className="text-amber-600 animate-spin" /> Pending Review
                            </span>
                          )}
                          {app.status === 'approved' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold flex items-center gap-1 w-fit">
                              <CheckCircle2 size={12} className="text-emerald-600" /> Approved ✓
                            </span>
                          )}
                          {app.status === 'rejected' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-900 border border-red-200 text-xs font-bold flex items-center gap-1 w-fit">
                              <XCircle size={12} className="text-red-600" /> Rejected ✕
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-xs font-mono text-slate-500">
                          {app.created_at ? new Date(app.created_at).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-right text-sm">
                          <button className="text-slate-500 hover:text-slate-800 p-1">
                            {expandedAppId === app.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Detail Row */}
                      {expandedAppId === app.id && (
                        <tr className="bg-slate-50 border-t border-b border-slate-200">
                          <td colSpan={7} className="px-8 py-4 text-xs text-slate-700 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-bold text-slate-800 uppercase tracking-wider mb-2">Proposed Values (Submitted):</h4>
                                <pre className="bg-white p-3 rounded border border-slate-200 font-mono text-[11px] overflow-x-auto text-slate-800">
                                  {formatJson(app.proposed_values)}
                                </pre>
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-800 uppercase tracking-wider mb-2">Review Information:</h4>
                                <div className="bg-white p-3 rounded border border-slate-200 space-y-1.5">
                                  <p><strong>Reviewed By:</strong> {app.reviewed_by || 'Awaiting Review'}</p>
                                  <p><strong>Reviewed Date:</strong> {app.reviewed_at ? new Date(app.reviewed_at).toLocaleString() : 'N/A'}</p>
                                  {app.review_notes && (
                                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-900">
                                      <strong>Rejection Reason / Notes:</strong> {app.review_notes}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function formatJson(jsonStr: string) {
  try {
    return JSON.stringify(JSON.parse(jsonStr), null, 2);
  } catch {
    return jsonStr;
  }
}

export default Dashboard;
