import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Search,
  Plus,
  Eye,
  Edit3,
  Trash2,
  Phone,
  Clock,
  IndianRupee,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import DataTable from '../../components/tables/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import DoctorFormModal from '../../components/forms/DoctorFormModal';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { formatINR } from '../../utils/formatters';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

export default function DoctorsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const doctorsBase = location.pathname.startsWith('/receptionist')
    ? '/receptionist/doctors'
    : location.pathname.startsWith('/admin')
      ? '/admin/doctors'
      : '/doctors';
  const { doctors, departments, deleteDoctor, updateDoctor } = useHospital();

  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [specFilter, setSpecFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [quickManageDoc, setQuickManageDoc] = useState(null);
  const [quickFee, setQuickFee] = useState('');
  const [quickAvail, setQuickAvail] = useState('');
  const [quickStatus, setQuickStatus] = useState('Available');

  const specializations = useMemo(() => {
    const set = new Set(doctors.map((d) => d.specialization));
    return ['All', ...Array.from(set)];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.department.toLowerCase().includes(q);
      const matchesDept = deptFilter === 'All' || doc.department === deptFilter;
      const matchesSpec = specFilter === 'All' || doc.specialization === specFilter;
      const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
      return matchesSearch && matchesDept && matchesSpec && matchesStatus;
    });
  }, [doctors, search, deptFilter, specFilter, statusFilter]);

  const openQuickManage = (doc) => {
    setQuickManageDoc(doc);
    setQuickFee(String(doc.consultationFee));
    setQuickAvail(doc.availability);
    setQuickStatus(doc.status);
  };

  const saveQuickManage = (e) => {
    e.preventDefault();
    if (!quickManageDoc) return;
    updateDoctor(quickManageDoc.id, {
      consultationFee: Number(quickFee) || quickManageDoc.consultationFee,
      availability: quickAvail,
      status: quickStatus,
    });
    setQuickManageDoc(null);
  };

  const tableColumns = [
    {
      key: 'id',
      label: 'Doctor ID',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{r.id}</span>
      ),
    },
    {
      key: 'name',
      label: 'Doctor',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <Avatar name={r.name} size="sm" />
          <div>
            <p className="text-sm font-semibold text-ink-primary">{r.name}</p>
            <p className="text-[11px] text-slate-500">{r.qualification}</p>
          </div>
        </div>
      ),
    },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'specialization', label: 'Specialization', sortable: true },
    {
      key: 'experience',
      label: 'Exp.',
      sortable: true,
      render: (r) => <span className="text-xs font-medium">{r.experience} yrs</span>,
    },
    {
      key: 'consultationFee',
      label: 'Fee',
      sortable: true,
      render: (r) => <span className="text-xs font-semibold text-ink-primary">{formatINR(r.consultationFee)}</span>,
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
            onClick={() => navigate(`${doctorsBase}/${r.id}`)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
            title="View Profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingDoctor(r);
              setFormOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#147F80] hover:bg-[#F0FDFA]"
            title="Edit Doctor"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
            title="Delete Doctor"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Doctors & Specialists"
        subtitle={`${doctors.length} credentialed consultants across ${departments.length} clinical departments.`}
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#E5EDF1] bg-[#F8FAFC] p-0.5">
              {[
                { id: 'grid', label: 'Card View', Icon: LayoutGrid },
                { id: 'table', label: 'Table View', Icon: List },
              ].map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    className={`relative p-1.5 rounded-md transition-colors ${
                      active ? 'text-white' : 'text-[#64748B] hover:text-[#142B3B]'
                    }`}
                    title={label}
                  >
                    {active && (
                      <motion.span
                        layoutId="doctors-view-tab"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-md bg-[#142B3B]"
                      />
                    )}
                    <Icon className="relative z-10 w-4 h-4" />
                  </button>
                );
              })}
            </div>
            <Button
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingDoctor(null);
                setFormOpen(true);
              }}
            >
              Add Doctor
            </Button>
          </div>
        }
      />

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-4 shadow-card flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctors by name, specialization, or ID..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#147F80] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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

          <select
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white max-w-[200px]"
          >
            {specializations.map((sp) => (
              <option key={sp} value={sp}>
                {sp === 'All' ? 'All Specializations' : sp}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="In Consultation">In Consultation</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>
      </div>

      {/* Grid or Table View */}
      {viewMode === 'table' ? (
        <DataTable
          columns={tableColumns}
          data={filteredDoctors}
          pageSize={8}
          onRowClick={(r) => navigate(`${doctorsBase}/${r.id}`)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDoctors.map((doc, idx) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.24), ease: EASE_OUT }}
              whileHover={{ y: -2, transition: SPRING_SNAPPY }}
              className="bg-white rounded-xl border border-[#E5EDF1] p-5 shadow-card hover:shadow-card-hover hover:border-[#BFD3DC] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={doc.name} size="lg" />
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                        {doc.id}
                      </span>
                      <h3 className="text-sm font-bold text-ink-primary truncate mt-1">{doc.name}</h3>
                      <p className="text-xs text-slate-500 truncate">{doc.specialization}</p>
                    </div>
                  </div>
                  <Badge status={doc.status} />
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Department</span>
                    <span className="font-semibold text-ink-primary">{doc.department}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Qualification</span>
                    <span className="font-medium text-ink-primary truncate max-w-[180px]">
                      {doc.qualification}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Experience</span>
                    <span className="font-medium text-ink-primary">{doc.experience} Years</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <IndianRupee className="w-3 h-3" /> Consultation Fee
                    </span>
                    <span className="font-bold text-teal-700">{formatINR(doc.consultationFee)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{doc.availability}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{doc.phone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`${doctorsBase}/${doc.id}`)}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-ink-primary inline-flex items-center justify-center gap-1.5"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={() => openQuickManage(doc)}
                  className="py-1.5 px-2.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-semibold"
                  title="Manage Fee & Availability"
                >
                  Fee / Slot
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingDoctor(doc);
                    setFormOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#147F80] hover:bg-[#F0FDFA]"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(doc)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Quick Availability & Fee Modal */}
      <Modal
        isOpen={Boolean(quickManageDoc)}
        onClose={() => setQuickManageDoc(null)}
        title={`Manage Availability & Fee · ${quickManageDoc?.name || ''}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setQuickManageDoc(null)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="quick-doc-form"
              className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
            >
              Save Changes
            </button>
          </>
        }
      >
        <form id="quick-doc-form" onSubmit={saveQuickManage} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Consultation Fee (₹)</label>
            <input
              type="number"
              min="100"
              step="50"
              value={quickFee}
              onChange={(e) => setQuickFee(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Availability Window</label>
            <input
              type="text"
              value={quickAvail}
              onChange={(e) => setQuickAvail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Duty Status</label>
            <select
              value={quickStatus}
              onChange={(e) => setQuickStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="Available">Available</option>
              <option value="In Consultation">In Consultation</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>
        </form>
      </Modal>

      <DoctorFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingDoctor(null);
        }}
        initialData={editingDoctor}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteDoctor(deleteTarget.id)}
        title="Remove Doctor"
        message={`Are you sure you want to remove ${deleteTarget?.name} (${deleteTarget?.id}) from the hospital directory?`}
        confirmLabel="Remove Doctor"
      />
    </div>
  );
}

