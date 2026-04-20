'use client';

interface CompetitorChartProps {
  name: string;
  ccpaCount: number;
  gdprCount: number;
  total: number;
}

export function CompetitorChart({ name, ccpaCount, gdprCount, total }: CompetitorChartProps) {
  const totalCoverage = ccpaCount + gdprCount;
  const ccpaPercentage = totalCoverage > 0 ? (ccpaCount / totalCoverage) * 100 : 0;
  const gdprPercentage = totalCoverage > 0 ? (gdprCount / totalCoverage) * 100 : 0;
  
  const size = 60;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  
  // Calculate stroke dash arrays for segments
  const ccpaStrokeDasharray = `${(ccpaPercentage / 100) * circumference} ${circumference}`;
  const gdprStrokeDasharray = `${(gdprPercentage / 100) * circumference} ${circumference}`;
  
  // GDPR starts where CCPA ends
  const gdprRotation = (ccpaPercentage / 100) * 360;

  return (
    <div className="text-center">
      <div className="relative inline-flex items-center justify-center">
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#374151"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          
          {/* CCPA segment (Blue) */}
          {ccpaPercentage > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#3b82f6"
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={ccpaStrokeDasharray}
              strokeLinecap="butt"
              className="transition-all duration-1000 ease-out"
            />
          )}
          
          {/* GDPR segment (Green) */}
          {gdprPercentage > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#10b981"
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={gdprStrokeDasharray}
              strokeLinecap="butt"
              className="transition-all duration-1000 ease-out"
              style={{
                transform: `rotate(${gdprRotation}deg)`,
                transformOrigin: `${size / 2}px ${size / 2}px`
              }}
            />
          )}
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-xs font-bold text-white">
              {totalCoverage}
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-2">
        <div className="text-xs font-medium text-white">{name}</div>
        <div className="text-xs text-gray-400">{totalCoverage} brokers</div>
        
        {/* Legend */}
        <div className="flex justify-center gap-2 mt-1">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-xs text-gray-400">{ccpaCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-xs text-gray-400">{gdprCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}