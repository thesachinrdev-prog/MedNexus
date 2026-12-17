import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  ShieldAlert,
  HeartPulse,
  CalendarClock,
  ClipboardList,
  Pill,
  FlaskConical,
  BedDouble,
  ArrowRight,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import { calculateAge, formatDate } from '../../../utils/formatters';
import { DeskPage, DeskSegmentedTabs, DeskSurface } from '../components/FrontDeskUI';

export default function ReceptionistMedicalHistoryPage() {
  const navigate = useNavigate();
  const {
    patients,
    appointments,
    opVisits,
    prescriptions,
    labRequests,
    admissions,
    getDoctorById,
  } = useHospital();

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(patients[0]?.id || '');
  const [section, setSection] = useState('all');

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients.slice(0, 12);
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.includes(q)
    );
  }, [patients, query]);

  const patient = patients.find((p) => p.id === selectedId) || patients[0];

  const records = useMemo(() => {
    if (!patient) return null;
    return {
      apts: appointments.filter((a) => a.patientId === patient.id),
      ops: opVisits.filter((v) => v.patientId === patient.id),
      rxs: prescriptions.filter((r) => r.patientId === patient.id),
      labs: labRequests.filter((l) => l.patientId === patient.id),
      ips: admissions.filter((a) => a.patientId === patient.id),
    };
  }, [patient, appointments, opVisits, prescriptions, labRequests, admissions]);

  return (
    <DeskPage>
      <PageHeader
        title="Patient Medical History"
        subtitle="Inspect patient allergies, baseline conditions, past visits, prescriptions, and lab summaries for desk coordination."
        actions={
          patient && (
            <button
              type="button"
              onClick={() => navigate(`/receptionist/patients/${patient.id}`)}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              Open Full Patient Profile
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Patient Selector List */}
        <div className="lg:col-span-4">
          <DeskSurface title="Select Patient" subtitle="Search by name, MRN, or phone" noPadding>
            <div className="p-3.5 border-b border-[#F1F5F9]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search patient..."
                  className="w-full h-9 pl-8 pr-3 text-[12.5px] border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white focus:outline-none focus:border-[#147F80]"
                />
              </div>
            </div>
            <div className="divide-y divide-[#F1F5F9] max-h-[540px] overflow-y-auto">
              {filteredPatients.map((p) => {
                const active = p.id === patient?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors ${
                      active ? 'bg-[#F0FDFA]' : 'hover:bg-[#FAFBFC]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={p.fullName} size="xs" />
                      <div className="min-w-0">
                        <p
                          className={`text-[12.5px] font-semibold truncate ${
                            active ? 'text-[#147F80]' : 'text-[#172B3A]'
                          }`}
                        >
                          {p.fullName}
                        </p>
                        <p className="text-[11px] text-[#64748B] font-mono truncate">
                          {p.id} · {calculateAge(p.dob)}y · {p.bloodGroup}
                        </p>
                      </div>
                    </div>
                    <Badge status={p.status} showDot={false} />
                  </button>
                );
              })}
            </div>
          </DeskSurface>
        </div>

        {/* Selected Patient Medical History */}
        <div className="lg:col-span-8 space-y-4">
          {patient && records && (
            <>
              {/* Clinical Summary Header */}
              <div className="rounded-xl border border-[#E5EDF1] bg-white p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <Avatar name={patient.fullName} size="lg" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-[17px] font-semibold text-[#172B3A]">
                          {patient.fullName}
                        </h2>
                        <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#172B3A]">
                          {patient.id}
                        </span>
                        <Badge status={patient.status} />
                      </div>
                      <p className="text-[12px] text-[#64748B] mt-0.5">
                        {calculateAge(patient.dob)} Years · {patient.gender} · Blood Group{' '}
                        <strong className="text-[#172B3A]">{patient.bloodGroup}</strong> ·{' '}
                        {patient.phone}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-[#FEF2F2]/70 border border-[#FECACA] flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-[#DC6262] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B91C1C]">
                        Known Allergies
                      </p>
                      <p className="text-[12.5px] font-medium text-[#172B3A] mt-0.5">
                        {patient.allergies || 'None reported'}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-start gap-2.5">
                    <HeartPulse className="w-4 h-4 text-[#147F80] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Baseline Medical History
                      </p>
                      <p className="text-[12.5px] font-medium text-[#172B3A] mt-0.5">
                        {patient.medicalHistory || 'None reported'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <DeskSegmentedTabs
                layoutId="med-history-tabs"
                value={section}
                onChange={setSection}
                options={[
                  { id: 'all', label: 'Overview' },
                  { id: 'ops', label: 'OP Visits', count: records.ops.length },
                  { id: 'apts', label: 'Consultations', count: records.apts.length },
                  { id: 'rxs', label: 'Prescriptions', count: records.rxs.length },
                  { id: 'labs', label: 'Lab Reports', count: records.labs.length },
                  { id: 'ips', label: 'IP Admissions', count: records.ips.length },
                ]}
              />

              {(section === 'all' || section === 'ops') && (
                <DeskSurface
                  title="Outpatient Visits"
                  action={<ClipboardList className="w-4 h-4 text-[#147F80]" />}
                >
                  {records.ops.length === 0 ? (
                    <p className="text-[12.5px] text-[#64748B]">No OP visits recorded.</p>
                  ) : (
                    <div className="divide-y divide-[#F1F5F9] -my-2">
                      {records.ops.map((v) => (
                        <div key={v.id} className="py-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11.5px] font-semibold text-[#147F80]">
                              {v.opNumber} · {formatDate(v.visitDate)}
                            </span>
                            <Badge status={v.status} />
                          </div>
                          <p className="text-[13px] font-semibold text-[#172B3A]">
                            {v.diagnosis}
                          </p>
                          <p className="text-[12px] text-[#64748B]">
                            {getDoctorById(v.doctorId)?.name || v.doctorId} ({v.department}) ·{' '}
                            {v.symptoms}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </DeskSurface>
              )}

              {(section === 'all' || section === 'apts') && (
                <DeskSurface
                  title="Consultation History"
                  action={<CalendarClock className="w-4 h-4 text-[#147F80]" />}
                >
                  {records.apts.length === 0 ? (
                    <p className="text-[12.5px] text-[#64748B]">No appointments recorded.</p>
                  ) : (
                    <div className="divide-y divide-[#F1F5F9] -my-2">
                      {records.apts.slice(0, 6).map((a) => (
                        <div
                          key={a.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]"
                        >
                          <div>
                            <p className="font-semibold text-[#172B3A]">
                              {getDoctorById(a.doctorId)?.name || a.doctorId} · {a.department}
                            </p>
                            <p className="text-[11.5px] text-[#64748B]">
                              {formatDate(a.date)} at {a.timeSlot} · {a.reason}
                            </p>
                          </div>
                          <Badge status={a.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </DeskSurface>
              )}

              {(section === 'all' || section === 'rxs') && (
                <DeskSurface
                  title="Prescriptions"
                  action={<Pill className="w-4 h-4 text-[#147F80]" />}
                >
                  {records.rxs.length === 0 ? (
                    <p className="text-[12.5px] text-[#64748B]">No prescriptions on file.</p>
                  ) : (
                    <div className="divide-y divide-[#F1F5F9] -my-2">
                      {records.rxs.map((rx) => (
                        <div
                          key={rx.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]"
                        >
                          <div>
                            <p className="font-semibold text-[#172B3A]">
                              {rx.medication} · {rx.dosage}
                            </p>
                            <p className="text-[11.5px] text-[#64748B]">
                              {rx.frequency} · {rx.duration} · Prescribed{' '}
                              {formatDate(rx.prescribedDate)}
                            </p>
                          </div>
                          <Badge status={rx.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </DeskSurface>
              )}

              {(section === 'all' || section === 'labs') && (
                <DeskSurface
                  title="Laboratory Diagnostics"
                  action={<FlaskConical className="w-4 h-4 text-[#147F80]" />}
                >
                  {records.labs.length === 0 ? (
                    <p className="text-[12.5px] text-[#64748B]">No lab reports recorded.</p>
                  ) : (
                    <div className="divide-y divide-[#F1F5F9] -my-2">
                      {records.labs.map((lab) => (
                        <div
                          key={lab.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]"
                        >
                          <div>
                            <p className="font-semibold text-[#172B3A]">
                              {lab.testName}{' '}
                              <span className="font-mono text-[11px] text-[#64748B]">
                                ({lab.id})
                              </span>
                            </p>
                            <p className="text-[11.5px] text-[#64748B]">
                              Requested {formatDate(lab.requestDate)} · {lab.remarks || lab.department}
                            </p>
                          </div>
                          <Badge status={lab.resultStatus || lab.testStatus} />
                        </div>
                      ))}
                    </div>
                  )}
                </DeskSurface>
              )}

              {(section === 'all' || section === 'ips') && (
                <DeskSurface
                  title="Inpatient Admissions"
                  action={<BedDouble className="w-4 h-4 text-[#147F80]" />}
                >
                  {records.ips.length === 0 ? (
                    <p className="text-[12.5px] text-[#64748B]">No inpatient admissions.</p>
                  ) : (
                    <div className="divide-y divide-[#F1F5F9] -my-2">
                      {records.ips.map((adm) => (
                        <div
                          key={adm.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]"
                        >
                          <div>
                            <p className="font-semibold text-[#172B3A]">
                              {adm.id} · {adm.ward} ({adm.bedNumber})
                            </p>
                            <p className="text-[11.5px] text-[#64748B]">
                              {formatDate(adm.admissionDate)} · {adm.diagnosis}
                            </p>
                          </div>
                          <Badge status={adm.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </DeskSurface>
              )}
            </>
          )}
        </div>
      </div>
    </DeskPage>
  );
}
