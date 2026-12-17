import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Phone, ShieldAlert, Pill, CalendarClock, ArrowRight } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import SearchInput from '../../../components/common/SearchInput';
import DataTable from '../../../components/tables/DataTable';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { calculateAge, formatDate } from '../../../utils/formatters';
import { DocPage, DocSegmentedTabs } from '../components/DoctorUI';

export default function DoctorPatientsPage() {
  const navigate = useNavigate();
  const { activeDoctorId } = useUser();
  const {
    patients,
    appointments,
    admissions,
    opVisits,
    prescriptions,
    labRequests,
    getDoctorById,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [scope, setScope] = useState('assigned');
  const [selectedPatient, setSelectedPatient] = useState(null);

  const assignedIds = useMemo(() => {
    const ids = new Set();
    appointments
      .filter((a) => a.doctorId === activeDoctorId)
      .forEach((a) => ids.add(a.patientId));
    admissions
      .filter((a) => a.doctorId === activeDoctorId)
      .forEach((a) => ids.add(a.patientId));
    opVisits
      .filter((v) => v.doctorId === activeDoctorId)
      .forEach((v) => ids.add(v.patientId));
    return ids;
  }, [appointments, admissions, opVisits, activeDoctorId]);

  const patientStats = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      const consultCount = appointments.filter(
        (a) => a.patientId === p.id && a.status === 'Completed'
      ).length;
      const activeMeds = prescriptions.filter(
        (r) => r.patientId === p.id && r.status === 'Active'
      );
      map[p.id] = { consultCount, activeMeds };
    });
    return map;
  }, [patients, appointments, prescriptions]);

  const filtered = useMemo(() => {
    const base =
      scope === 'assigned'
        ? patients.filter((p) => assignedIds.has(p.id))
        : patients;
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        String(p.fullName || '').toLowerCase().includes(q) ||
        String(p.id || '').toLowerCase().includes(q) ||
        String(p.bloodGroup || '').toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q)
    );
  }, [patients, assignedIds, scope, search]);

  const columns = [
    {
      key: 'fullName',
      label: 'Patient',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5 min-w-[180px]">
          <Avatar name={r.fullName} size="sm" />
          <div>
            <p className="text-[13px] font-semibold text-[#172B3A]">{r.fullName}</p>
            <p className="text-[11px] font-mono text-[#64748B]">{r.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'age',
      label: 'Age / Gender',
      render: (r) => (
        <span className="text-[12.5px] text-[#172B3A] whitespace-nowrap">
          {calculateAge(r.dob)} yrs · {r.gender} ·{' '}
          <strong className="text-[#DC6262]">{r.bloodGroup}</strong>
        </span>
      ),
    },
    {
      key: 'phone',
      label: 'Contact',
      render: (r) => (
        <span className="text-[12px] text-[#64748B] tabular-nums">{r.phone}</span>
      ),
    },
    {
      key: 'allergies',
      label: 'Allergies',
      render: (r) => (
        <span
          className={`text-[12px] font-medium ${
            r.allergies && !r.allergies.toLowerCase().includes('none')
              ? 'text-[#DC6262]'
              : 'text-[#64748B]'
          }`}
        >
          {r.allergies || 'None'}
        </span>
      ),
    },
    {
      key: 'consults',
      label: 'Consults / Meds',
      render: (r) => {
        const st = patientStats[r.id] || { consultCount: 0, activeMeds: [] };
        return (
          <span className="text-[12px] text-[#475569] tabular-nums">
            {st.consultCount} visits · {st.activeMeds.length} active Rx
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Chart',
      align: 'right',
      render: (r) => (
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => navigate(`/doctor/patients/${r.id}`)}
            className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-[#F0FDFA] hover:bg-[#CCFBF1]/70 border border-[#99F6E4] text-[11.5px] font-semibold text-[#147F80] transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Full Chart
          </button>
          <button
            type="button"
            onClick={() => setSelectedPatient(r)}
            className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A] transition-colors"
          >
            Summary
          </button>
        </div>
      ),
    },
  ];

  const selectedTimeline = useMemo(() => {
    if (!selectedPatient) return [];
    const pid = selectedPatient.id;
    return [
      ...appointments
        .filter((a) => a.patientId === pid)
        .map((a) => ({
          id: `a-${a.id}`,
          date: a.date,
          title: `${a.type} · ${a.department}`,
          detail: `${a.reason} (${getDoctorById(a.doctorId)?.name || a.doctorId})`,
          status: a.status,
        })),
      ...opVisits
        .filter((v) => v.patientId === pid)
        .map((v) => ({
          id: `op-${v.id}`,
          date: v.visitDate,
          title: `${v.opNumber} · ${v.diagnosis}`,
          detail: v.prescription,
          status: v.status,
        })),
    ]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 6);
  }, [selectedPatient, appointments, opVisits, getDoctorById]);

  return (
    <DocPage>
      <PageHeader
        title="Patients"
        subtitle="Clinical patient directory with allergies, chronic conditions, active medications, and chronological visit timeline."
      />

      <div className="rounded-[14px] border border-[#E5EDF1] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search patients by name, MRN (PAT-1001), blood group, or phone..."
          className="flex-1 max-w-md"
        />
        <DocSegmentedTabs
          layoutId="doc-pat-scope"
          value={scope}
          onChange={setScope}
          options={[
            { id: 'assigned', label: 'My Panel', count: assignedIds.size },
            { id: 'all', label: 'All Hospital', count: patients.length },
          ]}
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={filtered}
          pageSize={8}
          onRowClick={setSelectedPatient}
        />
      </div>

      {/* Responsive Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((pat) => {
          const st = patientStats[pat.id] || { consultCount: 0, activeMeds: [] };
          return (
            <div
              key={pat.id}
              className="rounded-[14px] border border-[#E5EDF1] bg-white p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={pat.fullName} size="sm" />
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#172B3A] truncate">
                      {pat.fullName}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {pat.id} · {calculateAge(pat.dob)}y · {pat.bloodGroup}
                    </p>
                  </div>
                </div>
                <Badge status={pat.status} />
              </div>

              <p className="text-[12px] text-[#64748B] flex items-center gap-1.5">
                <Phone className="w-3 h-3" /> {pat.phone} · {st.consultCount} consults
              </p>

              <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedPatient(pat)}
                  className="text-[12px] font-medium text-[#64748B]"
                >
                  Quick Summary
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/doctor/patients/${pat.id}`)}
                  className="text-[12px] font-semibold text-[#147F80] inline-flex items-center gap-1"
                >
                  Full Chart <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Patient Quick Clinical Summary Modal */}
      <Modal
        isOpen={Boolean(selectedPatient)}
        onClose={() => setSelectedPatient(null)}
        title={`Clinical Summary · ${selectedPatient?.fullName || ''}`}
        subtitle={`${selectedPatient?.id || ''} · ${calculateAge(selectedPatient?.dob)} yrs · ${
          selectedPatient?.gender || ''
        } · Blood Group ${selectedPatient?.bloodGroup || ''}`}
        size="lg"
        footer={
          selectedPatient && (
            <>
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="h-9 px-3.5 text-[12.5px] font-medium border border-[#E5EDF1] rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const pid = selectedPatient.id;
                  setSelectedPatient(null);
                  navigate(`/doctor/patients/${pid}`);
                }}
                className="h-9 px-4 text-[12.5px] font-semibold bg-[#147F80] text-white rounded-lg inline-flex items-center gap-1.5"
              >
                Open Full EHR Profile
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )
        }
      >
        {selectedPatient && (
          <div className="space-y-4 text-[12.5px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#FEF2F2]/70 border border-[#FECACA] flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#DC6262] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B91C1C]">
                    Known Allergies
                  </p>
                  <p className="font-semibold text-[#172B3A] mt-0.5">
                    {selectedPatient.allergies || 'None known'}
                  </p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Medical History
                </p>
                <p className="font-semibold text-[#172B3A] mt-0.5">
                  {selectedPatient.medicalHistory || 'None reported'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-[12.5px] font-semibold text-[#172B3A] mb-2 flex items-center gap-1.5">
                <Pill className="w-3.5 h-3.5 text-[#147F80]" />
                Current Medications
              </h4>
              <div className="space-y-2">
                {prescriptions.filter((rx) => rx.patientId === selectedPatient.id).length === 0 ? (
                  <p className="text-[#64748B]">No active prescriptions.</p>
                ) : (
                  prescriptions
                    .filter((rx) => rx.patientId === selectedPatient.id)
                    .map((rx) => (
                      <div
                        key={rx.id}
                        className="p-3 rounded-lg border border-[#E5EDF1] flex justify-between items-center gap-2"
                      >
                        <div>
                          <p className="font-semibold text-[#172B3A]">{rx.medication}</p>
                          <p className="text-[11.5px] text-[#64748B]">
                            {rx.dosage} · {rx.frequency} · {rx.duration}
                          </p>
                        </div>
                        <Badge status={rx.status} />
                      </div>
                    ))
                )}
              </div>
            </div>

            <div>
              <h4 className="text-[12.5px] font-semibold text-[#172B3A] mb-2 flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-[#147F80]" />
                Chronological Activity Timeline
              </h4>
              <div className="space-y-2">
                {selectedTimeline.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-[#172B3A]">{item.title}</p>
                      <p className="text-[11.5px] text-[#64748B] mt-0.5">{item.detail}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] text-[#64748B] mb-1">{formatDate(item.date)}</p>
                      <Badge status={item.status} showDot={false} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[12.5px] font-semibold text-[#172B3A] mb-2">
                Recent Laboratory Orders
              </h4>
              <div className="space-y-2">
                {labRequests
                  .filter((l) => l.patientId === selectedPatient.id)
                  .map((l) => (
                    <div
                      key={l.id}
                      className="p-3 rounded-lg border border-[#E5EDF1] flex justify-between items-center"
                    >
                      <div>
                        <p className="font-semibold text-[#172B3A]">{l.testName}</p>
                        <p className="text-[11.5px] text-[#64748B]">{formatDate(l.requestDate)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge status={l.testStatus} />
                        <Badge status={l.resultStatus} />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DocPage>
  );
}
