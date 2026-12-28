import React from 'react';
import { formatINR } from '../../../../utils/formatters';

export function CommandChartTooltip({ active, payload, label, currency = false }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[176px] rounded-xl bg-[#172B3A] border border-[#2A4559] px-3.5 py-2.5 shadow-[0_14px_30px_-8px_rgba(16,38,48,0.45)] text-white">
      {label && (
        <p className="text-[11px] font-semibold text-[#94A3B8] mb-1.5">
          {label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={`${entry.name}-${idx}`} className="flex items-center justify-between gap-4 text-xs">
            <span className="inline-flex items-center gap-2 text-[#CBD5E1]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.color || '#2DD4BF' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-white tabular-nums">
              {currency ? formatINR(entry.value) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RangePills({ value, onChange, options }) {
  return (
    <div className="inline-flex items-center gap-0.5 p-1 rounded-[10px] bg-[#F1F5F7] border border-[#E5EDF1]">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`px-2.5 py-1 rounded-[7px] text-[11.5px] font-medium transition-all ${
              active
                ? 'bg-[#172B3A] text-white font-semibold shadow-sm'
                : 'text-[#64748B] hover:text-[#172B3A]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
