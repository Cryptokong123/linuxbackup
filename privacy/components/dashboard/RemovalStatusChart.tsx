'use client';

import { PieChart } from './PieChart';

interface RemovalStatusChartProps {
  title: string;
  value: number;
  total: number;
  color: string;
  subtitle: string;
}

export function RemovalStatusChart({ title, value, total, color, subtitle }: RemovalStatusChartProps) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  return (
    <div className="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50 backdrop-blur-sm">
      <div className="text-center">
        <PieChart
          percentage={percentage}
          size={120}
          strokeWidth={8}
          color={color}
          backgroundColor="#374151"
        >
          <div className="text-center">
            <div className="text-2xl font-bold text-white">
              {value}
            </div>
            <div className="text-xs text-gray-400">
              {Math.round(percentage)}%
            </div>
          </div>
        </PieChart>
        
        <div className="mt-4">
          <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
          <p className="text-sm text-gray-400">{subtitle}</p>
        </div>
        
        <div className="mt-4 pt-4 border-t border-zinc-700/50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Total</span>
            <span className="text-sm font-medium text-white">{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}