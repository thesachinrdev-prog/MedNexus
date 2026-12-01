import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Bed,
  CheckCircle2,
  UserCheck,
  Clock,
  Wrench,
  UserPlus,
  ExternalLink,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { formatINR } from '../../utils/formatters';

const WARDS = ['All', 'General Ward', 'ICU', 'Private Ward', 'Semi-Private Ward', 'Emergency Ward'];

const BED_CARD_STYLES = {
  Available: 'bg-emerald-50/60 border-emerald-200 hover:border-emerald-400',
  Occupied: 'bg-rose-50/60 border-rose-200 hover:border-rose-400',
  Reserved: 'bg-amber-50/60 border-amber-200 hover:border-amber-400',
  Maintenance: 'bg-slate-100/80 border-slate-300 hover:border-slate-400',
};

export default function BedManagementPage() {
  const navigate = useNavigate();
  const {
    beds,
    patients,
    doctors,
    departments,
    getPatientById,
    admitPatient,
    updateBedStatus,
  } = useHospital();

  const [wardFilter, setWardFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBed, setSelectedBed] = useState(null);

  // Allocate form inside Bed Detail Modal
  const [allocMode, setAllocMode] = useState(false);
  const [allocPatientId, setAllocPatientId] = useState('');
  const [allocDoctorId, setAllocDoctorId] = useState('');
  const [allocReason, setAllocReason] = useState('');

  const summary = useMemo(() => {
    const total = beds.length;
    const available = beds.filter((b) => b.status === 'Available').length;
    const occupied = beds.filter((b) => b.status === 'Occupied').length;
    const reserved = beds.filter((b) => b.status === 'Reserved').length;
    const maintenance = beds.filter((b) => b.status === 'Maintenance').length;
    return { total, available, occupied, reserved, maintenance };
  }, [beds]);

  const groupedBeds = useMemo(() => {
    const visibleWards = wardFilter === 'All' ? WARDS.slice(1) : [wardFilter];
    return visibleWards
      .map((ward) => {
        const wardBeds = beds.filter(
          (b) => b.ward === ward && (statusFilter === 'All' || b.status === statusFilter)
        );
        return { ward, beds: wardBeds };
      })
      .filter((g) => g.beds.length > 0);
  }, [beds, wardFilter, statusFilter]);

  const openBedModal = (bed) => {
    setSelectedBed(bed);
    setAllocMode(false);
    setAllocPatientId(patients.find((p) => p.status !== 'Admitted')?.id || patients[0]?.id || '');
    setAllocDoctorId(doctors[0]?.id || '');
    setAllocReason('');
  };

  const handleAllocateBed = (e) => {
    e.preventDefault();
    if (!selectedBed || !allocPatientId || !allocDoctorId) return;
    const doc = doctors.find((d) => d.id === allocDoctorId);
    const created = admitPatient({
      patientId: allocPatientId,
      doctorId: allocDoctorId,
      department: doc?.department || departments[0]?.name || 'General Medicine',
      bedId: selectedBed.id,
      admissionDate: dayjs().format('YYYY-MM-DD'),
      expectedDischargeDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
      admissionReason: allocReason || 'Direct Bed Allocation Admission',
      diagnosis: 'Under Clinical Evaluation',
      status: 'Admitted',
      notes: 'Admitted via Bed Management console.',
    });
    if (created) {
      setSelectedBed(null);
      setAllocMode(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bed & Ward Management"
        subtitle="Visual ward capacity board synchronized directly with inpatient admissions and discharges."
      />

      {/* 5 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard title="Total Beds" value={summary.total} change="5 Wards" comparison="hospital capacity" trend="up" icon={Bed} accentColor="navy" />
        <KpiCard title="Available Beds" value={summary.available} change={`${Math.round((summary.available / summary.total) * 100)}%`} comparison="ready to allocate" trend="up" icon={CheckCircle2} accentColor="emerald" />
        <KpiCard title="Occupied Beds" value={summary.occupied} change={`${Math.round((summary.occupied / summary.total) * 100)}%`} comparison="active inpatients" trend="up" icon={UserCheck} accentColor="rose" />
        <KpiCard title="Reserved Beds" value={summary.reserved} change="Queued" comparison="scheduled admissions" trend="up" icon={Clock} accentColor="amber" />
        <KpiCard title="Maintenance" value={summary.maintenance} change="Sanitization" comparison="temporarily offline" trend="down" icon={Wrench} accentColor="navy" />
      </div>

      {/* Ward & Status Filters */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {WARDS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWardFilter(w)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                wardFilter === w
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {w}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white"
        >
          <option value="All">All Bed Statuses</option>
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Reserved">Reserved</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>

      {/* Ward Sections */}
      <div className="space-y-6">
        {groupedBeds.map(({ ward, beds: wardBeds }) => {
          const freeCount = wardBeds.filter((b) => b.status === 'Available').length;
          return (
            <div key={ward} className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-bold text-ink-primary">{ward}</h2>
                  <p className="text-xs text-slate-500">
                    {freeCount} available of {wardBeds.length} beds shown · Tariff{' '}
                    {formatINR(wardBeds[0]?.dailyRate || 0)}/day
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Available</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> Occupied</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Reserved</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500" /> Maintenance</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
                {wardBeds.map((bed) => {
                  const assignedPatient = bed.assignedPatientId
                    ? getPatientById(bed.assignedPatientId)
                    : null;
                  return (
                    <button
                      key={bed.id}
                      type="button"
                      onClick={() => openBedModal(bed)}
                      className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[118px] ${
                        BED_CARD_STYLES[bed.status] || 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 w-full">
                        <div>
                          <p className="font-mono text-xs font-bold text-ink-primary">{bed.bedNumber}</p>
                          <p className="text-[11px] text-slate-500">Room {bed.roomNumber}</p>
                        </div>
                        <Badge status={bed.status} showDot={false} />
                      </div>

                      <div className="mt-3 pt-2 border-t border-black/5 w-full">
                        {assignedPatient ? (
                          <div>
                            <p className="text-xs font-semibold text-ink-primary truncate">
                              {assignedPatient.fullName}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono">{bed.admissionId}</p>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between text-[11px] text-slate-600">
                            <span>{bed.status === 'Available' ? 'Click to allocate' : bed.status}</span>
                            <span className="font-semibold">{formatINR(bed.dailyRate)}</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bed Detail & Management Modal */}
      <Modal
        isOpen={Boolean(selectedBed)}
        onClose={() => setSelectedBed(null)}
        title={`Bed ${selectedBed?.bedNumber || ''} · ${selectedBed?.ward || ''}`}
        subtitle={`Room ${selectedBed?.roomNumber || ''} · Daily Tariff ${formatINR(selectedBed?.dailyRate || 0)}`}
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setSelectedBed(null)}
            className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
          >
            Close
          </button>
        }
      >
        {selectedBed && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="text-xs">
                <p className="text-slate-500">Current Bed Status</p>
                <p className="font-semibold text-ink-primary mt-0.5">{selectedBed.status}</p>
              </div>
              <Badge status={selectedBed.status} />
            </div>

            {selectedBed.status === 'Occupied' && selectedBed.assignedPatientId && (
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-2 text-xs">
                <p className="font-semibold text-ink-primary">Assigned Inpatient</p>
                <p className="text-sm font-bold text-ink-primary">
                  {getPatientById(selectedBed.assignedPatientId)?.fullName} ({selectedBed.assignedPatientId})
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {selectedBed.admissionId && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBed(null);
                        navigate(`/ip-management/${selectedBed.admissionId}`);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-ink-primary hover:bg-slate-50"
                    >
                      View Admission <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      updateBedStatus(selectedBed.id, 'Available');
                      setSelectedBed(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700"
                  >
                    Release Bed
                  </button>
                </div>
              </div>
            )}

            {(selectedBed.status === 'Available' || selectedBed.status === 'Reserved') && !allocMode && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setAllocMode(true)}
                  className="w-full py-2.5 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  Allocate Bed & Admit Patient
                </button>
              </div>
            )}

            {allocMode && (
              <form onSubmit={handleAllocateBed} className="space-y-3 p-4 rounded-xl border border-teal-200 bg-teal-50/30">
                <h4 className="text-xs font-bold text-ink-primary">Quick Inpatient Admission</h4>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Select Patient</label>
                  <select
                    value={allocPatientId}
                    onChange={(e) => setAllocPatientId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} ({p.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Attending Doctor</label>
                  <select
                    value={allocDoctorId}
                    onChange={(e) => setAllocDoctorId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.department})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Admission Reason</label>
                  <input
                    type="text"
                    required
                    placeholder="Reason for admission..."
                    value={allocReason}
                    onChange={(e) => setAllocReason(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAllocMode(false)}
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 rounded-lg"
                  >
                    Confirm Allocation
                  </button>
                </div>
              </form>
            )}

            {/* Status Switcher */}
            {selectedBed.status !== 'Occupied' && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-600 mb-2">Change Bed Status</p>
                <div className="grid grid-cols-3 gap-2">
                  {['Available', 'Reserved', 'Maintenance'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        updateBedStatus(selectedBed.id, st);
                        setSelectedBed(null);
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                        selectedBed.status === st
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

