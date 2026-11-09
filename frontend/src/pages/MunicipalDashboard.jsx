import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getComplaints, getPendingApprovals, approveUser, rejectUser } from '../api/complaints';
import api from '../api/client';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { ClipboardList, Clock, Check, ChevronRight, X, Brain, AlertTriangle, Wrench, UserCheck, UserX, ShieldCheck, RefreshCw, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge, TableSkeleton } from '../components/UIComponents';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function MunicipalDashboard() {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const [complaints, setComplaints] = useState([]);
  const [pendingContractors, setPendingContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState(null); // holds complaint_code
  const [contractorName, setContractorName] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [activeTab, setActiveTab] = useState('complaints'); // 'complaints' | 'contractors'
  const [actionLoading, setActionLoading] = useState('');
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [complaintsData, contractorsData] = await Promise.all([
        getComplaints(),
        getPendingApprovals().catch(() => [])
      ]);
      setComplaints((complaintsData || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
      setPendingContractors(contractorsData || []);
    } catch (err) {
      toast.error('Failed to load municipal dashboard records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  const handleApproveContractor = async (contractorId, name) => {
    setActionLoading(contractorId);
    try {
      await approveUser(contractorId);
      toast.success(`Contractor "${name}" approved successfully.`);
      setPendingContractors(prev => prev.filter(c => c._id !== contractorId));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to authorize contractor');
    } finally {
      setActionLoading('');
    }
  };

  const handleRejectContractor = async (contractorId, name) => {
    if (!window.confirm(`Reject contractor registration for ${name}?`)) return;
    setActionLoading(contractorId);
    try {
      await rejectUser(contractorId);
      toast.info(`Rejected registration for ${name}`);
      setPendingContractors(prev => prev.filter(c => c._id !== contractorId));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to reject contractor');
    } finally {
      setActionLoading('');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

  const total = complaints.length;
  const unresolved = complaints.filter(c => c.status !== 'closed').length;
  const aiVerified = complaints.filter(c => c.status === 'ai_verified' || c.status === 'closed').length;

  const handleAssign = async () => {
    if (!contractorName.trim()) return;
    setAssigning(true);
    try {
      await api.patch(`/complaints/${assignModal}/assign`, { contractor_name: contractorName });
      toast.success(`Assigned ticket ${assignModal} to ${contractorName}`);
      setAssignModal(null);
      setContractorName('');
      fetchDashboardData();
    } catch (err) {
      toast.error('Failed to assign contractor. Please try again.');
    } finally {
      setAssigning(false);
    }
  };

  const StatCard = ({ icon: Icon, color, bg, title, value }) => (
    <div className="border border-slate-200/90 rounded-2xl p-5 flex items-center gap-4 bg-white shadow-xs hover:shadow-md transition">
      <div className={`w-13 h-13 rounded-2xl flex items-center justify-center ${bg} shrink-0`}>
        <Icon className={color} size={24} strokeWidth={2.2} />
      </div>
      <div className="flex flex-col flex-1">
        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</span>
        <span className="text-2xl font-extrabold text-slate-800 tracking-tight mt-0.5">{value}</span>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Civic Authority Console
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Welcome, {user?.name || 'Municipal Officer'}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Audit road repairs, assign vetted contractors, and monitor AI verification metrics across sectors.
            </p>
          </div>
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync Data</span>
          </button>
        </div>

        {/* Executive Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon={ClipboardList} color="text-blue-600" bg="bg-blue-50" title="Total Reports" value={total} />
          <StatCard icon={Clock} color="text-amber-600" bg="bg-amber-50" title="Open Backlog" value={unresolved} />
          <StatCard icon={Brain} color="text-emerald-600" bg="bg-emerald-50" title="AI-Verified" value={aiVerified} />
          <StatCard icon={Wrench} color="text-violet-600" bg="bg-violet-50" title="Pending Vetting" value={pendingContractors.length} />
        </div>

        {/* View Switcher Tabs */}
        <div className="flex gap-2 border-b border-slate-200 mb-6">
          <button
            onClick={() => setActiveTab('complaints')}
            className={`px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 -mb-px ${
              activeTab === 'complaints'
                ? 'border-blue-900 text-blue-900 bg-white rounded-t-xl border-t border-x border-slate-200'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ClipboardList size={16} /> Complaints & Field Map
          </button>
          <button
            onClick={() => setActiveTab('contractors')}
            className={`px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 -mb-px ${
              activeTab === 'contractors'
                ? 'border-blue-900 text-blue-900 bg-white rounded-t-xl border-t border-x border-slate-200'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck size={16} /> Contractor Approvals
            {pendingContractors.length > 0 && (
              <span className="bg-violet-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                {pendingContractors.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab 2: Contractor Approvals View */}
        {activeTab === 'contractors' && (
          <div className="mb-12">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Contractor Accreditation Queue</h2>
                <p className="text-xs text-slate-500">
                  Municipal authorities can verify and grant road repair assignment rights to verified contractors.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8">
                <TableSkeleton rows={3} cols={3} />
              </div>
            ) : pendingContractors.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  <Check size={24} />
                </div>
                <h3 className="font-bold text-slate-800 text-base">All Contractor Accounts Cleared</h3>
                <p className="text-slate-500 text-xs mt-1">There are no pending contractor registrations awaiting municipal accreditation.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingContractors.map(c => (
                  <div key={c._id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-blue-50 text-blue-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-blue-100">
                          🛠️ Road Contractor
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">Registered: {formatDate(c.created_at)}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{c.name}</h3>
                      <p className="text-xs font-mono text-slate-500 mb-3">{c.email}</p>
                      
                      <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 mb-4 space-y-1 border border-slate-100">
                        <p><strong className="text-slate-800">Phone:</strong> {c.phone || 'Not provided'}</p>
                        <p><strong className="text-slate-800">Operating Area:</strong> {c.area || 'All Sectors'}</p>
                        <p><strong className="text-slate-800">Status:</strong> <span className="text-amber-700 font-semibold">Pending Municipal Review</span></p>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleRejectContractor(c._id, c.name)}
                        disabled={actionLoading === c._id}
                        className="flex-1 py-2 px-3 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <UserX size={14} /> Reject
                      </button>
                      <button
                        onClick={() => handleApproveContractor(c._id, c.name)}
                        disabled={actionLoading === c._id}
                        className="flex-1 py-2 px-3 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50"
                      >
                        <UserCheck size={14} /> {actionLoading === c._id ? 'Approving...' : 'Accredit Contractor'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 1: Complaints & Map View */}
        {activeTab === 'complaints' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* All Complaints List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-slate-900">Complaints Registry</h2>
              <span className="text-xs font-mono text-slate-400">{complaints.length} tickets recorded</span>
            </div>

            <div className="border border-slate-200 rounded-2xl bg-white shadow-xs overflow-hidden">
              {loading ? (
                <TableSkeleton rows={4} cols={3} />
              ) : complaints.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">No complaints logged yet.</div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[580px] overflow-y-auto">
                  {complaints.map((c) => (
                    <div
                      key={c.complaint_code}
                      className="p-4 hover:bg-slate-50/80 transition"
                    >
                      <div className="flex justify-between items-start gap-3 mb-2">
                        <div>
                          <button
                            onClick={() => navigate(`/complaints/${c.complaint_code}`)}
                            className="font-mono font-bold text-blue-900 hover:underline text-sm tracking-tight text-left"
                          >
                            #{c.complaint_code}
                          </button>
                          <p className="text-slate-500 text-xs mt-0.5 flex items-center gap-1">
                            <MapPin size={12} className="text-slate-400" />
                            <span className="truncate max-w-[220px]">{c.location}</span>
                            <span>· {formatDate(c.created_at)}</span>
                          </p>
                          {c.assigned_contractor && (
                            <p className="text-xs text-slate-700 font-medium mt-1">
                              Contractor: <span className="font-semibold text-slate-900">{c.assigned_contractor}</span>
                            </p>
                          )}
                        </div>
                        <StatusBadge status={c.status} size="sm" />
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => { setAssignModal(c.complaint_code); setContractorName(c.assigned_contractor || ''); }}
                          className="text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition"
                        >
                          {c.assigned_contractor ? 'Reassign' : 'Assign Contractor'}
                        </button>
                        <button
                          onClick={() => navigate(`/complaints/${c.complaint_code}`)}
                          className="text-xs font-semibold text-blue-900 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                        >
                          Inspect <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Map */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-slate-900">Geospatial Distribution</h2>
              <span className="text-xs text-slate-400">Live Heatmap Nodes</span>
            </div>

            <div className="h-[580px] border border-slate-200 rounded-2xl overflow-hidden shadow-xs relative z-0">
              <MapContainer center={[19.15, 72.99]} zoom={11} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {!loading && complaints.filter(c => c.latitude && c.longitude).map(c => (
                  <Marker key={c.complaint_code} position={[c.latitude, c.longitude]}>
                    <Popup>
                      <div className="p-1">
                        <strong className="text-blue-950 font-mono">#{c.complaint_code}</strong><br />
                        <span className="text-xs text-slate-600">{c.location}</span><br />
                        <span className="inline-block mt-1 text-[11px] font-bold text-slate-800">Status: {c.status}</span>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Assign Contractor Modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 px-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">Assign Contractor</h3>
              <button onClick={() => setAssignModal(null)} className="text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Assigning field dispatch for complaint: <strong className="font-mono text-blue-900">{assignModal}</strong>
            </p>
            <input
              type="text"
              value={contractorName}
              onChange={e => setContractorName(e.target.value)}
              placeholder="e.g. Apex Road Works Ltd."
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <button 
                onClick={() => setAssignModal(null)} 
                className="flex-1 border border-slate-300 text-slate-700 font-semibold py-2.5 rounded-xl hover:bg-slate-50 text-xs transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleAssign} 
                disabled={assigning} 
                className="flex-1 bg-blue-900 text-white font-bold py-2.5 rounded-xl hover:bg-blue-800 text-xs shadow-xs transition disabled:opacity-50"
              >
                {assigning ? 'Dispatching...' : 'Confirm Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
