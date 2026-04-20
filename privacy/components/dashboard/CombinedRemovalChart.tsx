'use client';

import { PieChart } from './PieChart';

interface CombinedRemovalChartProps {
  requestsSent: number;
  markedRemoved: number;
  totalBrokers: number;
}

export function CombinedRemovalChart({ requestsSent, markedRemoved, totalBrokers }: CombinedRemovalChartProps) {
  const sentPercentage = totalBrokers > 0 ? (requestsSent / totalBrokers) * 100 : 0;
  const removedPercentage = requestsSent > 0 ? (markedRemoved / requestsSent) * 100 : 0;

  return (
    <div className="bg-zinc-800/20 rounded-xl p-6 border border-zinc-700/20">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white mb-1">Removal Status</h3>
        <p className="text-sm text-gray-400">Your privacy protection progress</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Requests Sent */}
        <div className="text-center">
          <PieChart
            percentage={sentPercentage}
            size={100}
            strokeWidth={8}
            color="#3b82f6"
            backgroundColor="#374151"
          >
            <div className="text-center">
              <div className="text-xl font-bold text-white">
                {requestsSent}
              </div>
              <div className="text-xs text-gray-400">
                {Math.round(sentPercentage)}%
              </div>
            </div>
          </PieChart>
          
          <div className="mt-3">
            <h4 className="text-sm font-semibold text-white">Requests Sent</h4>
            <p className="text-xs text-gray-400">of {totalBrokers} brokers</p>
          </div>
        </div>

        {/* Marked as Removed */}
        <div className="text-center">
          <PieChart
            percentage={removedPercentage}
            size={100}
            strokeWidth={8}
            color="#10b981"
            backgroundColor="#374151"
          >
            <div className="text-center">
              <div className="text-xl font-bold text-white">
                {markedRemoved}
              </div>
              <div className="text-xs text-gray-400">
                {Math.round(removedPercentage)}%
              </div>
            </div>
          </PieChart>
          
          <div className="mt-3">
            <h4 className="text-sm font-semibold text-white">Marked as Removed</h4>
            <p className="text-xs text-gray-400">of {requestsSent} requests</p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-zinc-700/30">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-sm text-gray-400">Success Rate</div>
            <div className="text-lg font-bold text-green-400">
              {requestsSent > 0 ? Math.round((markedRemoved / requestsSent) * 100) : 0}%
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Coverage</div>
            <div className="text-lg font-bold text-blue-400">
              {Math.round(sentPercentage)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}