import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '../../../../utils/formatters';

function getDeltaText(curr, prev, formatter) {
  if (!curr || !prev) return null;
  return formatter(curr, prev);
}

export default function HealthSummary({ patient, latest, previous }) {
  const recordedLabel = latest?.date ? formatDate(latest.date, 'DD MMM YYYY') : 'Not recorded';

  const rows = [
    {
      label: 'Blood Pressure',
      value: latest ? `${latest.systolic}/${latest.diastolic} mmHg` : 'Not recorded',
      meta: latest
        ? `${recordedLabel}${
            previous
              ? ` · ${
                  getDeltaText(latest, previous, (c, p) => {
                    const d = Number(c.systolic) - Number(p.systolic);
                    return d === 0 ? 'stable' : `${d > 0 ? '+' : ''}${d} sys`;
                  }) || ''
                }`
              : ''
          }`
        : null,
    },
    {
      label: 'Heart Rate',
      value: latest ? `${latest.heartRate} bpm` : 'Not recorded',
      meta: latest ? recordedLabel : null,
    },
    {
      label: 'Body Weight',
      value: latest ? `${latest.weightKg} kg` : 'Not recorded',
      meta: latest
        ? `${recordedLabel}${
            previous
              ? ` · ${
                  getDeltaText(latest, previous, (c, p) => {
                    const d = (Number(c.weightKg) - Number(p.weightKg)).toFixed(1);
                    return Number(d) === 0 ? 'unchanged' : `${Number(d) > 0 ? '+' : ''}${d} kg`;
                  }) || ''
                }`
              : ''
          }`
        : null,
    },
    {
      label: 'BMI',
      value: latest ? `${latest.bmi} kg/m²` : 'Not recorded',
      meta: latest ? recordedLabel : null,
    },
    {
      label: 'Blood Group',
      value: patient.bloodGroup || 'Unrecorded',
      meta: 'Patient file',
    },
    {
      label: 'Known Allergies',
      value: patient.allergies || 'None recorded',
      meta: 'Recorded profile alert',
    },
  ];

  return (
    <section
      aria-label="Health at a Glance"
      className="bg-white border border-[#E5EDF1] rounded-[12px] p-5"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F6F9]">
        <div>
          <h2 className="text-[15px] font-semibold text-[#172B3A]">Health at a Glance</h2>
          <p className="text-[12px] text-[#64748B] mt-0.5">Latest recorded clinical summary</p>
        </div>
        <Link
          to="/patient/health-history"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#147F80] hover:underline shrink-0"
        >
          View Health Analytics
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <dl className="divide-y divide-[#F1F6F9]">
        {rows.map((r) => (
          <div key={r.label} className="py-2.5 flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              <dt className="text-[12.5px] text-[#64748B]">{r.label}</dt>
              {r.meta && (
                <p className="text-[11px] text-[#94A3B8] tabular-nums mt-0.5 truncate">{r.meta}</p>
              )}
            </div>
            <dd className="text-[13.5px] font-semibold text-[#172B3A] tabular-nums text-right max-w-[175px] truncate">
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
