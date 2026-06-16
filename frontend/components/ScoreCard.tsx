import { LucideIcon } from 'lucide-react';

interface ScoreCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: string;
  color?: 'indigo' | 'emerald' | 'purple' | 'rose';
}

export default function ScoreCard({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend, 
  color = 'indigo' 
}: ScoreCardProps) {
  
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-950/30 border-indigo-900/60',
      icon: 'text-indigo-400 bg-indigo-900/40 border border-indigo-800/50',
    },
    emerald: {
      bg: 'bg-emerald-950/30 border-emerald-900/60',
      icon: 'text-emerald-400 bg-emerald-900/40 border border-emerald-800/50',
    },
    purple: {
      bg: 'bg-purple-950/30 border-purple-900/60',
      icon: 'text-purple-400 bg-purple-900/40 border border-purple-800/50',
    },
    rose: {
      bg: 'bg-rose-950/30 border-rose-900/60',
      icon: 'text-rose-400 bg-rose-900/40 border border-rose-800/50',
    },
  };

  const selectedColor = colorMap[color] || colorMap.indigo;

  return (
    <div className={`p-6 rounded-xl border ${selectedColor.bg} text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-extrabold mt-2 tracking-tight">{value}</p>
        </div>
        <div className={`p-2.5 rounded-lg ${selectedColor.icon}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {description && (
        <div className="mt-4 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/60 pt-3">
          <span>{description}</span>
          {trend && <span className="font-semibold text-emerald-400">{trend}</span>}
        </div>
      )}
    </div>
  );
}
