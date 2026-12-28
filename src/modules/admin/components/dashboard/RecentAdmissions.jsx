import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, ArrowRight } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import { formatDate } from '../../../../utils/formatters';

export default function RecentAdmissions({ admissions = [] }) {
  const navigate = useNavigate();

  return (
    <section className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.04)] overflow-hidden flex flex-col">
      <div className="px-5 py-3.5 border-b border-[#E5EDF1] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <BedDouble className="w-4 h-4 text-[#D97706] shrink-0" strokeWidth={2} />
          <div className="min-w-0">
            <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-[#172B3A] truncate">
              Recent Admissions
            </h2>
            <p className="text-[11.5px] text-[#64748B] truncate">
              Active inpatient ward stays
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/ip-management')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#147F80] hover:text-[#0F6B6C] transition-colors shrink-0"
        >
          View All <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {admissions.length === 0 ? (
        <div className="px-5 py-10 text-center text-xs text-[#64748B]">
          No active inpatient admissions recorded.
        </div>
      ) : (
        <div className="divide-y divide-[#F1F5F7]">
          {admissions.map((adm) => (
            <button
              key={adm.id}
              type="button"
              onClick={() => navigate(`/admin/ip-management/${adm.id}`)}
              className="w-full text-left px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F7F9FA] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar name={adm.patientName} size="xs" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold text-[#172B3A] truncate">
                      {adm.patientName}
                    </p>
                    <span className="font-mono text-[10.5px] font-semibold text-[#147F80] shrink-0">
                      {adm.patientId}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                    {adm.ward} &middot;{' '}
                    <span className="font-mono font-semibold text-[#172B3A]">{adm.bedNumber}</span>
                    <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
                    <span className="tabular-nums">{formatDate(adm.admissionDate)}</span>
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <Badge status={adm.status} />
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
