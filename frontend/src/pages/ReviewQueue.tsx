import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  Check, 
  X, 
  FileText, 
  ShieldAlert, 
  ArrowRight, 
  Clock, 
  Lock, 
  CheckCircle2, 
  XCircle,
  Eye,
  RefreshCw,
  History,
  BarChart3,
  Filter
} from 'lucide-react';

const PANEL_ROLE_MAP: Record<string, string> = {
  municipal_tax: 'Municipality Officer',
  ror: 'Revenue Officer',
  registration: 'Registrar',
  planning: 'System Admin',
  location: 'Revenue Officer',
  parcel: 'Surveyor'
};

const ReviewQueue = () => {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [reviewedApps, setReviewedApps] = useState<any[]>([]);
  const [stats, setStats] = useState<{ total_processed: number; approved: number; rejected: number; approval_rate: number } | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState<'applications' | 'history' | 'workflows'>('applications');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'approved' | 'rejected'>('all');

  // Modal State for Application Review
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [reassignRole, setReassignRole] = useState('Municipality Officer');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [{ data: wfData }, { data: appData }, { data: revData }, { data: statsData }] = await Promise.all([
        api.get('/workflows/review-queue').catch(() => ({ data: [] })),
        api.get('/applications/review-queue').catch(() => ({ data: [] })),
        api.get('/applications/reviewed').catch(() => ({ data: [] })),
        api.get('/applications/stats').catch(() => ({ data: null }))
      ]);
      setWorkflows(wfData || []);
      setApplications(appData || []);
      setReviewedApps(revData || []);
      setStats(statsData || null);
    } catch (error) {
      console.error("Error loading review queue data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleWorkflowAction = async (id: number, action: 'approve' | 'reject') => {
    try {
      await api.post(`/workflows/${id}/${action}`);
      await fetchAllData();
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Action failed');
    }
  };

  const handleApproveApplication = async (id: number) => {
    setSubmittingAction(true);
    try {
      await api.post(`/applications/${id}/approve`);
      alert("Application approved successfully! Underlying dataset updated.");
      setSelectedApp(null);
      await fetchAllData();
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Approval failed');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleRejectApplication = async (id: number) => {
    if (!reviewNotes.trim()) {
      alert("Review notes explaining the rejection reason are required.");
      return;
    }
    setSubmittingAction(true);
    try {
      await api.post(`/applications/${id}/reject`, { review_notes: reviewNotes });
      alert("Application rejected.");
      setSelectedApp(null);
      setReviewNotes('');
      await fetchAllData();
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Rejection failed');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleReassignApplication = async (id: number) => {
    setSubmittingAction(true);
    try {
      await api.post(`/applications/${id}/reassign`, { new_assigned_role: reassignRole });
      alert(`Application reassigned to ${reassignRole}.`);
      setSelectedApp(null);
      await fetchAllData();
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Reassignment failed');
    } finally {
      setSubmittingAction(false);
    }
  };

  const isRoleOwnerOfPanel = (userRole?: string, panelKey?: string) => {
    if (!userRole || !panelKey) return false;
    const expected = PANEL_ROLE_MAP[panelKey];
    if (!expected) return false;
    if (userRole === expected) return true;
    if (expected === 'Registrar' && (userRole === 'Registrar' || userRole === 'Sub-Registrar')) return true;
    return false;
  };

  const filteredHistory = reviewedApps.filter(a => {
    if (historyFilter === 'all') return true;
    return a.status === historyFilter;
  });

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500 font-medium">
        <RefreshCw className="h-8 w-8 text-bhoome-navy animate-spin mx-auto mb-2" />
        <p>Loading officer review queue...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto font-sans pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2.5 tracking-tight">
            <FileText className="text-bhoome-navy" /> Officer Review Queue
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Role-Based Data-Correction Applications & Discrepancy Workflow Cases
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-3 py-2 rounded-lg transition ${
              activeTab === 'applications' ? 'bg-white text-bhoome-navy shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending ({applications.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1 ${
              activeTab === 'history' ? 'bg-white text-bhoome-navy shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History size={13} /> Review History ({reviewedApps.length})
          </button>
          <button
            onClick={() => setActiveTab('workflows')}
            className={`px-3 py-2 rounded-lg transition ${
              activeTab === 'workflows' ? 'bg-white text-bhoome-navy shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Discrepancy Cases ({workflows.length})
          </button>
        </div>
      </div>

      {/* TAB 1: PENDING DATA CORRECTION APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {applications.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-medium">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2 opacity-80" />
              <p className="text-lg font-bold text-slate-700">All clear!</p>
              <p className="text-sm text-slate-500">No pending data-correction applications assigned to {user?.role}.</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">App ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">ULPIN</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Source Panel</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Owning Role</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Citizen</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {applications.map((app) => {
                  const owningRole = PANEL_ROLE_MAP[app.source_panel] || 'Owning Department';
                  const isOwner = isRoleOwnerOfPanel(user?.role, app.source_panel);

                  return (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4 text-sm text-slate-900 font-bold font-mono">#{app.id}</td>
                      <td className="px-6 py-4 text-sm font-mono font-semibold text-slate-800">{app.ulpin}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200 uppercase">
                          {app.source_panel}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          isOwner ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {owningRole}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 font-medium">{app.citizen_id}</td>
                      <td className="px-6 py-4 text-right text-sm font-medium">
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setReassignRole('Municipality Officer');
                            setReviewNotes('');
                          }}
                          className="inline-flex items-center gap-1.5 bg-bhoome-navy text-white hover:bg-slate-800 px-3.5 py-1.5 rounded-lg text-xs font-bold transition shadow-xs"
                        >
                          <Eye size={14} /> Inspect & Act
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 2: OFFICER REVIEW HISTORY & ANALYTICS */}
      {activeTab === 'history' && (
        <div className="space-y-6">

          {/* Summary Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
                <div className="p-3 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 font-semibold block uppercase tracking-wider">Total Processed</span>
                  <span className="text-xl font-black text-slate-900 font-mono">{stats.total_processed}</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
                <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 font-semibold block uppercase tracking-wider">Approved</span>
                  <span className="text-xl font-black text-slate-900 font-mono">{stats.approved}</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
                <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200">
                  <XCircle size={20} />
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 font-semibold block uppercase tracking-wider">Rejected</span>
                  <span className="text-xl font-black text-slate-900 font-mono">{stats.rejected}</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
                <div className="p-3 rounded-lg bg-purple-50 text-purple-700 border border-purple-200">
                  <ShieldAlert size={20} />
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 font-semibold block uppercase tracking-wider">Approval Rate</span>
                  <span className="text-xl font-black text-slate-900 font-mono">{stats.approval_rate}%</span>
                </div>
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <Filter size={15} /> Filter History:
            </div>
            <div className="flex gap-2 text-xs font-semibold">
              <button
                onClick={() => setHistoryFilter('all')}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  historyFilter === 'all' ? 'bg-bhoome-navy text-white border-bhoome-navy' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Processed ({reviewedApps.length})
              </button>
              <button
                onClick={() => setHistoryFilter('approved')}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  historyFilter === 'approved' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Approved Only
              </button>
              <button
                onClick={() => setHistoryFilter('rejected')}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  historyFilter === 'rejected' ? 'bg-red-700 text-white border-red-700' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Rejected Only
              </button>
            </div>
          </div>

          {/* Processed History Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {filteredHistory.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-medium">
                No processed review history found matching the selected filter.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">App ID</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Citizen ID</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">ULPIN</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Data Type</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Decision Action</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Reviewed Date</th>
                    <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Inspect</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {filteredHistory.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4 text-sm text-slate-900 font-bold font-mono">#{app.id}</td>
                      <td className="px-6 py-4 text-sm text-slate-700 font-medium">{app.citizen_id}</td>
                      <td className="px-6 py-4 text-sm font-mono font-semibold text-slate-800">{app.ulpin}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200 uppercase">
                          {app.source_panel}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {app.status === 'approved' ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold flex items-center gap-1 w-fit">
                            <CheckCircle2 size={12} className="text-emerald-600" /> Approved ✓
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-900 border border-red-200 text-xs font-bold flex items-center gap-1 w-fit">
                            <XCircle size={12} className="text-red-600" /> Rejected ✕
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-slate-500">
                        {app.reviewed_at ? new Date(app.reviewed_at).toLocaleString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right text-sm">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold transition"
                        >
                          <Eye size={14} /> Inspect Diff
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: GENERAL DISCREPANCY WORKFLOW CASES */}
      {activeTab === 'workflows' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {workflows.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-medium">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2 opacity-80" />
              <p className="text-lg font-bold text-slate-700">No pending workflow cases.</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Case ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">ULPIN</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Target Authority</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Initiator</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {workflows.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4 text-sm text-slate-900 font-bold font-mono">#{w.id}</td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-800">{w.ulpin}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                        {w.assigned_role || 'Revenue Officer'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 truncate max-w-xs">{w.description}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-medium">{w.initiator_reference}</td>
                    <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                      <button onClick={() => handleWorkflowAction(w.id, 'approve')} className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-200 transition">
                        <Check size={14} /> Approve
                      </button>
                      <button onClick={() => handleWorkflowAction(w.id, 'reject')} className="inline-flex items-center gap-1 bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200 transition">
                        <X size={14} /> Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* INSPECT & DIFF REVIEW MODAL */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden font-sans max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-bhoome-navy text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <FileText className="text-bhoome-green" size={20} />
                  Application #{selectedApp.id} Inspection
                </h3>
                <p className="text-xs text-slate-300 font-mono mt-0.5">
                  ULPIN: {selectedApp.ulpin} | Panel: <span className="uppercase text-amber-300 font-bold">{selectedApp.source_panel}</span>
                </p>
              </div>
              <button 
                onClick={() => setSelectedApp(null)}
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-800">

              {/* Status Indicator Banner */}
              {selectedApp.status === 'pending' ? (
                isRoleOwnerOfPanel(user?.role, selectedApp.source_panel) ? (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>You own this panel category (<strong className="underline">{PANEL_ROLE_MAP[selectedApp.source_panel]}</strong>). You have full permission to approve or reject this correction.</span>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-xl text-xs font-semibold space-y-1">
                    <div className="flex items-center gap-2 font-bold text-amber-800">
                      <Lock size={16} className="text-amber-600" />
                      <span>Cross-Department Read-Only View</span>
                    </div>
                    <p className="text-[11px] text-amber-700">
                      Editable by <strong>{PANEL_ROLE_MAP[selectedApp.source_panel] || 'Owning Official'}</strong> only. As a reviewing official, you can verify data and reassign this application to the correct department below.
                    </p>
                  </div>
                )
              ) : (
                <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  selectedApp.status === 'approved' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-900'
                }`}>
                  {selectedApp.status === 'approved' ? <CheckCircle2 size={16} className="text-emerald-600" /> : <XCircle size={16} className="text-red-600" />}
                  <span>Application Status: <strong className="uppercase">{selectedApp.status}</strong> by {selectedApp.reviewed_by} on {selectedApp.reviewed_at ? new Date(selectedApp.reviewed_at).toLocaleString() : 'N/A'}</span>
                </div>
              )}

              {/* Field Diff View Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Proposed Value Diff vs. Current Record
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-bold text-slate-600">Field</th>
                        <th className="px-4 py-2.5 text-left font-bold text-slate-600">Current Value</th>
                        <th className="px-4 py-2.5 text-left font-bold text-slate-600">Proposed Value (Citizen)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {Object.keys(tryParseJson(selectedApp.proposed_values)).map((key) => {
                        const curr = tryParseJson(selectedApp.current_values)[key];
                        const prop = tryParseJson(selectedApp.proposed_values)[key];
                        const isChanged = curr !== prop;

                        return (
                          <tr key={key} className={isChanged ? 'bg-amber-50/50 font-semibold' : ''}>
                            <td className="px-4 py-2.5 font-mono text-slate-700">{key}</td>
                            <td className="px-4 py-2.5 font-mono text-slate-500">₹ {curr ?? 'N/A'}</td>
                            <td className="px-4 py-2.5 font-mono text-emerald-800 font-bold">
                              ₹ {prop ?? 'N/A'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Rejection Notes Display/Input */}
              {selectedApp.status === 'pending' && isRoleOwnerOfPanel(user?.role, selectedApp.source_panel) && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Review / Rejection Notes (Required for Rejection):
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide notes if rejecting this application..."
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-bhoome-navy"
                  />
                </div>
              )}

              {selectedApp.review_notes && (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                  <strong className="text-slate-800">Decision Notes:</strong>
                  <p className="mt-1 text-slate-700">{selectedApp.review_notes}</p>
                </div>
              )}

              {/* Reassign Control (For Non-Owning Officials on Pending Apps) */}
              {selectedApp.status === 'pending' && !isRoleOwnerOfPanel(user?.role, selectedApp.source_panel) && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Reassign Application to Department:
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={reassignRole}
                      onChange={(e) => setReassignRole(e.target.value)}
                      className="flex-1 border border-slate-300 rounded-lg p-2 text-xs bg-white font-medium"
                    >
                      <option value="Municipality Officer">Municipality Officer</option>
                      <option value="Revenue Officer">Revenue Officer</option>
                      <option value="Sub-Registrar">Sub-Registrar</option>
                      <option value="System Admin">System Admin</option>
                    </select>
                    <button
                      disabled={submittingAction}
                      onClick={() => handleReassignApplication(selectedApp.id)}
                      className="bg-bhoome-navy text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-slate-800 transition"
                    >
                      Reassign
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-300 transition"
              >
                Close
              </button>

              {selectedApp.status === 'pending' && isRoleOwnerOfPanel(user?.role, selectedApp.source_panel) && (
                <div className="flex gap-2">
                  <button
                    disabled={submittingAction}
                    onClick={() => handleRejectApplication(selectedApp.id)}
                    className="bg-red-50 text-red-700 border border-red-200 text-xs font-bold px-4 py-2 rounded-lg hover:bg-red-100 transition flex items-center gap-1"
                  >
                    <X size={14} /> Reject Application
                  </button>
                  <button
                    disabled={submittingAction}
                    onClick={() => handleApproveApplication(selectedApp.id)}
                    className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-emerald-700 transition flex items-center gap-1 shadow-xs"
                  >
                    <Check size={14} /> Approve & Update Record
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

function tryParseJson(jsonStr: string) {
  try {
    return JSON.parse(jsonStr);
  } catch {
    return {};
  }
}

export default ReviewQueue;
