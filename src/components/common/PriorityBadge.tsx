import React from 'react';
import { EmergencyPriority, RequestStatus } from '../../types';

export const PriorityBadge: React.FC<{ priority: EmergencyPriority }> = ({ priority }) => {
  const styles: Record<EmergencyPriority, string> = {
    Critical: 'bg-emergency-600/20 text-emergency-400 border-emergency-500/50',
    High: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    Medium: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    Low: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[priority]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          priority === 'Critical' ? 'bg-emergency-500 animate-pulse' : 'bg-current'
        }`}
      />
      {priority}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: RequestStatus }> = ({ status }) => {
  const styles: Record<RequestStatus, string> = {
    Submitted: 'bg-slate-700/60 text-slate-200 border-slate-500/40',
    Reviewed: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    Assigned: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    'In Progress': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    Resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}
    >
      {status}
    </span>
  );
};
