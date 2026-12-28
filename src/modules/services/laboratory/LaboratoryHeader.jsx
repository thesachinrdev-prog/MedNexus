import React from 'react';
import { BookOpen, ClipboardCheck, Plus } from 'lucide-react';
import dayjs from 'dayjs';
import Button from '../../../components/common/Button';

/**
 * Focused Editorial Workspace Header for Laboratory Management.
 * Avoids repeating KPI metric counts above the Summary section so each band holds distinct information.
 */
export default function LaboratoryHeader({
  metrics,
  activeTab,
  onSelectTab,
  onNewRequest,
}) {
  const { total = 0, uniquePatients = 0, awaitingSignOff = 0 } = metrics || {};

  return (
    <header className="pt-1 pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#64748B]">
          <span>Clinical Services</span>
          <span className="text-[#CBD5E1]">/</span>
          <span className="text-[#147F80]">Laboratory Diagnostics</span>
          <span className="text-[#CBD5E1]">&middot;</span>
          <span className="normal-case tracking-normal font-medium text-[#64748B]">
            {dayjs().format('DD MMM YYYY')} &middot; {total} active orders across {uniquePatients} patients
          </span>
        </div>

        <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.12] text-[#172B3A]">
          Laboratory Management
        </h1>

        <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
          Coordinate diagnostic orders, sample collection, analyzer runs, and pathologist verification across every patient requisition.
        </p>
      </div>

      {/* Clear Action Hierarchy */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onSelectTab('directory')}
          className={`h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg border text-[13px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'directory'
              ? 'bg-[#172B3A] border-[#172B3A] text-white'
              : 'bg-white border-[#E5EDF1] hover:border-[#CBD5E1] hover:bg-[#FAFBFC] text-[#172B3A]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Test Formulary</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('results')}
          className={`h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg border text-[13px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'results'
              ? 'bg-[#172B3A] border-[#172B3A] text-white'
              : 'bg-white border-[#E5EDF1] hover:border-[#CBD5E1] hover:bg-[#FAFBFC] text-[#172B3A]'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Results &amp; Verify</span>
          {awaitingSignOff > 0 && (
            <span
              className={`font-mono text-[11px] tabular-nums ml-0.5 ${
                activeTab === 'results' ? 'text-white/85' : 'text-[#147F80] font-semibold'
              }`}
            >
              ({awaitingSignOff})
            </span>
          )}
        </button>

        <Button
          size="sm"
          variant="primary"
          icon={Plus}
          onClick={onNewRequest}
          className="h-9 px-4 text-[13px] font-semibold"
        >
          New Test Request
        </Button>
      </div>
    </header>
  );
}
