import React from 'react';
import Button from '../../../components/common/Button';

/**
 * Unified Operations Module Header with clear typographic hierarchy,
 * contextual operational readout, subtle secondary triggers, and one prominent CTA.
 */
export default function OperationsPageHeader({
  eyebrow = 'Hospital Operations',
  title,
  description,
  operationalMeta = [],
  secondaryActions = [],
  primaryAction,
}) {
  return (
    <header className="pb-4 border-b border-[#E5EDF1] flex flex-col xl:flex-row xl:items-end justify-between gap-4">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
          <span className="font-semibold uppercase tracking-[0.11em] text-[#147F80]">
            {eyebrow}
          </span>
          {operationalMeta.map((item) => (
            <React.Fragment key={item.label}>
              <span className="text-[#CBD5E1]" aria-hidden="true">
                &middot;
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                {item.dot && <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />}
                <span>{item.label}</span>
              </span>
            </React.Fragment>
          ))}
        </div>

        <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
          {title}
        </h1>

        {description && (
          <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {secondaryActions.map((act) => (
          <button
            key={act.label}
            type="button"
            onClick={act.onClick}
            className={`h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
              act.active
                ? 'bg-[#172B3A] border-[#172B3A] text-white font-semibold'
                : 'bg-white border-[#E5EDF1] hover:border-[#CBD5E1] text-[#172B3A] hover:bg-[#FAFBFC]'
            }`}
          >
            {act.icon && <act.icon className="w-3.5 h-3.5 shrink-0" />}
            <span>{act.label}</span>
          </button>
        ))}

        {primaryAction && (
          <Button
            size="sm"
            variant="primary"
            icon={primaryAction.icon}
            onClick={primaryAction.onClick}
            className="h-9"
          >
            {primaryAction.label}
          </Button>
        )}
      </div>
    </header>
  );
}
