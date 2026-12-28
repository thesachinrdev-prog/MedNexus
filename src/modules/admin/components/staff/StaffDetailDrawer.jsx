import React from 'react';
import {
  IdCard,
  Building2,
  Phone,
  Mail,
  Clock,
  Calendar,
  ShieldAlert,
  Activity,
  Edit3,
  Briefcase,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import Button from '../../../../components/common/Button';
import { AdminDrawer } from '../AdminUI';
import { formatDate } from '../../../../utils/formatters';

const STAFF_STATUSES = ['On Duty', 'In Shift', 'Available', 'On Leave'];

/**
 * Right-side Staff Profile Drawer presenting employee details, shift roster, contact/emergency
 * info, status toggle, and real linked hospital activity.
 */
export default function StaffDetailDrawer({
  staffMember,
  onClose,
  onStatusChange,
  onEdit,
  assignedPatientsCount = 0,
  recentRecords = [],
}) {
  return (
    <AdminDrawer
      isOpen={Boolean(staffMember)}
      onClose={onClose}
      title={staffMember?.name || 'Staff Profile'}
      subtitle={
        staffMember
          ? `${staffMember.id} · ${staffMember.employeeCode || 'EMP'} · ${staffMember.department}`
          : ''
      }
      badge={staffMember ? <Badge status={staffMember.status} /> : null}
      widthClass="max-w-[540px]"
      footer={
        staffMember && (
          <div className="w-full flex items-center justify-between gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={Edit3}
              onClick={() => onEdit(staffMember)}
            >
              Edit Staff Record
            </Button>
            <Button size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        )
      }
    >
      {staffMember && (
        <div className="space-y-4">
          {/* 1. Deep Navy Employee Hero Card */}
          <div className="rounded-xl bg-gradient-to-br from-[#102630] via-[#172B3A] to-[#124549] p-4 text-white space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="rounded-full p-0.5 ring-2 ring-[#2DD4BF]/40 shrink-0">
                <Avatar name={staffMember.name} src={staffMember.photo} size="lg" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-semibold truncate">{staffMember.name}</h4>
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white/15 text-[#5EEAD4]">
                    {staffMember.id}
                  </span>
                </div>
                <p className="text-xs text-[#5EEAD4] font-medium mt-0.5">
                  {staffMember.designation}
                </p>
                <p className="text-[11px] text-[#CBD5E1] mt-0.5">
                  {staffMember.employmentType || 'Full-Time Permanent'} · {staffMember.department}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/15 text-center">
              <div className="rounded-lg bg-white/10 px-2 py-2">
                <p className="text-[10px] text-[#94A3B8]">Code</p>
                <p className="font-mono text-xs font-semibold text-white mt-0.5 truncate">
                  {staffMember.employeeCode || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-white/10 px-2 py-2">
                <p className="text-[10px] text-[#94A3B8]">Role</p>
                <p className="text-xs font-semibold text-[#5EEAD4] mt-0.5 truncate">
                  {staffMember.role}
                </p>
              </div>
              <div className="rounded-lg bg-white/10 px-2 py-2">
                <p className="text-[10px] text-[#94A3B8]">Assigned Care</p>
                <p className="text-xs font-semibold text-[#FDE68A] tabular-nums mt-0.5">
                  {assignedPatientsCount} patient{assignedPatientsCount === 1 ? '' : 's'}
                </p>
              </div>
            </div>
          </div>

          {/* 2. Quick Availability & Shift Control */}
          <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                Shift Availability Status
              </p>
              <span className="text-[11px] font-medium text-[#147F80]">{staffMember.shift}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STAFF_STATUSES.map((st) => {
                const active = staffMember.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onStatusChange(staffMember.id, st)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-medium border text-center transition-colors ${
                      active
                        ? 'bg-[#F0FDFA] border-[#147F80] text-[#147F80] font-semibold'
                        : 'bg-white border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Employee & Department Details */}
          <div className="rounded-xl border border-[#E5EDF1] bg-white p-4 space-y-3 text-xs">
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] flex items-center gap-1.5 pb-2 border-b border-[#F1F5F7]">
              <Briefcase className="w-3.5 h-3.5 text-[#147F80]" />
              Employment &amp; Department Details
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-[#147F80]" /> Department
                </p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{staffMember.department}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <IdCard className="w-3 h-3 text-[#147F80]" /> Functional Role
                </p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{staffMember.role}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#147F80]" /> Shift Schedule
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5">{staffMember.shift}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#147F80]" /> Date Joined
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  {formatDate(staffMember.joinDate)}
                </p>
              </div>
            </div>
          </div>

          {/* 4. Contact & Emergency Contact */}
          <div className="rounded-xl border border-[#E5EDF1] bg-white p-4 space-y-3 text-xs">
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] flex items-center gap-1.5 pb-2 border-b border-[#F1F5F7]">
              <Phone className="w-3.5 h-3.5 text-[#147F80]" />
              Contact &amp; Emergency Information
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-[#64748B]">Phone Number</p>
                <p className="font-medium text-[#172B3A] mt-0.5 tabular-nums">
                  {staffMember.phone || 'Not recorded'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#147F80]" /> Email Address
                </p>
                <p className="font-medium text-[#172B3A] mt-0.5 truncate">
                  {staffMember.email || 'Not recorded'}
                </p>
              </div>
              <div className="sm:col-span-2 p-2.5 rounded-lg bg-[#FFFBEB]/60 border border-[#FDE68A]/80 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-[#92400E]">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span>
                    <strong>Emergency Contact:</strong>{' '}
                    {staffMember.emergencyContactName
                      ? `${staffMember.emergencyContactName}${
                          staffMember.emergencyContactPhone
                            ? ` · ${staffMember.emergencyContactPhone}`
                            : ''
                        }`
                      : 'Hospital HR on file'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Linked Hospital Activity */}
          <div className="rounded-xl border border-[#E5EDF1] bg-white p-4 space-y-2.5 text-xs">
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] flex items-center gap-1.5 pb-2 border-b border-[#F1F5F7]">
              <Activity className="w-3.5 h-3.5 text-[#147F80]" />
              Relevant Operational Activity
            </h5>
            {recentRecords.length === 0 ? (
              <p className="text-[#64748B]">
                No logged transactions or shift handoffs matched for this staff member yet.
              </p>
            ) : (
              <div className="space-y-2">
                {recentRecords.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172B3A] truncate">{item.title}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{item.subtitle}</p>
                    </div>
                    <span className="text-[10.5px] text-[#64748B] shrink-0">{item.meta}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminDrawer>
  );
}
