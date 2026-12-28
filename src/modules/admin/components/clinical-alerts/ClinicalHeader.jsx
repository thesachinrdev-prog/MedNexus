import React from 'react';
import dayjs from 'dayjs';
import {
  Plus,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  ShieldAlert,
} from 'lucide-react';

/**
 * Compact professional Clinical Operations Header for Critical Care Alerts.
 */
export default function ClinicalHeader({
  activeCount,
  criticalCount,
  lastUpdatedAt,
  alertSoundEnabled,
  onToggleSound,
  onOpenSettings,
  onRaiseAlert,
}) {
  const formattedUpdated = lastUpdatedAt
    ? dayjs(lastUpdatedAt).format('hh:mm:ss A')
    : dayjs().format('hh:mm:ss A');

  return (
    <header className="pb-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
          <span className="font-semibold uppercase tracking-[0.11em] text-[#147F80] inline-flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            Clinical Operations &amp; Monitoring
          </span>
          <span className="text-[#CBD5E1]" aria-hidden="true">/</span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              criticalCount > 0 ? 'text-[#DC2626]' : 'text-[#16A37A]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                criticalCount > 0 ? 'bg-[#DC2626]' : 'bg-[#16A37A]'
              }`}
            />
            {criticalCount > 0
              ? `${criticalCount} Critical Alert${criticalCount > 1 ? 's' : ''} Requiring Action`
              : 'All Critical Thresholds Normal'}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
            Critical Care Alerts
          </h1>
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-white border border-[#E5EDF1] text-[#172B3A] tabular-nums">
            {activeCount} Active
          </span>
        </div>

        <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
          Monitor patient alerts, triage severity levels, assign responsible physicians, manage escalations, and review audited clinical response timelines.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleSound}
          title={alertSoundEnabled ? 'Mute critical alert chime' : 'Enable optional critical alert chime'}
          className={`h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
            alertSoundEnabled
              ? 'bg-[#F0FDFA] border-[#CCFBF1] text-[#147F80]'
              : 'bg-white border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A]'
          }`}
        >
          {alertSoundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{alertSoundEnabled ? 'Chime On' : 'Muted'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-[#FAFCFD] border border-[#E5EDF1] hover:border-[#CBD5E1] text-xs font-medium text-[#172B3A] transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#64748B]" />
          <span>Response SLAs</span>
        </button>

        <button
          type="button"
          onClick={onRaiseAlert}
          className="h-9 inline-flex items-center gap-1.5 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.99] text-xs font-semibold text-white shadow-[0_2px_6px_rgba(220,38,38,0.28)] transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Raise Alert</span>
        </button>
      </div>
    </header>
  );
}
