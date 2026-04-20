export function StatCard({
  title,
  value,
  icon,
  color = 'blue',
  subtitle,
}: {
  title: string;
  value: number | string;
  icon: string;
  color?: 'blue' | 'green' | 'yellow' | 'red';
  subtitle?: string;
}) {
  const colorClasses = {
    blue: 'bg-blue-600/20 text-blue-400 border-blue-600/50',
    green: 'bg-green-600/20 text-green-400 border-green-600/50',
    yellow: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/50',
    red: 'bg-red-600/20 text-red-400 border-red-600/50',
  };
  
  return (
    <div className={`rounded-lg p-6 border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-300">{title}</span>
        <div className="w-10 h-10 rounded-lg bg-[#4a4a4a] border border-zinc-600 flex items-center justify-center text-xl">
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-2">{value}</div>
      {subtitle && (
        <div className="text-sm text-gray-400">{subtitle}</div>
      )}
    </div>
  );
}
