import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { EmergencyRequest } from '../../types';

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#EF4444',
  High: '#F97316',
  Medium: '#F59E0B',
  Low: '#38BDF8',
};

export const EmergencyCharts: React.FC<{ requests: EmergencyRequest[] }> = ({ requests }) => {
  const categoryMap = new Map<string, number>();
  const priorityMap = new Map<string, number>([
    ['Critical', 0],
    ['High', 0],
    ['Medium', 0],
    ['Low', 0],
  ]);

  requests.forEach((req) => {
    categoryMap.set(req.category, (categoryMap.get(req.category) || 0) + 1);
    priorityMap.set(req.priority, (priorityMap.get(req.priority) || 0) + 1);
  });

  const categoryData = Array.from(categoryMap.entries()).map(([name, count]) => ({
    name: name.replace(' Emergency', '').replace(' Dispatch', ''),
    count,
  }));

  const priorityData = Array.from(priorityMap.entries())
    .map(([name, value]) => ({ name, value }))
    .filter((item) => item.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-navy-900 border border-navy-700/80 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white mb-1">Requests by Category</h3>
        <p className="text-xs text-slate-400 mb-4">Live breakdown of active and resolved incidents</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
              <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F1C34',
                  borderColor: '#223B66',
                  borderRadius: '10px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" fill="#EF4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-navy-900 border border-navy-700/80 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white mb-1">Priority Distribution</h3>
        <p className="text-xs text-slate-400 mb-4">Human-reviewed triage severity breakdown</p>
        <div className="h-64 flex items-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={priorityData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={4}
              >
                {priorityData.map((entry) => (
                  <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#38BDF8'} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F1C34',
                  borderColor: '#223B66',
                  borderRadius: '10px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 pr-4 shrink-0">
            {priorityData.map((entry) => (
              <div key={entry.name} className="flex items-center gap-2 text-xs">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: PRIORITY_COLORS[entry.name] }}
                />
                <span className="text-slate-300">{entry.name}</span>
                <span className="font-semibold text-white">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
