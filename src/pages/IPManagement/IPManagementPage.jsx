import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import {
  BedDouble,
  Plus,
  Search,
  Eye,
  ArrowLeftRight,
  LogOut,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate, formatINR } from '../../utils/formatters';

export default function IPManagementPage() {
  const navigate = useNavigate();
  const {
    admissions,
    patients,
    doctors,
    beds,
    departments,
    getPatientById,
    getDoctorById,
    admitPatient,
    transferPatientBed,
    dischargePatient,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [wardFilter, setWardFilter] = useState('All');

  const [admitOpen, setAdmitOpen] = useState(false);
  const [transferTarget, setTransferTarget] = useState(null);
  const [transferBedId, setTransferBedId] = useState('');
  const [dischargeTarget, setDischargeTarget] = useState(null);

  const availableBeds = useMemo(
    () => beds.filter((b) => b.status === 'Available' || b.status === 'Reserved'),
    [beds]
  );

  const wards = useMemo(() => {
    const set = new Set(beds.map((b) => b.ward));
    return ['All', ...Array.from(set)];
  }, [beds]);

  const kpis = useMemo(() => {
    const active = admissions.filter((a) => a.status !== 'Discharged').length;
    const underTreatment = admissions.filter((a) => a.status === 'Under Treatment').length;
    const readyDischarge = admissions.filter((a) => a.status === 'Ready for Discharge').length;
    const discharged = admissions.filter((a) => a.status === 'Discharged').length;
    return { active, underTreatment, readyDischarge, discharged };
  }, [admissions]);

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
        adm.bedNumber.toLowerCase().includes(q) ||
        adm.diagnosis.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || adm.status === statusFilter;
      const matchesWard = wardFilter === 'All' || adm.ward === wardFilter;
      return matchesSearch && matchesStatus && matchesWard;
    });
  }, [admissions, search, statusFilter, wardFilter, getPatientById, getDoctorById]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (admitOpen) {
      reset({
        patientId: patients[0]?.id || '',
        doctorId: doctors[0]?.id || '',
        department: doctors[0]?.department || departments[0]?.name || 'General Medicine',
        bedId: availableBeds[0]?.id || '',
        admissionDate: dayjs().format('YYYY-MM-DD'),
        expectedDischargeDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
        admissionReason: '',
        diagnosis: '',
        status: 'Admitted',
        notes: '',
      });
    }
  }, [admitOpen, reset, patients, doctors, departments, availableBeds]);

  const handleAdmit = (values) => {
    const res = admitPatient(values);
    if (res) setAdmitOpen(false);
  };

  const handleTransfer = (e) => {
    e.preventDefault();
    if (!transferTarget || !transferBedId) return;
    const ok = transferPatientBed(transferTarget.id, transferBedId);
    if (ok) {
      setTransferTarget(null);
      setTransferBedId('');
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'Admission ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{r.id}</span>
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
              <p className="text-xs font-semibold text-ink-primary">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-slate-500">{r.patientId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'ward',
      label: 'Ward & Bed',
      sortable: true,
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-ink-primary">{r.ward}</p>
          <p className="text-[11px] text-teal-700 font-mono">
            Bed {r.bedNumber} · Room {r.roomNumber}
          </p>
        </div>
      ),
    },
    {
      key: 'doctorId',
      label: 'Attending Doctor',
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-ink-primary">{getDoctorById(r.doctorId)?.name}</p>
          <p className="text-[11px] text-slate-500">{r.department}</p>
        </div>
      ),
    },
    {
      key: 'admissionDate',
      label: 'Admitted / Est. Discharge',
      sortable: true,
      render: (r) => (
        <div className="text-xs whitespace-nowrap">
          <p className="text-ink-primary font-medium">{formatDate(r.admissionDate)}</p>
          <p className="text-[11px] text-slate-500">Est: {formatDate(r.expectedDischargeDate)}</p>
        </div>
      ),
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
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => navigate(`/ip-management/${r.id}`)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
            title="Admission Details"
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
                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50"
                title="Transfer Bed / Ward"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDischargeTarget(r)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
                title="Discharge Patient"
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
    <div className="space-y-5">
      <PageHeader
        title="Inpatient (IP) Management"
        subtitle="Track ward admissions, bed allocations, inter-ward transfers, and patient discharges."
        actions={
          <button
            type="button"
            onClick={() => setAdmitOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Admit Patient
          </button>
        }
      />

      {/* IP KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Active Inpatients"
          value={kpis.active}
          change={`${availableBeds.length} beds free`}
          comparison="currently admitted"
          trend="up"
          icon={BedDouble}
          accentColor="blue"
        />
        <KpiCard
          title="Under Treatment"
          value={kpis.underTreatment}
          change="Monitored"
          comparison="active care plans"
          trend="up"
          icon={Activity}
          accentColor="teal"
        />
        <KpiCard
          title="Ready for Discharge"
          value={kpis.readyDischarge}
          change="Action Needed"
          comparison="awaiting clearance"
          trend="up"
          icon={CheckCircle2}
          accentColor="amber"
        />
        <KpiCard
          title="Discharged History"
          value={kpis.discharged}
          change="Completed"
          comparison="closed admissions"
          trend="up"
          icon={LogOut}
          accentColor="emerald"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by admission ID, patient, doctor, bed, or diagnosis..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/70 focus:bg-white focus:outline-none focus:border-teal-600"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Admitted">Admitted</option>
            <option value="Under Treatment">Under Treatment</option>
            <option value="Ready for Discharge">Ready for Discharge</option>
            <option value="Discharged">Discharged</option>
          </select>

          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
          >
            {wards.map((w) => (
              <option key={w} value={w}>
                {w === 'All' ? 'All Wards' : w}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredAdmissions}
        pageSize={8}
        onRowClick={(r) => navigate(`/ip-management/${r.id}`)}
      />

      {/* Admit Patient Modal */}
      <Modal
        isOpen={admitOpen}
        onClose={() => setAdmitOpen(false)}
        title="Admit Patient & Allocate Bed"
        subtitle="Allocating a bed automatically synchronizes ward occupancy."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAdmitOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admit-form"
              disabled={availableBeds.length === 0}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 rounded-lg"
            >
              Confirm Admission
            </button>
          </>
        }
      >
        <form id="admit-form" onSubmit={handleSubmit(handleAdmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Patient *</label>
            <select
              {...register('patientId', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Attending Doctor *</label>
            <select
              {...register('doctorId', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department *</label>
            <select
              {...register('department', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Allocate Bed ({availableBeds.length} available) *
            </label>
            <select
              {...register('bedId', { required: 'Please select an available bed' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {availableBeds.length === 0 ? (
                <option value="">No beds available</option>
              ) : (
                availableBeds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bedNumber} · {b.ward} (Room {b.roomNumber}) — {formatINR(b.dailyRate)}/day
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Admission Date *</label>
            <input
              type="date"
              {...register('admissionDate', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Expected Discharge Date</label>
            <input
              type="date"
              {...register('expectedDischargeDate')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Admission Reason *</label>
            <input
              type="text"
              placeholder="Primary reason for inpatient admission..."
              {...register('admissionReason', { required: 'Admission reason is required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            {errors.admissionReason && (
              <p className="text-[11px] text-red-600 mt-1">{errors.admissionReason.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Working Diagnosis *</label>
            <input
              type="text"
              placeholder="Clinical diagnosis..."
              {...register('diagnosis', { required: 'Diagnosis is required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </form>
      </Modal>

      {/* Transfer Ward / Bed Modal */}
      <Modal
        isOpen={Boolean(transferTarget)}
        onClose={() => setTransferTarget(null)}
        title={`Transfer Patient · ${transferTarget?.id || ''}`}
        subtitle={`Currently in ${transferTarget?.ward} (${transferTarget?.bedNumber})`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setTransferTarget(null)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="transfer-form"
              disabled={!transferBedId}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
            >
              Confirm Transfer
            </button>
          </>
        }
      >
        <form id="transfer-form" onSubmit={handleTransfer} className="space-y-3">
          <p className="text-xs text-slate-600">
            Select a target bed for{' '}
            <strong>{getPatientById(transferTarget?.patientId)?.fullName}</strong>. The current bed will be
            released automatically.
          </p>
          <select
            value={transferBedId}
            onChange={(e) => setTransferBedId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            {availableBeds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bedNumber} · {b.ward} (Room {b.roomNumber})
              </option>
            ))}
          </select>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(dischargeTarget)}
        onClose={() => setDischargeTarget(null)}
        onConfirm={() => dischargeTarget && dischargePatient(dischargeTarget.id)}
        title="Discharge Inpatient"
        message={`Confirm discharge for ${getPatientById(dischargeTarget?.patientId)?.fullName}? Bed ${dischargeTarget?.bedNumber} in ${dischargeTarget?.ward} will be released immediately.`}
        confirmLabel="Confirm Discharge"
        variant="primary"
      />
    </div>
  );
}

