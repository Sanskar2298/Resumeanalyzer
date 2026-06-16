interface SkillPillProps {
  name: string;
  type: 'matched' | 'missing' | 'default';
}

export default function SkillPill({ name, type }: SkillPillProps) {
  let colorClasses = 'bg-slate-800 text-slate-300 border-slate-700';
  
  if (type === 'matched') {
    colorClasses = 'bg-emerald-950/60 text-emerald-400 border-emerald-800/80';
  } else if (type === 'missing') {
    colorClasses = 'bg-rose-950/60 text-rose-400 border-rose-800/80';
  }

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${colorClasses} shadow-sm transition-all hover:scale-105`}>
      {type === 'matched' ? '✓ ' : type === 'missing' ? '✗ ' : ''}
      {name}
    </span>
  );
}
