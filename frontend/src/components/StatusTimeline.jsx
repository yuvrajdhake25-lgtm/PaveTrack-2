import React from 'react';

const STAGES = [
  'reported',
  'assigned',
  'work_started',
  'repair_submitted',
  'ai_verified',
  'closed'
];

export default function StatusTimeline({ history = [] }) {
  const latestStatus = history[history.length - 1]?.status || 'reported';
  const normalizedLatest = latestStatus === 'manual_review' ? 'ai_verified' : latestStatus === 'verified' ? 'reported' : latestStatus;
  const currentStatusIndex = STAGES.indexOf(normalizedLatest);

  return (
    <div className="flex flex-col gap-2 p-4 bg-white rounded-lg shadow">
      <h3 className="font-bold text-lg mb-2">Status Timeline</h3>
      {STAGES.map((stage, index) => {
        const isManualReview = stage === 'ai_verified' && latestStatus === 'manual_review';
        const isCompleted = index <= currentStatusIndex && !isManualReview;
        const historyItem = history.find(h => h.status === (isManualReview ? 'manual_review' : stage));
        const label = isManualReview ? 'manual review' : stage.replace('_', ' ');
        
        return (
          <div key={stage} className="flex items-center gap-4">
            <div className={`w-4 h-4 rounded-full ${isManualReview ? 'bg-red-500' : isCompleted ? 'bg-green-500' : 'bg-gray-300'}`}></div>
            <div className="flex flex-col">
              <span className={`capitalize ${isManualReview ? 'text-red-600 font-semibold' : isCompleted ? 'text-navy-900 font-semibold' : 'text-gray-400'}`}>
                {label}
              </span>
              {historyItem && (
                <span className="text-xs text-gray-500">
                  {new Date(historyItem.timestamp).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
