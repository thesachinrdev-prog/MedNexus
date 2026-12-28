import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  UserPlus,
  Download,
  FileText,
  Search,
} from 'lucide-react';
import { EASE_OUT } from '../../../utils/motion';

/**
 * Editorial EHR Masthead, Separate 5-Metric Census Strip, and Standalone Tab Navigation.
 * Prioritizes clear hierarchy, Geist typography, and zero visual clutter.
 */
export default function PatientRegistryHeader({
  overview,
  totalOpVisits,
  availableBedsCount,
  todayLabel,
  viewTab,
  onViewTabChange,
  filteredCount,
  totalReportsCount,
  activeLens,
  onSelectTotal,
  onSelectNewToday,
  onSelectOutpatient,
  onSelectAdmitted,
  onSelectAwaiting,
  onFocusSearch,
  onExportCSV,
  onExportPDF,
  onAddPatient,
}) {
  const shouldReduceMotion = useReducedMotion();

  const censusMetrics = [
    {
      id: 'All',
      label: 'Registered Patients',
      value: overview.total,
      description: 'Active central EHR registry',
      onClick: onSelectTotal,
    },
    {
      id: 'newToday',
      label: 'New Registrations',
      value: overview.newToday,
      description: `Added ${todayLabel}`,
      onClick: onSelectNewToday,
    },
    {
      id: 'Outpatient',
      label: 'OP Patients Today',
      value: overview.opToday,
      description: `${totalOpVisits} total OP visits`,
      onClick: onSelectOutpatient,
    },
    {
      id: 'Admitted',
      label: 'Inpatients',
      value: overview.admitted,
      description: `${availableBedsCount} beds available`,
      onClick: onSelectAdmitted,
    },
    {
      id: 'awaiting',
      label: 'Consultation Queue',
      value: overview.awaitingConsult,
      description: 'Scheduled appointments today',
      onClick: onSelectAwaiting,
    },
  ];

  const tabs = [
    { id: 'directory', label: 'Clinical Index', count: filteredCount },
    { id: 'overview', label: 'Cohort & Trends' },
    { id: 'reports', label: 'Document Vault', count: totalReportsCount },
  ];

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
      className="space-y-5"
    >
      {/* 1. Clean Editorial Page Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E5EDF1]">
        <div className="min-w-0 space-y-1.5">
          <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
            Patient Management
          </h1>
          <p className="text-[14px] text-[#64748B] max-w-2xl leading-relaxed">
            Manage registered patient identities, clinical priority, outpatient intake, and inpatient admissions.
          </p>
        </div>

        {/* Proportionate Header Action Bar (36px uniform height) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onFocusSearch}
            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#CBD5E1] text-[13px] font-medium text-[#172B3A] transition-colors duration-150"
          >
            <Search className="w-4 h-4 text-[#64748B]" strokeWidth={1.85} />
            <span>Find Record</span>
          </button>

          <button
            type="button"
            onClick={onExportCSV}
            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#CBD5E1] text-[13px] font-medium text-[#172B3A] transition-colors duration-150"
          >
            <Download className="w-4 h-4 text-[#64748B]" strokeWidth={1.85} />
            <span>CSV Export</span>
          </button>

          {onExportPDF && (
            <button
              type="button"
              onClick={onExportPDF}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-[#FAFBFC] border border-[#E5EDF1] hover:border-[#CBD5E1] text-[13px] font-medium text-[#172B3A] transition-colors duration-150"
            >
              <FileText className="w-4 h-4 text-[#64748B]" strokeWidth={1.85} />
              <span>Census PDF</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAddPatient}
            className="h-9 inline-flex items-center gap-1.5 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-[13px] font-semibold text-white transition-colors duration-150"
          >
            <UserPlus className="w-4 h-4" strokeWidth={1.9} />
            <span>Add New Patient</span>
          </button>
        </div>
      </header>

      {/* 2. Standalone 5-Metric Census Overview Strip */}
      <section
        aria-label="Patient Registry Statistics"
        className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E5EDF1]">
          {censusMetrics.map((m) => {
            const active = activeLens === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={m.onClick}
                className={`relative px-5 py-4 text-left transition-colors duration-150 ${
                  active ? 'bg-[#F0FDFA]/60' : 'hover:bg-[#FAFBFC]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2.5px] bg-[#147F80]"
                  />
                )}
                <p className="text-[12.5px] font-medium text-[#64748B] truncate">
                  {m.label}
                </p>
                <p className="mt-2 font-display text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] text-[#172B3A] tabular-nums leading-none">
                  {m.value}
                </p>
                <p className="mt-1.5 text-[12px] text-[#64748B] truncate">
                  {m.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Visually Separate Horizontal Section Navigation */}
      <div className="border-b border-[#E5EDF1]">
        <nav aria-label="Patient Management Sections" className="flex items-center gap-6 overflow-x-auto">
          {tabs.map((tab) => {
            const active = viewTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onViewTabChange(tab.id)}
                className={`relative py-3 text-[13.5px] font-semibold whitespace-nowrap inline-flex items-center gap-2 transition-colors duration-150 ${
                  active ? 'text-[#147F80]' : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11.5px] font-mono font-medium tabular-nums ${
                      active
                        ? 'bg-[#E6F4F3] text-[#147F80]'
                        : 'bg-[#F1F5F7] text-[#64748B]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="patient-underline-tab"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 36 }
                    }
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#147F80]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </motion.div>
  );
}
