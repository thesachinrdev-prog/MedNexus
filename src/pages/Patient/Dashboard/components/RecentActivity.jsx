import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '../../../../utils/formatters';

export default function RecentActivity({ activities = [] }) {
  const navigate = useNavigate();

  return (
    <section
      aria-label="Recent Health Activity"
      className="bg-white border border-[#E5EDF1] rounded-[12px] p-5"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F6F9]">
        <div>
          <h2 className="text-[15px] font-semibold text-[#172B3A]">Recent Health Activity</h2>
          <p className="text-[12px] text-[#64748B] mt-0.5">Chronological record events</p>
        </div>
        <Link
          to="/patient/records"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#147F80] hover:underline shrink-0"
        >
          Health Report
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {activities.length === 0 ? (
        <p className="text-[12.5px] text-[#64748B] py-6">No clinical activity recorded yet.</p>
      ) : (
        <ol className="relative mt-4 space-y-4 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-[#E5EDF1]">
          {activities.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="relative pl-5">
              <span
                className="absolute left-0 top-1.5 w-[11px] h-[11px] rounded-full bg-white border-2 border-[#147F80]"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => navigate(item.to)}
                className="w-full text-left group rounded-lg -mx-2 px-2 py-1 hover:bg-[#FAFBFC] transition-colors"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#172B3A] group-hover:text-[#147F80] truncate transition-colors">
                    {item.title}
                  </p>
                  <span className="text-[11px] text-[#64748B] tabular-nums shrink-0">
                    {formatDate(item.date, 'DD MMM')}
                  </span>
                </div>
                <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                  <span className="text-[#147F80] font-medium">{item.kind}</span>
                  {' · '}
                  {item.meta}
                </p>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
