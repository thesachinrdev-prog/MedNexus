import React from 'react';
import { formatDate } from '../../../../utils/formatters';

function DiagnosisSection({ title, items = [], emptyText }) {
  return (
    <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
        <h3 className="font-semibold text-[#172B3A]">{title}</h3>
        <span className="text-[#64748B] tabular-nums">{items.length}</span>
      </div>

      {items.length === 0 ? (
        <p className="px-4 py-4 text-xs text-[#64748B]">{emptyText}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#F1F6F9] text-[10.5px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Diagnosis &amp; Code</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium">Physician</th>
                <th className="px-4 py-2.5 font-medium">Related Encounter</th>
                <th className="px-4 py-2.5 font-medium">Clinical Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F6F9]">
              {items.map((d) => (
                <tr key={d.id} className="hover:bg-[#FAFBFC]">
                  <td className="px-4 py-3 font-semibold text-[#172B3A]">
                    {d.name}
                    {d.icdCode && (
                      <span className="ml-2 font-mono text-[11px] font-normal text-[#147F80]">
                        {d.icdCode}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#64748B] tabular-nums whitespace-nowrap">
                    {formatDate(d.date)}
                  </td>
                  <td className="px-4 py-3 text-[#172B3A] whitespace-nowrap">{d.physician}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#147F80] whitespace-nowrap">
                    {d.relatedEncounter || '—'}
                  </td>
                  <td className="px-4 py-3 text-[#64748B] max-w-[280px]">{d.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function DiagnosesTab({ diagnoses = [] }) {
  const active = diagnoses.filter((d) => d.status === 'Active');
  const resolved = diagnoses.filter((d) => d.status === 'Resolved');
  const historical = diagnoses.filter((d) => d.status === 'Historical');

  return (
    <div className="space-y-6">
      <DiagnosisSection
        title="Active Medical Conditions"
        items={active}
        emptyText="No active diagnoses currently flagged."
      />
      <DiagnosisSection
        title="Resolved Conditions"
        items={resolved}
        emptyText="No resolved conditions recorded."
      />
      <DiagnosisSection
        title="Historical Medical Conditions"
        items={historical}
        emptyText="No prior historical conditions recorded."
      />
    </div>
  );
}
