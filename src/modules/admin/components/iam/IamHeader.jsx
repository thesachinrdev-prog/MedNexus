import React from 'react';
import { MailPlus, UserPlus } from 'lucide-react';
import Button from '../../../../components/common/Button';

/**
 * Editorial Access Management Header (Section 02).
 * Uses clear human-friendly labels ("Invite Staff", "Add New User")
 * and strong typographic hierarchy without extraneous counters or clutter.
 */
export default function IamHeader({ onOpenInvite, onOpenProvision }) {
  return (
    <header className="pt-1 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
      <div className="min-w-0 space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">
          SYSTEM ADMINISTRATION / ACCESS MANAGEMENT
        </p>

        <h1 className="font-display text-[32px] sm:text-[36px] font-bold tracking-[-0.032em] leading-[1.08] text-[#172B3A]">
          Users &amp; Roles
        </h1>

        <p className="text-[14px] sm:text-[14.5px] text-[#64748B] max-w-2xl leading-relaxed">
          Manage hospital staff accounts, control system access and maintain account security.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenInvite}
          className="h-9.5 sm:h-10 inline-flex items-center gap-2 px-4 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] hover:border-[#CBD5E1] text-[13px] font-medium text-[#172B3A] transition-colors whitespace-nowrap"
        >
          <MailPlus className="w-4 h-4 text-[#64748B] shrink-0" />
          <span>Invite Staff</span>
        </button>

        <Button
          size="sm"
          variant="primary"
          icon={UserPlus}
          onClick={onOpenProvision}
          className="h-9.5 sm:h-10 px-4 text-[13px] font-semibold"
        >
          Add New User
        </Button>
      </div>
    </header>
  );
}
