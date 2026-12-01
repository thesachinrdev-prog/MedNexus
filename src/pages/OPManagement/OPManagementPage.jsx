import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import {
  ClipboardList,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Users,
  Stethoscope,
  Edit3,
  Eye,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/formatters';

export default function OPManagementPage() {
  const {
    opVisits,
    patients,
    doctors,
    departments,
    getPatientById,
    getDoctorById,
    registerOPVisit,
    updateOPVisit,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);
  const [viewVisit, setViewVisit] = useState(null);

  const today = dayjs().format('YYYY-MM-DD');

  const kpis = useMemo(() => {
    const todays = opVisits.filter((v) => v.visitDate === today);
    const completed = opVisits.filter((v) => v.status === 'Completed').length;
    const waiting = opVisits.filter((v) => v.status === 'Waiting' || v.status === 'In Consultation').length;
    const pending = opVisits.filter((v) => v.status === 'Pending').length;
    return {
      todaysCount: todays.length,
      completed,
      waiting,
      pending,
    };
  }, [opVisits, today]);

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opVisits.filter((v) => {
      const pat = getPatientById(v.patientId);
      const doc = getDoctorById(v.doctorId);
      const matchesSearch =
        !q ||
        v.opNumber.toLowerCase().includes(q) ||
        (pat?.fullName || '').toLowerCase().includes(q) ||
        (doc?.name || '').toLowerCase().includes(q) ||
        v.diagnosis.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
      const matchesDept = deptFilter === 'All' || v.department === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [opVisits, search, statusFilter, deptFilter, getPatientById, getDoctorById]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  const selectedDept = watch('department');
  const deptDoctors = useMemo(
    () => doctors.filter((d) => !selectedDept || d.department === selectedDept),
    [doctors, selectedDept]
  );

  useEffect(() => {
    if (formOpen) {
      if (editingVisit) {
        reset({ ...editingVisit });
      } else {
        const initDept = departments[0]?.name || 'General Medicine';
        const firstDoc = doctors.find((d) => d.department === initDept) || doctors[0];
        reset({
          patientId: patients[0]?.id || '',
          department: initDept,
          doctorId: firstDoc?.id || '',
          visitDate: today,
          symptoms: '',
          diagnosis: '',
          prescription: '',
          followUpDate: '',
          status: 'Waiting',
        });
      }
    }
  }, [formOpen, editingVisit, reset, departments, doctors, patients, today]);

  useEffect(() => {
    if (!formOpen) return;
    const currentDoc = watch('doctorId');
    if (deptDoctors.length > 0 && !deptDoctors.some((d) => d.id === currentDoc)) {
      setValue('doctorId', deptDoctors[0].id);
    }
  }, [selectedDept, deptDoctors, formOpen, setValue, watch]);

  const onSubmit = (values) => {
    if (editingVisit) {
      updateOPVisit(editingVisit.id, values);
    } else {
      registerOPVisit(values);
    }
    setFormOpen(false);
    setEditingVisit(null);
  };

  const columns = [
    {
      key: 'opNumber',
      label: 'OP Number',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded">
          {r.opNumber}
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
              <p className="text-xs font-semibold text-ink-primary">{pat?.fullName || r.patientId}</p>
              <p className="text-[11px] text-slate-500">{r.patientId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'doctorId',
      label: 'Doctor & Dept',
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-ink-primary">{getDoctorById(r.doctorId)?.name}</p>
          <p className="text-[11px] text-slate-500">{r.department}</p>
        </div>
      ),
    },
    {
      key: 'visitDate',
      label: 'Visit Date',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-700">{formatDate(r.visitDate)}</span>,
    },
    {
      key: 'diagnosis',
      label: 'Diagnosis',
      render: (r) => (
        <p className="text-xs text-slate-700 max-w-[210px] truncate" title={r.diagnosis}>
          {r.diagnosis || 'Pending evaluation'}
        </p>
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
            onClick={() => setViewVisit(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
            title="View OP Slip"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingVisit(r);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50"
            title="Update Consultation"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          {r.status !== 'Completed' && (
            <button
              type="button"
              onClick={() => updateOPVisit(r.id, { status: 'Completed' })}
              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
              title="Complete Consultation"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Outpatient (OP) Management"
        subtitle="Manage walk-in registrations, OP token generation, consultations, and e-prescriptions."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingVisit(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            New OP Registration
          </button>
        }
      />

      {/* 4 OP KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Today's OP Registrations"
          value={kpis.todaysCount}
          change="Active Desk"
          comparison="tokens issued today"
          trend="up"
          icon={ClipboardList}
          accentColor="teal"
        />
        <KpiCard
          title="Completed Consultations"
          value={kpis.completed}
          change="Signed off"
          comparison="prescriptions issued"
          trend="up"
          icon={CheckCircle2}
          accentColor="emerald"
        />
        <KpiCard
          title="Waiting / In-Room"
          value={kpis.waiting}
          change="Live Queue"
          comparison="awaiting doctor"
          trend="up"
          icon={Users}
          accentColor="blue"
        />
        <KpiCard
          title="Pending Follow-ups"
          value={kpis.pending}
          change="Pending"
          comparison="clinical review"
          trend="up"
          icon={Clock}
          accentColor="amber"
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
            placeholder="Search by OP number, patient, doctor, or diagnosis..."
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
            <option value="Waiting">Waiting</option>
            <option value="In Consultation">In Consultation</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredVisits}
        pageSize={8}
        onRowClick={(r) => setViewVisit(r)}
      />

      {/* OP Registration / Consultation Form Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingVisit(null);
        }}
        title={editingVisit ? `Update Consultation · ${editingVisit.opNumber}` : 'New OP Registration'}
        subtitle="OP token number is auto-generated upon registration."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="op-form"
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
            >
              {editingVisit ? 'Save Consultation' : 'Generate OP Token'}
            </button>
          </>
        }
      >
        <form id="op-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Doctor *</label>
            <select
              {...register('doctorId', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {deptDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Visit Date *</label>
            <input
              type="date"
              {...register('visitDate', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Presenting Symptoms *</label>
            <textarea
              rows={2}
              placeholder="Chief complaints and duration..."
              {...register('symptoms', { required: 'Symptoms are required' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            {errors.symptoms && <p className="text-[11px] text-red-600 mt-1">{errors.symptoms.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Clinical Diagnosis</label>
            <input
              type="text"
              placeholder="Provisional or confirmed diagnosis..."
              {...register('diagnosis')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Prescription Details</label>
            <textarea
              rows={2}
              placeholder="Medication name, dosage, frequency, and duration..."
              {...register('prescription')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Follow-up Date</label>
            <input
              type="date"
              {...register('followUpDate')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Consultation Status</label>
            <select
              {...register('status')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="Waiting">Waiting</option>
              <option value="In Consultation">In Consultation</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* OP Slip Preview Modal */}
      <Modal
        isOpen={Boolean(viewVisit)}
        onClose={() => setViewVisit(null)}
        title={`OP Consultation Record · ${viewVisit?.opNumber || ''}`}
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setViewVisit(null)}
            className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg"
          >
            Close
          </button>
        }
      >
        {viewVisit && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <p className="font-semibold text-ink-primary text-sm">
                  {getPatientById(viewVisit.patientId)?.fullName}
                </p>
                <p className="text-slate-500 mt-0.5">
                  {getDoctorById(viewVisit.doctorId)?.name} · {viewVisit.department}
                </p>
              </div>
              <Badge status={viewVisit.status} />
            </div>
            <div className="space-y-2.5">
              <div>
                <p className="text-slate-500 font-medium">Symptoms</p>
                <p className="text-ink-primary mt-0.5">{viewVisit.symptoms}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium">Diagnosis</p>
                <p className="text-ink-primary font-semibold mt-0.5">
                  {viewVisit.diagnosis || 'Pending clinical evaluation'}
                </p>
              </div>
              <div>
                <p className="text-slate-500 font-medium">Prescription</p>
                <p className="text-ink-primary mt-0.5 p-3 rounded-lg bg-teal-50/50 border border-teal-100">
                  {viewVisit.prescription || 'None issued yet'}
                </p>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 text-slate-500">
                <span>Visit Date: {formatDate(viewVisit.visitDate)}</span>
                <span>Follow-up: {viewVisit.followUpDate ? formatDate(viewVisit.followUpDate) : 'Not set'}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

