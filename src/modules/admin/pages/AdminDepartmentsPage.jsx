import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Building2,
  Plus,
  Stethoscope,
  Bed,
  Users,
  CheckCircle2,
  Edit3,
  Power,
  Eye,
  MapPin,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import Avatar from '../../../components/common/Avatar';
import { AdminPage, AdminSurface, MetricFilterRibbon } from '../components/AdminUI';

export default function AdminDepartmentsPage() {
  const {
    departments,
    doctors,
    staff,
    appointments,
    admissions,
    addDepartment,
    updateDepartment,
    toggleDepartment,
  } = useHospital();

  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [detailDept, setDetailDept] = useState(null);

  const enrichedDepts = useMemo(() => {
    return departments.map((dept) => {
      const assignedDocs = doctors.filter((d) => d.department === dept.name);
      const assignedStaff = staff.filter((s) => s.department === dept.name);
      const deptApts = appointments.filter((a) => a.department === dept.name);
      const activeIp = admissions.filter((a) => a.department === dept.name && a.status !== 'Discharged');
      return {
        ...dept,
        assignedDocs,
        assignedStaff,
        appointmentCount: deptApts.length,
        completedCount: deptApts.filter((a) => a.status === 'Completed').length,
        activeIpCount: activeIp.length,
      };
    });
  }, [departments, doctors, staff, appointments, admissions]);

  const summary = useMemo(() => {
    const activeCount = departments.filter((d) => d.active).length;
    const totalBedsAllocated = departments.reduce((s, d) => s + (Number(d.bedsAllocated) || 0), 0);
    const totalSpecialists = doctors.length;
    return {
      total: departments.length,
      activeCount,
      totalBedsAllocated,
      totalSpecialists,
    };
  }, [departments, doctors]);

  const chartData = useMemo(
    () =>
      enrichedDepts.map((d) => ({
        name: d.name === 'General Medicine' ? 'Gen Med' : d.name === 'Emergency Medicine' ? 'Emergency' : d.name,
        appointments: d.appointmentCount,
        activeIp: d.activeIpCount,
        bedsAllocated: d.bedsAllocated,
      })),
    [enrichedDepts]
  );

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (formOpen) {
      if (editingDept) {
        reset({ ...editingDept });
      } else {
        reset({
          name: '',
          head: doctors[0]?.name || '',
          floor: '2nd Floor, East Wing',
          bedsAllocated: 8,
        });
      }
    }
  }, [formOpen, editingDept, doctors, reset]);

  const onSubmit = (values) => {
    if (editingDept) {
      updateDepartment(editingDept.id, values);
    } else {
      addDepartment(values);
    }
    setFormOpen(false);
    setEditingDept(null);
  };

  return (
    <AdminPage>
      <PageHeader
        title="Departments & Clinical Units"
        subtitle="Configure clinical specialties, department heads, bed allocations, and unit throughput."
        actions={
          <Button
            size="sm"
            icon={Plus}
            onClick={() => {
              setEditingDept(null);
              setFormOpen(true);
            }}
          >
            Create Department
          </Button>
        }
      />

      <MetricFilterRibbon
        items={[
          { id: 'depts', label: 'Clinical Departments', value: summary.total, meta: `${summary.activeCount} active units` },
          { id: 'docs', label: 'Assigned Consultants', value: summary.totalSpecialists, meta: 'specialists', tone: 'success' },
          { id: 'beds', label: 'Allocated Beds', value: summary.totalBedsAllocated, meta: 'across floor wings' },
          { id: 'staff', label: 'Support Staff Mapped', value: staff.length, meta: 'multi-shift' },
        ]}
      />

      {/* Department Performance Chart */}
      <AdminSurface
        icon={Building2}
        title="Department Throughput & Capacity"
        subtitle="Comparing consultation demand, inpatient stays, and allocated bed capacity per department"
      >
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#172B3A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E5EDF1', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="appointments" name="Appointments" fill="#147F80" radius={[4, 4, 0, 0]} barSize={16} />
              <Bar dataKey="bedsAllocated" name="Allocated Beds" fill="#E5A329" radius={[4, 4, 0, 0]} barSize={16} />
              <Bar dataKey="activeIp" name="Active Inpatients" fill="#172B3A" radius={[4, 4, 0, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </AdminSurface>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {enrichedDepts.map((dept) => (
          <div
            key={dept.id}
            className="bg-white rounded-[12px] border border-[#E5EDF1] p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)] hover:border-[#BFD3DC] transition-all flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F1F6F9] text-[#64748B]">
                      {dept.id}
                    </span>
                    <Badge status={dept.active ? 'Active' : 'On Leave'} label={dept.active ? 'Active' : 'Inactive'} />
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#172B3A] mt-2">{dept.name}</h3>
                  <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#147F80]" />
                    {dept.floor}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1] flex items-center justify-between">
                <div>
                  <p className="text-[10.5px] uppercase tracking-wider text-[#64748B]">Department Head</p>
                  <p className="text-xs font-semibold text-[#172B3A] mt-0.5">{dept.head || 'Unassigned'}</p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-[#147F80]" />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1]">
                  <p className="text-[10.5px] text-[#64748B]">Doctors</p>
                  <p className="text-sm font-semibold text-[#172B3A] tabular-nums">{dept.assignedDocs.length}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1]">
                  <p className="text-[10.5px] text-[#64748B]">Beds</p>
                  <p className="text-sm font-semibold text-[#172B3A] tabular-nums">{dept.bedsAllocated}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1]">
                  <p className="text-[10.5px] text-[#64748B]">Consults</p>
                  <p className="text-sm font-semibold text-[#147F80] tabular-nums">{dept.appointmentCount}</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#F1F6F9] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDetailDept(dept)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#147F80] hover:underline"
              >
                <Eye className="w-3.5 h-3.5" />
                Inspect Unit
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingDept(dept);
                    setFormOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F6F9]"
                  title="Edit Department"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleDepartment(dept.id)}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                  title={dept.active ? 'Deactivate Department' : 'Activate Department'}
                >
                  <Power className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Department Detail Modal */}
      <Modal
        isOpen={Boolean(detailDept)}
        onClose={() => setDetailDept(null)}
        title={detailDept ? `${detailDept.name} Overview` : ''}
        subtitle={detailDept ? `${detailDept.id} · ${detailDept.floor}` : ''}
        size="lg"
      >
        {detailDept && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Department Head</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{detailDept.head}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Bed Capacity</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{detailDept.bedsAllocated} Beds</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Active Inpatients</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{detailDept.activeIpCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1]">
                <p className="text-[#64748B]">Appointments</p>
                <p className="font-semibold text-[#147F80] mt-0.5">{detailDept.appointmentCount} ({detailDept.completedCount} done)</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Assigned Doctors ({detailDept.assignedDocs.length})
              </h4>
              {detailDept.assignedDocs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {detailDept.assignedDocs.map((doc) => (
                    <div key={doc.id} className="p-3 rounded-xl border border-[#E5EDF1] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={doc.name} src={doc.photo} size="xs" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#172B3A] truncate">{doc.name}</p>
                          <p className="text-[11px] text-[#64748B] truncate">{doc.specialization}</p>
                        </div>
                      </div>
                      <Badge status={doc.status} showDot={false} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64748B] italic">No doctors currently assigned to this unit.</p>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Assigned Nursing & Allied Staff ({detailDept.assignedStaff.length})
              </h4>
              {detailDept.assignedStaff.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {detailDept.assignedStaff.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl border border-[#E5EDF1] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172B3A] truncate">{s.name}</p>
                        <p className="text-[11px] text-[#64748B] truncate">{s.designation}</p>
                      </div>
                      <Badge status={s.status} showDot={false} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64748B] italic">Shared nursing coverage applies to this department.</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Department Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingDept(null);
        }}
        title={editingDept ? 'Edit Department' : 'Create Department'}
        subtitle="Configure clinical specialty, head of department, floor wing, and bed quota."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Department Name *</label>
            <input
              {...register('name', { required: 'Department name is required' })}
              placeholder="e.g., Pulmonology"
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
            {errors.name && <p className="text-xs text-[#DC5353] mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Department Head</label>
            <input
              {...register('head')}
              placeholder="e.g., Dr. S. Karthikeyan"
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Location / Wing</label>
              <input
                {...register('floor')}
                placeholder="3rd Floor, East Wing"
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Allocated Beds</label>
              <input
                type="number"
                min="0"
                {...register('bedsAllocated')}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E5EDF1]">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit">{editingDept ? 'Save Department' : 'Create Department'}</Button>
          </div>
        </form>
      </Modal>
    </AdminPage>
  );
}
