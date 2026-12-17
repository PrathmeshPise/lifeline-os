import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { RequestStatus, TimelineEntry } from '../../types';

const ALL_STAGES: RequestStatus[] = [
  'Submitted',
  'Reviewed',
  'Assigned',
  'In Progress',
  'Resolved',
];

interface StatusTimelineProps {
  currentStatus: RequestStatus;
  entries: TimelineEntry[];
}

export const StatusTimeline: React.FC<StatusTimelineProps> = ({ currentStatus, entries }) => {
  const currentIdx = ALL_STAGES.indexOf(currentStatus);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">
        {ALL_STAGES.map((stage, idx) => {
          const completed = idx <= currentIdx;
          return (
            <div key={stage} className="flex flex-col items-center text-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                  completed
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-navy-800 border-navy-600 text-slate-500'
                }`}
              >
                {completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              </div>
              <span
                className={`text-[11px] font-medium mt-1.5 ${
                  completed ? 'text-white' : 'text-slate-500'
                }`}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      <div className="border-t border-navy-700/80 pt-4 space-y-2.5">
        {entries.map((entry, idx) => (
          <div
            key={`${entry.status}-${idx}`}
            className="flex items-start gap-3 bg-navy-800/60 border border-navy-700/60 rounded-xl p-3"
          >
            <span className="text-xs font-mono text-sky-400 shrink-0 mt-0.5">
              {entry.timestamp}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">{entry.status}</p>
              <p className="text-xs text-slate-300 mt-0.5">{entry.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
