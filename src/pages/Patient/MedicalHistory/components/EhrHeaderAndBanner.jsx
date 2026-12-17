import React from 'react';
import { Download, Printer } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import SearchInput from '../../../../components/common/SearchInput';
import { formatDate } from '../../../../utils/formatters';
import { computeAge } from './EhrHelpers';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../patientUi';

export default function EhrHeaderAndBanner({
  patient,
  primaryDoctor,
  activeConditions = [],
  activeMedications = [],
  lastUpdated,
  search,
  onSearchChange,
  onExportPdf,
}) {
  return (
    <div className="space-y-4">
      {/* Workstation Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <Avatar name={patient.fullName} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-[#172B3A] leading-none">
                Health Report
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#F1F6F9] border border-[#E5EDF1] font-mono text-[11px] font-semibold text-[#147F80]">
                UHID: {patient.id}
              </span>
            </div>

            <p className="text-xs text-[#64748B] mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold text-[#172B3A]">{patient.fullName}</span>
              <span>· {computeAge(patient.dob)} / {patient.gender}</span>
              <span>· DOB {formatDate(patient.dob)}</span>
              <span>· Registered {formatDate(patient.registrationDate)}</span>
              {lastUpdated && (
                <span className="tabular-nums">· Last updated {formatDate(lastUpdated)}</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="w-full sm:w-64">
            <SearchInput
              value={search}
              onChange={onSearchChange}
              placeholder="Search consultations, labs, Rx..."
            />
          </div>
          <button type="button" onClick={onExportPdf} className={PRIMARY_BUTTON}>
            <Download className="w-3.5 h-3.5" />
            Export EHR
          </button>
          <button type="button" onClick={() => window.print()} className={SECONDARY_BUTTON}>
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Compact Clinical Banner (Dense HIS Bar) */}
      <div className="bg-white border border-[#E5EDF1] rounded-[14px] px-5 py-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs shadow-[0_2px_10px_rgba(23,43,58,0.025)]">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            Primary Physician
          </p>
          <p className="font-semibold text-[#172B3A] mt-0.5 truncate">
            {primaryDoctor?.name || 'Not assigned'}
          </p>
        </div>

        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            Blood Group
          </p>
          <p className="font-semibold text-[#172B3A] mt-0.5">
            {patient.bloodGroup || 'Unrecorded'}
          </p>
        </div>

        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            Known Allergies
          </p>
          <p
            className={`font-semibold mt-0.5 truncate ${
              patient.allergies && patient.allergies.toLowerCase() !== 'none known'
                ? 'text-[#DC5555]'
                : 'text-[#172B3A]'
            }`}
          >
            {patient.allergies || 'None recorded'}
          </p>
        </div>

        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            Active Conditions
          </p>
          <p className="font-medium text-[#172B3A] mt-0.5 truncate">
            {activeConditions.length > 0
              ? activeConditions.map((c) => c.name).join(', ')
              : patient.medicalHistory || 'None active'}
          </p>
        </div>

        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            Active Medications
          </p>
          <p className="font-medium text-[#147F80] mt-0.5 truncate">
            {activeMedications.length > 0
              ? `${activeMedications.length} active (${activeMedications[0].medication})`
              : 'None active'}
          </p>
        </div>

        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            Emergency Contact
          </p>
          <p className="font-medium text-[#172B3A] mt-0.5 truncate">
            {patient.emergencyContact || patient.phone || 'Not logged'}
          </p>
        </div>
      </div>
    </div>
  );
}
