'use client';

import { PieChart } from './PieChart';
import { CompactNotesSection } from './CompactNotesSection';

interface StatsCardProps {
  title: string;
  subtitle?: string;
  data: Array<{
    label: string;
    value: number;
    color: string;
  }>;
  total: number;
  mainMetric?: {
    value: number;
    label: string;
    color: string;
  };
  showNotes?: boolean;
  userId?: string;
}

export function StatsCard({ title, subtitle, data, total, mainMetric, showNotes, userId }: StatsCardProps) {
  // Calculate the main percentage for the pie chart
  const mainPercentage = mainMetric && total > 0 ? (mainMetric.value / total) * 100 : 0;

  return (
    <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
        {subtitle && <p className="text-sm text-gray-400">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-6">
        {/* Pie Chart */}
        <div className="flex-shrink-0">
          <PieChart
            percentage={mainPercentage}
            size={100}
            strokeWidth={8}
            color={mainMetric?.color || '#3b82f6'}
            backgroundColor="#374151"
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {total > 0 ? Math.round(mainPercentage) : 0}%
              </div>
            </div>
          </PieChart>
        </div>

        {/* Stats List */}
        <div className="flex-1 space-y-3">
          {data.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-300">{item.label}</span>
              </div>
              <span className="text-sm font-medium text-white">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="mt-4 pt-4 border-t border-zinc-700/30">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">Total</span>
          <span className="text-lg font-bold text-white">{total}</span>
        </div>
      </div>
    </div>
  );
}