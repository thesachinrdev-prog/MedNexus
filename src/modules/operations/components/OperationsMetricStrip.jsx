import React from 'react';
import AnimatedCounter from '../../../components/common/AnimatedCounter';

/**
 * High-readability equal-height operational KPI strip.
 * Avoids tiny status counters or repetitive heavy icon boxes.
 */
export default function OperationsMetricStrip({
  metrics = [],
  activeId,
  onSelect,
}) {
  return (
    <section
      aria-label="Operational Metrics"
      className={`grid grid-cols-2 md:grid-cols-3 ${
        metrics.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5'
      } gap-3.5`}
    >
      {metrics.map((m) => {
        const selected = activeId !== undefined && activeId === m.id;
        const clickable = Boolean(m.onClick || onSelect);
        const dotColor =
          m.tone === 'success'
            ? 'bg-[#16A37A]'
            : m.tone === 'warning'
            ? 'bg-[#E5A329]'
            : m.tone === 'critical'
            ? 'bg-[#DC5353]'
            : m.tone === 'blue'
            ? 'bg-[#4285C5]'
            : 'bg-[#147F80]';

        const valueColor =
          m.tone === 'critical' && Number(m.value) > 0
            ? 'text-[#DC5353]'
            : m.tone === 'warning' && Number(m.value) > 0
            ? 'text-[#B45309]'
            : 'text-[#172B3A]';

        const Tag = clickable ? 'button' : 'div';

        return (
          <Tag
            key={m.id || m.label}
            type={clickable ? 'button' : undefined}
            onClick={
              clickable
                ? () => (m.onClick ? m.onClick() : onSelect?.(m.id))
                : undefined
            }
            className={`relative rounded-xl border bg-white p-4 text-left flex flex-col justify-between min-h-[108px] transition-all ${
              selected
                ? 'border-[#147F80] ring-1 ring-[#147F80]/20 bg-[#F0FDFA]/25'
                : 'border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)]'
            } ${clickable ? 'hover:border-[#BFD3DC] cursor-pointer' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-semibold text-[#64748B] truncate">
                {m.label}
              </span>
              <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
            </div>

            <div className="my-2">
              <p
                className={`font-display text-[30px] sm:text-[32px] font-bold tracking-[-0.03em] leading-none tabular-nums ${valueColor}`}
              >
                {typeof m.value === 'number' ? (
                  <AnimatedCounter value={m.value} suffix={m.suffix || ''} />
                ) : (
                  m.value
                )}
              </p>
            </div>

            <p className="text-[12px] text-[#64748B] leading-snug">
              {m.context || m.meta}
            </p>
          </Tag>
        );
      })}
    </section>
  );
}
