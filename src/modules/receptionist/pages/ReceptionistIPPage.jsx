import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  BedDouble,
  Bed,
  Plus,
  Search,
  ArrowLeftRight,
  LogOut,
  Eye,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatDate, formatINR } from '../../../utils/formatters';
import {
  DeskPage,
  DeskSegmentedTabs,
  DeskStatCard,
  DeskSurface,
} from '../components/FrontDeskUI';

export default function ReceptionistIPPage() {
  const navigate = useNavigate();
  const {
    admissions,
    admissionRequests,
    beds,
    patients,
    doctors,
    departments,
    getPatientById,
    getDoctorById,
    admitPatient,
    createAdmissionRequest,
    allocateAdmissionRequest,
    transferPatientBed,
    dischargePatient,
  } = useHospital();

  const [tab, setTab] = useState('admissions');
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('All');

  // Direct Admission / Request Allocation Modal
  const [admitOpen, setAdmitOpen] = useState(false);
  const [allocatingRequest, setAllocatingRequest] = useState(null);
  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [department, setDepartment] = useState(doctors[0]?.department || 'General Medicine');
  const [selectedWard, setSelectedWard] = useState('All');
  const [bedId, setBedId] = useState('');
  const [reason, setReason] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [expectedDischargeDate, setExpectedDischargeDate] = useState(
    dayjs().add(3, 'day').format('YYYY-MM-DD')
  );

  // Request Modal
  const [reqOpen, setReqOpen] = useState(false);
  const [reqPatientId, setReqPatientId] = useState(patients[0]?.id || '');
  const [reqDoctorId, setReqDoctorId] = useState(doctors[0]?.id || '');
  const [reqWard, setReqWard] = useState('General Ward');
  const [reqPriority, setReqPriority] = useState('Routine');
  const [reqDiagnosis, setReqDiagnosis] = useState('');
  const [reqReason, setReqReason] = useState('');

  // Transfer & Discharge
  const [transferTarget, setTransferTarget] = useState(null);
  const [transferBedId, setTransferBedId] = useState('');
  const [dischargeTarget, setDischargeTarget] = useState(null);

  const wards = useMemo(
    () => ['All', ...Array.from(new Set(beds.map((b) => b.ward)))],
    [beds]
  );

  const availableBeds = useMemo(
    () => beds.filter((b) => b.status === 'Available' || b.status === 'Reserved'),
    [beds]
  );

  const filteredModalBeds = useMemo(
    () =>
      availableBeds.filter((b) => selectedWard === 'All' || b.ward === selectedWard),
    [availableBeds, selectedWard]
  );

  const pendingRequests = useMemo(
    () => (admissionRequests || []).filter((r) => r.status === 'Pending Bed'),
    [admissionRequests]
  );

  const kpis = useMemo(() => {
    const active = admissions.filter((a) => a.status !== 'Discharged').length;
    const readyDischarge = admissions.filter((a) => a.status === 'Ready for Discharge').length;
    return {
      active,
      pendingReqs: pendingRequests.length,
      availableBeds: availableBeds.length,
      readyDischarge,
    };
  }, [admissions, pendingRequests, availableBeds]);

  const filteredAdmissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admissions.filter((adm) => {
      const pat = getPatientById(adm.patientId);
      const doc = getDoctorById(adm.doctorId);
      const matchesSearch =
        !q ||
        adm.id.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q) ||
        adm.bedNumber.toLowerCase().includes(q);
      const matchesWard = wardFilter === 'All' || adm.ward === wardFilter;
      return matchesSearch && matchesWard;
    });
  }, [admissions, search, wardFilter, getPatientById, getDoctorById]);

  const wardSummary = useMemo(() => {
    return wards
      .filter((w) => w !== 'All')
      .map((ward) => {
        const list = beds.filter((b) => b.ward === ward);
        const free = list.filter((b) => b.status === 'Available').length;
        const occupied = list.filter((b) => b.status === 'Occupied').length;
        return { ward, list, free, occupied, total: list.length };
      });
  }, [beds, wards]);

  const openDirectAdmit = () => {
    setAllocatingRequest(null);
    setPatientId(patients[0]?.id || '');
    setDoctorId(doctors[0]?.id || '');
    setDepartment(doctors[0]?.department || departments[0]?.name || 'General Medicine');
    setSelectedWard('All');
    setBedId(availableBeds[0]?.id || '');
    setReason('');
    setDiagnosis('');
    setAdmitOpen(true);
  };

  const openAllocateRequest = (req) => {
    setAllocatingRequest(req);
    setPatientId(req.patientId);
    setDoctorId(req.doctorId);
    setDepartment(req.department);
    setSelectedWard(req.preferredWard || 'All');
    const matchBed =
      availableBeds.find((b) => b.ward === req.preferredWard) || availableBeds[0];
    setBedId(matchBed?.id || '');
    setReason(req.reason || '');
    setDiagnosis(req.diagnosis || '');
    setAdmitOpen(true);
  };

  const handleConfirmAdmission = (e) => {
    e.preventDefault();
    const chosenBedId = bedId || filteredModalBeds[0]?.id;
    if (!chosenBedId) return;

    if (allocatingRequest) {
      const created = allocateAdmissionRequest(allocatingRequest.id, chosenBedId, {
        admissionReason: reason,
        diagnosis,
        expectedDischargeDate,
      });
      if (created) setAdmitOpen(false);
    } else {
      const created = admitPatient({
        patientId,
        doctorId,
        department,
        bedId: chosenBedId,
        admissionReason: reason.trim() || 'Inpatient admission',
        diagnosis: diagnosis.trim() || 'Under evaluation',
        expectedDischargeDate,
        status: 'Admitted',
      });
      if (created) setAdmitOpen(false);
    }
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    const doc = getDoctorById(reqDoctorId);
    createAdmissionRequest({
      patientId: reqPatientId,
      doctorId: reqDoctorId,
      department: doc?.department || 'General Medicine',
      preferredWard: reqWard,
      priority: reqPriority,
      diagnosis: reqDiagnosis.trim() || 'Pending IP assessment',
      reason: reqReason.trim() || 'Bed coordination requested',
    });
    setReqOpen(false);
    setReqDiagnosis('');
    setReqReason('');
  };

  const columns = [
    {
      key: 'id',
      label: 'Admission No.',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-[11.5px] font-semibold px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E5EDF1] text-[#172B3A]">
          {r.id}
        </span>
      ),
    },
    {
      key: 'patientId',
      label: 'Patient',
      sortable: true,
      sortValue: (r) => getPatientById(r.patientId)?.fullName || r.patientId,
      render: (r) => {
        const pat = getPatientById(r.patientId);
        return (
          <div className="flex items-center gap-2.5 min-w-[160px]">
            <Avatar name={pat?.fullName || r.patientId} size="xs" />
            <div>
              <p className="text-[12.5px] font-semibold text-[#172B3A]">
                {pat?.fullName || r.patientId}
              </p>
              <p className="text-[11px] text-[#64748B] font-mono">{r.patientId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'bedNumber',
      label: 'Ward & Bed',
      sortable: true,
      render: (r) => (
        <div>
          <p className="text-[12.5px] font-semibold text-[#172B3A]">{r.bedNumber}</p>
          <p className="text-[11px] text-[#64748B]">{r.ward}</p>
        </div>
      ),
    },
    {
      key: 'doctorId',
      label: 'Attending Doctor',
      render: (r) => {
        const doc = getDoctorById(r.doctorId);
        return (
          <div>
            <p className="text-[12.5px] font-medium text-[#172B3A]">{doc?.name || r.doctorId}</p>
            <p className="text-[11px] text-[#64748B]">{r.department}</p>
          </div>
        );
      },
    },
    {
      key: 'admissionDate',
      label: 'Admitted',
      sortable: true,
      render: (r) => <span className="text-[12px] tabular-nums">{formatDate(r.admissionDate)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => navigate(`/receptionist/ip/${r.id}`)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="View Admission"
          >
            <Eye className="w-4 h-4" />
          </button>
          {r.status !== 'Discharged' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setTransferTarget(r);
                  setTransferBedId(availableBeds[0]?.id || '');
                }}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#EFF6FF]"
                title="Transfer Bed"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDischargeTarget(r)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#159B70] hover:bg-[#ECFDF5]"
                title="Complete Discharge"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <DeskPage>
      <PageHeader
        title="IP Admission Coordination"
        subtitle="Coordinate bed requests, allocate ward beds, generate ADM numbers, and track inpatient status."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReqOpen(true)}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A]"
            >
              <AlertCircle className="w-3.5 h-3.5 text-[#147F80]" />
              Log Admission Request
            </button>
            <button
              type="button"
              onClick={openDirectAdmit}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Admit & Assign Bed
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <DeskStatCard label="Active Inpatients" value={kpis.active} icon={BedDouble} tone="blue" />
        <DeskStatCard
          label="Pending Bed Requests"
          value={kpis.pendingReqs}
          icon={AlertCircle}
          tone="amber"
          onClick={() => setTab('requests')}
        />
        <DeskStatCard
          label="Available / Reserved Beds"
          value={kpis.availableBeds}
          icon={Bed}
          tone="teal"
          onClick={() => setTab('beds')}
        />
        <DeskStatCard
          label="Ready for Discharge"
          value={kpis.readyDischarge}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Sub-view Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <DeskSegmentedTabs
          layoutId="ip-coord-tabs"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'admissions', label: 'Admissions Registry', count: admissions.length },
            { id: 'requests', label: 'Admission Requests', count: pendingRequests.length },
            { id: 'beds', label: 'Bed Availability Map', count: availableBeds.length },
          ]}
        />

        {tab === 'admissions' && (
          <div className="flex items-center gap-2">
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ADM ID, patient, bed..."
                className="w-full h-9 pl-8 pr-3 text-[12.5px] border border-[#E5EDF1] rounded-lg bg-white"
              />
            </div>
            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white"
            >
              {wards.map((w) => (
                <option key={w} value={w}>
                  {w === 'All' ? 'All Wards' : w}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {tab === 'admissions' && (
        <DataTable
          columns={columns}
          data={filteredAdmissions}
          pageSize={8}
          onRowClick={(r) => navigate(`/receptionist/ip/${r.id}`)}
        />
      )}

      {tab === 'requests' && (
        <DeskSurface
          title="Pending Admission Requests"
          subtitle="Allocate a ward bed to convert a pending clinical request into an active admission."
        >
          {pendingRequests.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#64748B]">
              All inpatient admission requests have been allocated beds.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingRequests.map((req) => {
                const pat = getPatientById(req.patientId);
                const doc = getDoctorById(req.doctorId);
                return (
                  <div
                    key={req.id}
                    className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC]/70 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E5EDF1] text-[#172B3A]">
                            {req.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                              req.priority === 'Urgent'
                                ? 'bg-[#FEF2F2] text-[#DC6262] border-[#FECACA]'
                                : 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                            }`}
                          >
                            {req.priority}
                          </span>
                        </div>
                        <p className="mt-2 text-[14px] font-semibold text-[#172B3A]">
                          {pat?.fullName || req.patientId}
                        </p>
                        <p className="text-[11.5px] text-[#64748B]">
                          {doc?.name || req.doctorId} · {req.department}
                        </p>
                      </div>
                      <Badge status="Pending" label="Pending Bed" />
                    </div>

                    <div className="text-[12px] text-[#475569] space-y-1">
                      <p>
                        <strong className="text-[#172B3A]">Preferred Ward:</strong>{' '}
                        {req.preferredWard}
                      </p>
                      <p>
                        <strong className="text-[#172B3A]">Diagnosis:</strong> {req.diagnosis}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#E5EDF1] flex items-center justify-between">
                      <span className="text-[11px] text-[#64748B]">
                        Requested {dayjs(req.requestedAt).format('hh:mm A')}
                      </span>
                      <button
                        type="button"
                        onClick={() => openAllocateRequest(req)}
                        className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold"
                      >
                        Allocate Ward & Bed
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DeskSurface>
      )}

      {tab === 'beds' && (
        <div className="space-y-4">
          {wardSummary.map((w) => (
            <DeskSurface
              key={w.ward}
              title={w.ward}
              subtitle={`${w.free} available · ${w.occupied} occupied · ${w.total} total beds`}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {w.list.map((b) => {
                  const occupant = b.assignedPatientId
                    ? getPatientById(b.assignedPatientId)
                    : null;
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        b.status === 'Available'
                          ? 'bg-[#ECFDF5]/60 border-[#A7F3D0]'
                          : b.status === 'Occupied'
                          ? 'bg-white border-[#E5EDF1]'
                          : 'bg-[#FFFBEB]/60 border-[#FDE68A]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[12px] font-semibold text-[#172B3A]">
                          {b.bedNumber}
                        </span>
                        <Badge status={b.status} showDot={false} />
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#64748B] truncate">
                        {occupant ? occupant.fullName : `${formatINR(b.dailyRate)}/day`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </DeskSurface>
          ))}
        </div>
      )}

      {/* Admit & Assign Bed Modal */}
      <Modal
        isOpen={admitOpen}
        onClose={() => setAdmitOpen(false)}
        title={
          allocatingRequest
            ? `Allocate Bed for Request ${allocatingRequest.id}`
            : 'Coordinate IP Admission'
        }
        subtitle="Select ward & available bed to generate an ADM-XXXX admission number."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAdmitOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium text-[#64748B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="ip-admit-form"
              className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              Confirm Admission & Allocate Bed
            </button>
          </>
        }
      >
        <form id="ip-admit-form" onSubmit={handleConfirmAdmission} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Patient *
              </label>
              <select
                value={patientId}
                disabled={Boolean(allocatingRequest)}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white disabled:bg-[#F8FAFC]"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Admitting Doctor *
              </label>
              <select
                value={doctorId}
                onChange={(e) => {
                  setDoctorId(e.target.value);
                  const d = getDoctorById(e.target.value);
                  if (d) setDepartment(d.department);
                }}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Filter Ward
              </label>
              <select
                value={selectedWard}
                onChange={(e) => {
                  setSelectedWard(e.target.value);
                  setBedId('');
                }}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {wards.map((w) => (
                  <option key={w} value={w}>
                    {w === 'All' ? 'All Wards' : w}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Select Available Bed *
              </label>
              <select
                value={bedId || filteredModalBeds[0]?.id || ''}
                onChange={(e) => setBedId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {filteredModalBeds.length === 0 ? (
                  <option value="">No available beds in selected ward</option>
                ) : (
                  filteredModalBeds.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bedNumber} · {b.ward} ({formatINR(b.dailyRate)}/day)
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Provisional Diagnosis
              </label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Primary admitting diagnosis"
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Expected Discharge Date
              </label>
              <input
                type="date"
                min={dayjs().format('YYYY-MM-DD')}
                value={expectedDischargeDate}
                onChange={(e) => setExpectedDischargeDate(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
              Admission Reason / Notes
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Telemetry observation & IV therapy"
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
            />
          </div>
        </form>
      </Modal>

      {/* Log Admission Request Modal */}
      <Modal
        isOpen={reqOpen}
        onClose={() => setReqOpen(false)}
        title="Log IP Admission Request"
        subtitle="Queue an admission request for ward bed coordination."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReqOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px] font-medium text-[#64748B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="ip-req-form"
              className="h-9 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              Add to Queue
            </button>
          </>
        }
      >
        <form id="ip-req-form" onSubmit={handleCreateRequest} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">Patient</label>
              <select
                value={reqPatientId}
                onChange={(e) => setReqPatientId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">Doctor</label>
              <select
                value={reqDoctorId}
                onChange={(e) => setReqDoctorId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Preferred Ward
              </label>
              <select
                value={reqWard}
                onChange={(e) => setReqWard(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                {wards
                  .filter((w) => w !== 'All')
                  .map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                Priority
              </label>
              <select
                value={reqPriority}
                onChange={(e) => setReqPriority(e.target.value)}
                className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
              Clinical Reason / Diagnosis
            </label>
            <input
              type="text"
              value={reqDiagnosis}
              onChange={(e) => setReqDiagnosis(e.target.value)}
              placeholder="e.g., Post-op recovery & monitoring"
              className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
            />
          </div>
        </form>
      </Modal>

      {/* Bed Transfer Modal */}
      <Modal
        isOpen={Boolean(transferTarget)}
        onClose={() => setTransferTarget(null)}
        title={transferTarget ? `Transfer Bed · ${transferTarget.id}` : ''}
        subtitle="Move inpatient to another available ward bed."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setTransferTarget(null)}
              className="h-9 px-3.5 rounded-lg border border-[#E5EDF1] text-[12.5px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (transferTarget && transferBedId) {
                  transferPatientBed(transferTarget.id, transferBedId);
                  setTransferTarget(null);
                }
              }}
              className="h-9 px-4 rounded-lg bg-[#147F80] text-white text-[12.5px] font-semibold"
            >
              Transfer Bed
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-[12.5px] text-[#475569]">
            Current bed: <strong>{transferTarget?.bedNumber}</strong> ({transferTarget?.ward})
          </p>
          <select
            value={transferBedId}
            onChange={(e) => setTransferBedId(e.target.value)}
            className="w-full h-10 px-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-white"
          >
            {availableBeds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bedNumber} · {b.ward} ({formatINR(b.dailyRate)}/day)
              </option>
            ))}
          </select>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(dischargeTarget)}
        onClose={() => setDischargeTarget(null)}
        onConfirm={() => {
          if (dischargeTarget) {
            dischargePatient(dischargeTarget.id);
            setDischargeTarget(null);
          }
        }}
        title="Confirm Inpatient Discharge"
        message={
          dischargeTarget
            ? `Complete discharge for ${
                getPatientById(dischargeTarget.patientId)?.fullName || dischargeTarget.patientId
              } and release bed ${dischargeTarget.bedNumber}?`
            : ''
        }
        confirmLabel="Confirm Discharge"
      />
    </DeskPage>
  );
}
