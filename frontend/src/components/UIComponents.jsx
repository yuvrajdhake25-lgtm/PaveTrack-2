import React from 'react';

/**
 * Standard Status Badge with pulsating status dots and civic color schemes
 */
export function StatusBadge({ status, size = 'md' }) {
  const norm = (status || '').toLowerCase().replace(/_/g, ' ');

  let config = {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
    label: status || 'Unknown',
  };

  if (norm.includes('verified') || norm.includes('completed') || norm.includes('approved')) {
    config = {
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200/80',
      dot: 'bg-emerald-500 animate-pulse',
      label: 'AI Verified & Resolved',
    };
  } else if (norm.includes('assigned') || norm.includes('in progress') || norm.includes('in-progress') || norm.includes('started')) {
    config = {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200/80',
      dot: 'bg-amber-500 animate-pulse',
      label: 'Repair In Progress',
    };
  } else if (norm.includes('pending') || norm.includes('submitted') || norm.includes('open')) {
    config = {
      bg: 'bg-sky-50',
      text: 'text-sky-800',
      border: 'border-sky-200/80',
      dot: 'bg-sky-500',
      label: 'Reported / Triage',
    };
  } else if (norm.includes('rejected') || norm.includes('flagged') || norm.includes('review')) {
    config = {
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-200/80',
      dot: 'bg-rose-500 animate-pulse',
      label: 'Manual Review Required',
    };
  }

  const sizeClasses = size === 'sm' 
    ? 'px-2 py-0.5 text-[11px]' 
    : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 font-bold rounded-full border shadow-xs transition-colors ${sizeClasses} ${config.bg} ${config.text} ${config.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} />
      <span>{config.label}</span>
    </span>
  );
}

/**
 * Animated Skeleton Placeholder for loading states
 */
export function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] rounded-md ${className}`} />
  );
}

/**
 * Skeleton Table Rows
 */
export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="w-full space-y-3 p-4">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 items-center py-2.5 border-b border-slate-100 last:border-0">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={`h-5 ${c === 0 ? 'w-24' : c === 1 ? 'w-48' : 'flex-1'}`} />
          ))}
        </div>
      ))}
    </div>
  );
}
