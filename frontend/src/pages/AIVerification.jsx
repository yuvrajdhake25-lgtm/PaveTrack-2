import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getComplaint } from '../api/complaints';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { MapPin, Check, AlertTriangle, Clock } from 'lucide-react';

export default function AIVerification() {
  const { code } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState('');

  const [authResult, setAuthResult] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(false);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const data = await getComplaint(code);
        setComplaint(data);
      } catch (err) {
        setError('Complaint not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [code]);

  if (loading) return <div className="text-center py-20 text-xl font-bold text-gray-500">Loading AI Verification...</div>;
  if (error || !complaint) return <div className="text-center py-20 text-red-500 font-bold text-xl">{error}</div>;

  const aiData = complaint.ai_verification || null;
  const hasAiData = Boolean(aiData);
  const overallScore = aiData?.overall_score ?? 0;
  const isVerified = aiData?.verified === true;

  const gpsScore = aiData?.gps_match_score ?? 0;
  const angleScore = aiData?.angle_match_score ?? 0;
  const backgroundScore = aiData?.background_match_score ?? 0;
  const roadScore = aiData?.road_region_score ?? 0;
  const repairQualityScore = aiData?.repair_quality_score ?? roadScore;

  const handleApprove = async () => {
    setApproving(true);
    try {
      await api.patch(`/complaints/${code}/approve`);
      toast.success(`Complaint ${code} approved and closed.`);
      navigate(`/complaints/${code}`);
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Failed to approve complaint.';
      toast.error(msg);
      setApproving(false);
    }
  };

  const handleCheckAuthenticity = async () => {
    setCheckingAuth(true);
    setAuthResult(null);
    try {
      const res = await api.post(`/complaints/${code}/check-authenticity`);
      setAuthResult(res.data);
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to check photo authenticity.');
    } finally {
      setCheckingAuth(false);
    }
  };

  const LayerRow = ({ label, score }) => {
    const passed = hasAiData && score >= 75;
    const warn = hasAiData && score >= 50 && score < 75;
    return (
      <div className="flex justify-between items-center p-4 border-b border-gray-200 last:border-0">
        <div className="flex items-center gap-3">
          <div className={`rounded-full p-1 ${!hasAiData ? 'bg-gray-300' : passed ? 'bg-[#10b981]' : warn ? 'bg-amber-500' : 'bg-red-500'}`}>
            {!hasAiData ? (
              <Clock size={16} strokeWidth={2.5} className="text-white" />
            ) : passed ? (
              <Check size={16} strokeWidth={3} className="text-white" />
            ) : (
              <AlertTriangle size={16} strokeWidth={2.5} className="text-white" />
            )}
          </div>
          <span className="font-bold text-[#3b5998]">{label}</span>
        </div>
        <span className={`font-bold text-lg ${!hasAiData ? 'text-gray-400' : passed ? 'text-[#10b981]' : warn ? 'text-amber-600' : 'text-red-500'}`}>
          {hasAiData ? `${score}%` : '—'}
        </span>
      </div>
    );
  };

  return (
    <div className="bg-white min-h-screen py-8 px-4 font-sans">
      <div className="container mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold text-[#1e2a4a] mb-6">AI Verification</h1>

        {/* Top Header Box */}
        <div className="border border-gray-300 rounded-md p-4 sm:p-5 flex items-center justify-between mb-8 shadow-sm">
          <div className="flex items-center gap-4">
            <MapPin size={42} className="text-[#3b5998]" fill="currentColor" strokeWidth={1} />
            <div className="flex flex-col">
              <span className="text-[#8ba3db] font-semibold text-sm">Complaint ID</span>
              <span className="text-[#3b5998] font-bold text-xl tracking-wide">{complaint.complaint_code}</span>
            </div>
          </div>
          <div className={`text-white px-5 py-2.5 rounded-full font-bold flex items-center gap-2 shadow-sm ${
            !hasAiData ? 'bg-amber-500' : isVerified ? 'bg-[#10b981]' : 'bg-red-500'
          }`}>
            {!hasAiData ? <Clock size={18} /> : isVerified ? <Check strokeWidth={3} size={20} /> : <AlertTriangle size={18} />}
            {!hasAiData ? 'PENDING' : isVerified ? 'VERIFIED' : 'MANUAL REVIEW'}
          </div>
        </div>

        {/* Verification Layers List */}
        <h2 className="text-[#1e2a4a] text-2xl font-bold mb-4">Verification Layers</h2>
        <div className="border border-gray-300 rounded-md bg-white mb-8 shadow-sm">
          <LayerRow label="GPS Match" score={gpsScore} />
          <LayerRow label="Angle Match" score={angleScore} />
          <LayerRow label="Background Match" score={backgroundScore} />
          <LayerRow label="Road Region Match" score={roadScore} />
          <LayerRow label="Repair Quality Score" score={repairQualityScore} />
        </div>

        {/* Overall Result */}
        <div className={`rounded-md p-6 flex justify-between items-center mb-10 shadow-sm border ${
          !hasAiData
            ? 'bg-amber-50 border-amber-200'
            : isVerified
            ? 'bg-[#eefcf4] border-[#b6e6c8]'
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="pr-4">
            <h3 className={`text-2xl font-bold mb-1 ${
              !hasAiData ? 'text-amber-700' : isVerified ? 'text-[#10b981]' : 'text-red-500'
            }`}>
              {!hasAiData
                ? 'Awaiting Repair Evidence'
                : isVerified
                ? 'Repair Verified'
                : 'Manual Review Required'}
            </h3>
            <p className="text-gray-600 text-sm font-medium">
              {!hasAiData
                ? 'AI verification will run automatically once the contractor submits an after-repair photo.'
                : aiData.reasoning || (isVerified
                  ? 'The system confirms the correct location & the pothole has been repaired.'
                  : 'The AI detected inconsistencies in the repair evidence. Physical municipal review is required.')}
            </p>
          </div>
          <div className="relative w-20 h-20 flex-shrink-0 bg-white rounded-full p-2 shadow-sm">
            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
              <path
                className="text-gray-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={!hasAiData ? 'text-amber-400' : isVerified ? 'text-[#10b981]' : 'text-red-500'}
                strokeDasharray={`${overallScore}, 100`}
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-[#1e2a4a] text-sm">
              {hasAiData ? `${overallScore}%` : '—'}
            </div>
          </div>
        </div>

        {/* Ask AI Authenticity Box */}
        <div className="border border-purple-200 bg-purple-50 rounded-md p-6 mb-10 shadow-sm">
          <h3 className="text-xl font-bold text-purple-900 mb-2">Fraud Check: Ask AI</h3>
          <p className="text-purple-700 text-sm mb-4">
            Not sure if the submitted photo is real? Ask Gemini to analyze the repair image for signs of digital manipulation, screens, or CGI.
          </p>
          <button
            onClick={handleCheckAuthenticity}
            disabled={checkingAuth || !complaint.repair_submission?.photo_after}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-md transition disabled:opacity-50"
          >
            {checkingAuth ? '🤖 AI is analyzing image...' : '✨ Ask AI: Is this photo real?'}
          </button>

          {authResult && (
            <div className={`mt-6 p-4 rounded-md border ${authResult.is_real ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{authResult.is_real ? '✅' : '❌'}</span>
                <h4 className={`text-lg font-bold ${authResult.is_real ? 'text-green-800' : 'text-red-800'}`}>
                  {authResult.is_real ? 'Photo appears genuine' : 'Potential Fraud Detected'}
                </h4>
              </div>
              <p className="text-gray-700 text-sm mb-2"><span className="font-bold">Confidence:</span> {authResult.confidence_score}%</p>
              <p className="text-gray-700 text-sm italic">"{authResult.reasoning}"</p>
            </div>
          )}
        </div>

        {/* Approve Button */}
        <button
          onClick={handleApprove}
          disabled={approving || complaint.status === 'closed' || complaint.status !== 'ai_verified'}
          className="w-full bg-[#3b5998] hover:bg-[#2d4373] disabled:bg-gray-400 text-white font-bold py-4 rounded-md text-xl shadow-md transition"
        >
          {approving
            ? 'Approving...'
            : complaint.status === 'closed'
            ? 'Already Closed'
            : complaint.status !== 'ai_verified'
            ? 'Awaiting AI Verification Pass'
            : 'Approve & Close'}
        </button>

      </div>
    </div>
  );
}
