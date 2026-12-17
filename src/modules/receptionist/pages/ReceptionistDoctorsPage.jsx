import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  CalendarPlus,
  Clock,
  Phone,
  LayoutGrid,
  List,
  Eye,
  Stethoscope,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import DataTable from '../../../components/tables/DataTable';
import EmptyState from '../../../components/common/EmptyState';
import AppointmentFormModal from '../../../components/forms/AppointmentFormModal';
import { formatINR } from '../../../utils/formatters';
import { DeskPage, DeskSegmentedTabs } from '../components/FrontDeskUI';
import dayjs from 'dayjs';

export default function ReceptionistDoctorsPage() {
  const navigate = useNavigate();
  const { doctors, departments, appointments } = useHospital();
  const today = dayjs().format('YYYY-MM-DD');

  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [bookDocId, setBookDocId] = useState('');
  const [bookOpen, setBookOpen] = useState(false);

  const todaysLoadByDoctor = useMemo(() => {
    const map = {};
    appointments.forEach((a) => {
      if (a.date === today && a.status !== 'Cancelled') {
        map[a.doctorId] = (map[a.doctorId] || 0) + 1;
      }
    });
    return map;
  }, [appointments, today]);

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
      const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [doctors, search, deptFilter, statusFilter]);

  const openBookWith = (docId) => {
    setBookDocId(docId);
    setBookOpen(true);
  };

  const columns = [
    {
      key: 'name',
      label: 'Consultant',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <Avatar name={r.name} src={r.photo} size="sm" />
          <div>
            <p className="text-[13px] font-semibold text-[#172B3A]">{r.name}</p>
            <p className="text-[11px] text-[#64748B]">{r.qualification}</p>
          </div>
        </div>
      ),
    },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'specialization', label: 'Specialization', sortable: true },
    {
      key: 'availability',
      label: 'Consultation Timings',
      render: (r) => (
        <div className="text-[12px]">
          <p className="font-medium text-[#172B3A]">{r.availability}</p>
          <p className="text-[11px] text-[#64748B]">
            Room: {r.weeklySchedule?.[0]?.opRoom || 'OP Wing'}
          </p>
        </div>
      ),
    },
    {
      key: 'consultationFee',
      label: 'Fee',
      sortable: true,
      render: (r) => (
        <span className="text-[12.5px] font-semibold text-[#172B3A] tabular-nums">
          {formatINR(r.consultationFee)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Availability',
      sortable: true,
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => navigate(`/receptionist/doctors/${r.id}`)}
            className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A] inline-flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5 text-[#64748B]" />
            Profile
          </button>
          <button
            type="button"
            disabled={r.status === 'On Leave'}
            onClick={() => openBookWith(r.id)}
            className="h-8 px-2.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Book
          </button>
        </div>
      ),
    },
  ];

  return (
    <DeskPage>
      <PageHeader
        title="Doctor Directory"
        subtitle={`${doctors.length} consultants across ${departments.length} departments · Check timings and book appointments.`}
        actions={
          <DeskSegmentedTabs
            layoutId="rec-doc-view"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { id: 'grid', label: 'Cards', icon: LayoutGrid },
              { id: 'table', label: 'Table', icon: List },
            ]}
          />
        }
      />

      {/* Search & Filters */}
      <div className="rounded-xl border border-[#E5EDF1] bg-white p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctors by name, specialization, or department..."
            className="w-full h-9 pl-9 pr-3 text-[13px] border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] focus:bg-white focus:outline-none focus:border-[#147F80] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-[12px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available</option>
            <option value="In Consultation">In Consultation</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>
      </div>

      {filteredDoctors.length === 0 ? (
        <div className="rounded-xl border border-[#E5EDF1] bg-white p-8">
          <EmptyState
            title="No matching doctors"
            description="Try clearing the department or availability filter."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setDeptFilter('All');
              setStatusFilter('All');
            }}
          />
        </div>
      ) : viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={filteredDoctors}
          pageSize={8}
          onRowClick={(r) => navigate(`/receptionist/doctors/${r.id}`)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDoctors.map((doc) => {
            const load = todaysLoadByDoctor[doc.id] || 0;
            return (
              <div
                key={doc.id}
                className="rounded-xl border border-[#E5EDF1] bg-white p-5 hover:border-[#CBDCE4] hover:shadow-[0_8px_24px_-8px_rgba(23,43,58,0.08)] transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={doc.name} src={doc.photo} size="md" />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate(`/receptionist/doctors/${doc.id}`)}
                          className="text-[14px] font-semibold text-[#172B3A] hover:text-[#147F80] truncate block text-left"
                        >
                          {doc.name}
                        </button>
                        <p className="text-[11.5px] text-[#64748B] truncate">
                          {doc.qualification}
                        </p>
                      </div>
                    </div>
                    <Badge status={doc.status} />
                  </div>

                  <div className="flex items-center justify-between text-[12px] bg-[#FAFBFC] border border-[#F1F5F9] rounded-lg px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#172B3A]">
                      <Stethoscope className="w-3.5 h-3.5 text-[#147F80]" />
                      {doc.department}
                    </span>
                    <span className="text-[#64748B] tabular-nums">
                      {doc.experience} yrs exp
                    </span>
                  </div>

                  <p className="text-[12px] text-[#475569]">{doc.specialization}</p>

                  <div className="space-y-1.5 text-[11.5px] text-[#64748B]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                      <span className="truncate">{doc.availability}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                      <span>{doc.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                  <div className="text-[11.5px]">
                    <span className="text-[#64748B]">Fee </span>
                    <strong className="text-[#172B3A] tabular-nums">
                      {formatINR(doc.consultationFee)}
                    </strong>
                    <span className="text-[#CBD5E1] mx-1.5">·</span>
                    <span className="text-[#64748B] tabular-nums">{load} booked today</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/receptionist/doctors/${doc.id}`)}
                      className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#172B3A]"
                    >
                      Schedule
                    </button>
                    <button
                      type="button"
                      disabled={doc.status === 'On Leave'}
                      onClick={() => openBookWith(doc.id)}
                      className="h-8 px-3 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11.5px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AppointmentFormModal
        isOpen={bookOpen}
        onClose={() => setBookOpen(false)}
        defaultDoctorId={bookDocId}
      />
    </DeskPage>
  );
}
