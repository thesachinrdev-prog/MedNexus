import React, { useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import Badge from '../../../../components/common/Badge';
import Avatar from '../../../../components/common/Avatar';
import { formatDate } from '../../../../utils/formatters';

export default function ClinicalOverviewTab({
  patient,
  consultations = [],
  diagnoses = [],
  activeMedications = [],
  latestVital,
  labRequests = [],
  getDoctorById,
  onSelectTab,
  onOpenEncounter,
}) {
  const [notesExpanded, setNotesExpanded] = useState(false);

  const activeConditions = diagnoses.filter((d) => d.status === 'Active');
  const historicalConditions = diagnoses.filter((d) => d.status !== 'Active');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT COLUMN: ACTIVE CONDITIONS, CURRENT MEDICATIONS, RECENT CONSULTATIONS */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#172B3A]">
              Active &amp; Documented Conditions
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('diagnoses')}
              className="text-xs font-medium text-[#147F80] hover:underline inline-flex items-center gap-1"
            >
              Diagnoses <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-[#F1F6F9]">
            {activeConditions.length === 0 ? (
              <p className="px-4 py-4 text-xs text-[#64748B]">
                {patient.medicalHistory || 'No active conditions recorded.'}
              </p>
            ) : (
              activeConditions.map((cond) => (
                <div key={cond.id} className="px-4 py-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#172B3A]">
                      {cond.name}
                      {cond.icdCode && (
                        <span className="ml-2 font-mono text-[11px] font-normal text-[#64748B]">
                          [{cond.icdCode}]
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {cond.physician} · Recorded {formatDate(cond.date)}
                    </p>
                  </div>
                  <Badge status={cond.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#172B3A]">
              Current Medications
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('prescriptions')}
              className="text-xs font-medium text-[#147F80] hover:underline inline-flex items-center gap-1"
            >
              All Rx <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {activeMedications.length === 0 ? (
            <p className="px-4 py-4 text-xs text-[#64748B]">No active prescriptions logged.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#F1F6F9] text-[10.5px] uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Medication</th>
                  <th className="px-4 py-2.5 font-medium">Regimen</th>
                  <th className="px-4 py-2.5 font-medium">Prescribed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {activeMedications.map((rx) => {
                  const doc = getDoctorById(rx.doctorId);
                  return (
                    <tr key={rx.id} className="hover:bg-[#FAFBFC]">
                      <td className="px-4 py-3 font-semibold text-[#172B3A]">{rx.medication}</td>
                      <td className="px-4 py-3 text-[#64748B]">
                        {rx.dosage} · {rx.frequency} ({rx.duration})
                      </td>
                      <td className="px-4 py-3 text-[#172B3A]">{doc?.name || rx.doctorId}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#172B3A]">
              Recent Clinical Encounters
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('consultations')}
              className="text-xs font-medium text-[#147F80] hover:underline inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {consultations.length === 0 ? (
            <p className="px-4 py-4 text-xs text-[#64748B]">No outpatient consultations recorded.</p>
          ) : (
            <div className="divide-y divide-[#F1F6F9]">
              {consultations.slice(0, 3).map((enc) => {
                const doc = getDoctorById(enc.doctorId);
                return (
                  <button
                    key={enc.id}
                    type="button"
                    onClick={() => onOpenEncounter(enc)}
                    className="w-full px-4 py-3 text-left hover:bg-[#FAFBFC] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={doc?.name || enc.doctorId} src={doc?.photo} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172B3A] truncate">
                          {enc.diagnosis || 'Outpatient Encounter'}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {doc?.name || enc.doctorId} · {enc.department} · {formatDate(enc.visitDate)}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#147F80] shrink-0">Open →</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: ALLERGIES, LATEST VITALS, RECENT LABS, EXPANDABLE CLINICAL NOTES */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#172B3A]">
              Latest Recorded Vitals
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('vitals')}
              className="text-xs font-medium text-[#147F80] hover:underline"
            >
              Flowsheet →
            </button>
          </div>

          {!latestVital ? (
            <p className="px-4 py-4 text-xs text-[#64748B]">No vital signs recorded.</p>
          ) : (
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[10.5px] text-[#64748B]">Blood Pressure</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {latestVital.systolic}/{latestVital.diastolic} mmHg
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] text-[#64748B]">Heart Rate</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {latestVital.heartRate} bpm
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] text-[#64748B]">Respiratory Rate</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {latestVital.respiratoryRate ? `${latestVital.respiratoryRate} breaths/min` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] text-[#64748B]">Temperature &amp; SpO2</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {latestVital.temperatureF} °F · {latestVital.spo2 ? `${latestVital.spo2}%` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] text-[#64748B]">Height &amp; Weight</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {latestVital.heightCm ? `${latestVital.heightCm} cm` : '—'} · {latestVital.weightKg} kg
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] text-[#64748B]">BMI</p>
                  <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                    {latestVital.bmi} kg/m²
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#64748B] pt-2.5 border-t border-[#F1F6F9] tabular-nums">
                Recorded {formatDate(latestVital.date)} {latestVital.time ? `at ${latestVital.time}` : ''} · {latestVital.source}
              </p>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#172B3A]">
              Recent Investigations
            </h2>
            <button
              type="button"
              onClick={() => onSelectTab('labs')}
              className="text-xs font-medium text-[#147F80] hover:underline"
            >
              Lab Reports →
            </button>
          </div>

          {labRequests.length === 0 ? (
            <p className="px-4 py-4 text-xs text-[#64748B]">No laboratory investigations ordered.</p>
          ) : (
            <div className="divide-y divide-[#F1F6F9]">
              {labRequests.slice(0, 4).map((lab) => (
                <div key={lab.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#172B3A] truncate">{lab.testName}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {lab.id} · {formatDate(lab.requestDate)}
                    </p>
                  </div>
                  <Badge status={lab.resultStatus} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expandable Secondary Clinical Notes & Prior History */}
        <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setNotesExpanded((v) => !v)}
            className="w-full px-4 py-3 bg-[#FAFBFC] flex items-center justify-between text-left"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#172B3A]">
              Clinical Alerts &amp; Prior History
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#64748B] transition-transform ${
                notesExpanded ? 'rotate-180 text-[#147F80]' : ''
              }`}
            />
          </button>

          {notesExpanded && (
            <div className="p-4 border-t border-[#E5EDF1] space-y-3 text-xs">
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                  Allergy Alert
                </p>
                <p className="font-semibold text-[#DC6262] mt-0.5">
                  {patient.allergies || 'No known drug allergies recorded'}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                  Documented History
                </p>
                <p className="text-[#172B3A] mt-0.5 leading-relaxed">
                  {patient.medicalHistory || 'None logged.'}
                </p>
              </div>
              {historicalConditions.length > 0 && (
                <div>
                  <p className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-medium">
                    Resolved / Past Diagnoses
                  </p>
                  <ul className="mt-1 space-y-1 text-[#64748B]">
                    {historicalConditions.map((h) => (
                      <li key={h.id}>
                        {h.name} ({h.status}, {formatDate(h.date)})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
