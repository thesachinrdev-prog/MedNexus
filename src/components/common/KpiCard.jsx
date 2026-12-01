import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function KpiCard({
  title,
  value,
  change,
  comparison = 'vs last month',
  trend = 'up',
  icon: Icon,
  accentColor = 'teal',
  onClick,
}) {
  const accentStyles = {
    teal: 'bg-teal-50 text-teal-700 border-teal-100',
    navy: 'bg-slate-100 text-navy-900 border-slate-200',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  const isPositive = trend === 'up';

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200/90 p-5 shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-slate-300/90 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink-primary tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
              accentStyles[accentColor] || accentStyles.teal
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 font-semibold ${
            isPositive ? 'text-emerald-600' : 'text-red-600'
          }`}
        >
          {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          {change}
        </span>
        <span className="text-slate-400 truncate">{comparison}</span>
      </div>
    </div>
  );
}

