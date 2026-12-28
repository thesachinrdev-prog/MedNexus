import React, { useMemo, useState } from 'react';
import {
  Building2,
  Plus,
  Edit3,
  Trash2,
  Search,
  Eye,
  Users,
  UserPlus,
  RotateCcw,
  History,
  Power,
  BedDouble,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { WARD_CATEGORIES, BED_CATEGORIES } from '../../../data/mockBedWardData';
import DataTable from '../../../components/tables/DataTable';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { BedDrawer, BedStatusPill } from '../components/BedWardUI';
import {
  computeWardMetrics,
  formatDate,
  formatINR,
  inferBedCategory,
  inferBedFloor,
} from '../../../utils/bedManagement';

export function WardFormModal({ isOpen, onClose, initialData = null }) {
  const { departments, beds, addWard, updateWard } = useHospital();
  const isEditing = Boolean(initialData?.id);

  const currentPhysicalBeds = useMemo(
    () => (initialData ? beds.filter((b) => b.ward === initialData.name).length : 0),
    [beds, initialData]
  );

  const [name, setName] = useState('');
  const [wardNumber, setWardNumber] = useState('');
  const [category, setCategory] = useState(WARD_CATEGORIES[0]);
  const [department, setDepartment] = useState(departments[0]?.name || 'General Medicine');
  const [floor, setFloor] = useState('Level 2');
  const [supervisor, setSupervisor] = useState('');
  const [nurseStation, setNurseStation] = useState('Station A');
  const [targetCapacity, setTargetCapacity] = useState('8');
  const [defaultDailyRate, setDefaultDailyRate] = useState('2500');
  const [facilities, setFacilities] = useState('Central O2, Nurse Call System, ECG Telemetry');
  const [status, setStatus] = useState('Active');
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (!isOpen) return;
    setError('');
    setName(initialData?.name || '');
    setWardNumber(initialData?.wardNumber || '');
    setCategory(initialData?.category || WARD_CATEGORIES[0]);
    setDepartment(initialData?.department || departments[0]?.name || 'General Medicine');
    setFloor(initialData?.floor || 'Level 2');
    setSupervisor(initialData?.supervisor || 'Sr. Nursing Lead');
    setNurseStation(initialData?.nurseStation || 'Central Desk');
    setTargetCapacity(
      String(initialData?.targetCapacity || currentPhysicalBeds || 8)
    );
    setDefaultDailyRate(String(initialData?.defaultDailyRate || 2500));
    setFacilities(
      Array.isArray(initialData?.facilities)
        ? initialData.facilities.join(', ')
        : initialData?.facilities || 'Central O2, Nurse Call System'
    );
    setStatus(initialData?.status || 'Active');
  }, [isOpen, initialData, departments, currentPhysicalBeds]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Ward name is required.');
      return;
    }
    const parsedCap = Math.max(0, Number(targetCapacity) || 0);
    if (isEditing && parsedCap > 0 && parsedCap < currentPhysicalBeds) {
      setError(
        `Capacity (${parsedCap}) cannot be less than the ${currentPhysicalBeds} physical beds currently assigned to ${initialData.name}.`
      );
      return;
    }

    const payload = {
      name: name.trim(),
      wardNumber: wardNumber.trim(),
      category,
      department,
      floor: floor.trim(),
      supervisor: supervisor.trim(),
      nurseStation: nurseStation.trim(),
      targetCapacity: parsedCap,
      defaultDailyRate: Number(defaultDailyRate) || 2000,
      facilities,
      status,
    };

    if (isEditing) {
      const ok = updateWard(initialData.id, payload);
      if (ok !== false) onClose();
    } else {
      const created = addWard(payload);
      if (created) onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Ward · ${initialData.wardNumber}` : 'Create New Hospital Ward'}
      subtitle="Configure clinical unit ownership, nurse station, capacity ceiling, and active status."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Ward Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Pediatric Wing"
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Ward Number / Code</label>
            <input
              type="text"
              value={wardNumber}
              onChange={(e) => setWardNumber(e.target.value)}
              placeholder="e.g., WARD F"
              className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Ward Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              {WARD_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Responsible Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Floor / Wing</label>
            <input
              type="text"
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Ward Supervisor</label>
            <input
              type="text"
              value={supervisor}
              onChange={(e) => setSupervisor(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Nursing Station</label>
            <input
              type="text"
              value={nurseStation}
              onChange={(e) => setNurseStation(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">
              Configured Capacity {isEditing ? `(Min ${currentPhysicalBeds} beds)` : ''}
            </label>
            <input
              type="number"
              min={isEditing ? currentPhysicalBeds : 1}
              value={targetCapacity}
              onChange={(e) => setTargetCapacity(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Default Daily Tariff (INR)</label>
            <input
              type="number"
              min="500"
              value={defaultDailyRate}
              onChange={(e) => setDefaultDailyRate(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Ward Operational Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#172B3A] mb-1">
            Clinical Facilities (comma-separated)
          </label>
          <input
            type="text"
            value={facilities}
            onChange={(e) => setFacilities(e.target.value)}
            className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
          >
            {isEditing ? 'Save Ward Settings' : 'Create Hospital Ward'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function BedFormModal({ isOpen, onClose, initialData = null }) {
  const { wards, beds, addBed, updateBed } = useHospital();
  const isEditing = Boolean(initialData?.id);
  const isOccupied = initialData?.status === 'Occupied';

  const [bedNumber, setBedNumber] = useState('');
  const [ward, setWard] = useState(wards[0]?.name || 'General Ward');
  const [bedCategory, setBedCategory] = useState('General Bed');
  const [roomNumber, setRoomNumber] = useState('R-101');
  const [floor, setFloor] = useState('Level 2');
  const [dailyRate, setDailyRate] = useState('1800');
  const [status, setStatus] = useState('Available');
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setBedNumber(initialData.bedNumber);
      setWard(initialData.ward);
      setBedCategory(inferBedCategory(initialData));
      setRoomNumber(initialData.roomNumber);
      setFloor(inferBedFloor(initialData));
      setDailyRate(String(initialData.dailyRate || 2000));
      setStatus(initialData.status || 'Available');
    } else {
      const defWard = wards[0];
      setBedNumber('');
      setWard(defWard?.name || 'General Ward');
      setBedCategory('General Bed');
      setRoomNumber('R-101');
      setFloor(defWard?.floor || 'Level 2');
      setDailyRate(String(defWard?.defaultDailyRate || 1800));
      setStatus('Available');
    }
  }, [isOpen, initialData, wards]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const normalizedNum = bedNumber.trim().toUpperCase();
    if (!normalizedNum) {
      setError('Bed ID is required.');
      return;
    }
    const dup = beds.some(
      (b) => b.id !== initialData?.id && b.bedNumber.toUpperCase() === normalizedNum
    );
    if (dup) {
      setError(`Bed identifier ${normalizedNum} already exists in hospital inventory.`);
      return;
    }

    const payload = {
      bedNumber: normalizedNum,
      ward,
      bedCategory,
      roomNumber: roomNumber.trim(),
      floor: floor.trim(),
      dailyRate: Number(dailyRate) || 1800,
      status,
    };
    if (isEditing) {
      const ok = updateBed(initialData.id, payload);
      if (ok !== false) onClose();
    } else {
      const added = addBed(payload);
      if (added) onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Bed · ${initialData.bedNumber}` : 'Add New Hospital Bed'}
      subtitle="Configure physical bed ID, clinical ward, category, daily rate, and availability status."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Bed Number / ID *</label>
            <input
              type="text"
              required
              disabled={isOccupied}
              value={bedNumber}
              onChange={(e) => setBedNumber(e.target.value)}
              placeholder="e.g., GW-111"
              className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-[10px] disabled:bg-[#F7F9FA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Assigned Ward *</label>
            <select
              disabled={isOccupied}
              value={ward}
              onChange={(e) => {
                const wObj = wards.find((x) => x.name === e.target.value);
                setWard(e.target.value);
                if (wObj && !isEditing) {
                  setDailyRate(String(wObj.defaultDailyRate || 2000));
                  setFloor(wObj.floor || 'Level 2');
                }
              }}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px] disabled:bg-[#F7F9FA]"
            >
              {wards.map((w) => (
                <option key={w.id} value={w.name}>
                  {w.wardNumber} · {w.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Bed Category</label>
            <select
              value={bedCategory}
              onChange={(e) => setBedCategory(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px]"
            >
              {BED_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Room Number *</label>
            <input
              type="text"
              required
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Floor Location</label>
            <input
              type="text"
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Daily Tariff (INR) *</label>
            <input
              type="number"
              min="500"
              required
              value={dailyRate}
              onChange={(e) => setDailyRate(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-[10px] tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#172B3A] mb-1">
            Bed Status {isOccupied ? '(Release via Patient Discharge / Transfer)' : ''}
          </label>
          <select
            disabled={isOccupied}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full h-9 px-3 text-xs bg-white border border-[#E5EDF1] rounded-[10px] disabled:bg-[#F7F9FA]"
          >
            {isOccupied && <option value="Occupied">Occupied</option>}
            <option value="Available">Available</option>
            <option value="Reserved">Reserved</option>
            <option value="Cleaning">Cleaning</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-[10px] border border-[#E5EDF1] text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-xs font-semibold text-white"
          >
            {isEditing ? 'Save Changes' : 'Add Hospital Bed'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * LEVEL 2 — WARD MANAGEMENT WORKSPACE
 */
export function WardsAdminView({ onNavigateSection, onSelectWardInMap }) {
  const {
    wards,
    beds,
    admissions,
    bedAuditLogs = [],
    getPatientById,
    updateWard,
    deleteWard,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWard, setEditingWard] = useState(null);
  const [inspectWardId, setInspectWardId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const wardRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return computeWardMetrics(wards, beds).filter((w) => {
      if (catFilter !== 'All' && w.category !== catFilter) return false;
      if (statusFilter !== 'All' && (w.status || 'Active') !== statusFilter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.wardNumber.toLowerCase().includes(q) ||
        String(w.department || '').toLowerCase().includes(q) ||
        String(w.supervisor || '').toLowerCase().includes(q)
      );
    });
  }, [wards, beds, search, catFilter, statusFilter]);

  const inspectedWard = useMemo(
    () => computeWardMetrics(wards, beds).find((w) => w.id === inspectWardId) || null,
    [wards, beds, inspectWardId]
  );

  const inspectedWardBeds = useMemo(
    () => (inspectedWard ? beds.filter((b) => b.ward === inspectedWard.name) : []),
    [beds, inspectedWard]
  );

  const inspectedAdmissions = useMemo(
    () =>
      inspectedWard
        ? admissions.filter((a) => a.ward === inspectedWard.name && a.status !== 'Discharged')
        : [],
    [admissions, inspectedWard]
  );

  const inspectedLogs = useMemo(
    () =>
      inspectedWard
        ? bedAuditLogs.filter((l) => l.ward === inspectedWard.name).slice(0, 6)
        : [],
    [bedAuditLogs, inspectedWard]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
            Ward Management ({wardRows.length} Wards)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Monitor departmental ward capacity, staffing ownership, occupancy rates, and open ward profiles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingWard(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Ward
        </button>
      </div>

      {/* Ward Search & Filters */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ward name, ID, department, or supervisor..."
            className="w-full h-9 pl-8 pr-3 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white"
          >
            <option value="All">All Categories</option>
            {WARD_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Structured Ward Directory Table */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EDF1] bg-[#FAFBFC] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                <th className="py-2.5 px-5">Ward Name &amp; ID</th>
                <th className="py-2.5 px-4">Department &amp; Category</th>
                <th className="py-2.5 px-3 text-right">Capacity</th>
                <th className="py-2.5 px-3 text-right">Occupied</th>
                <th className="py-2.5 px-3 text-right">Available</th>
                <th className="py-2.5 px-4 w-[170px]">Occupancy Rate</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-xs">
              {wardRows.map((w) => (
                <tr
                  key={w.id}
                  onClick={() => setInspectWardId(w.id)}
                  className="hover:bg-[#FAFBFC] cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10.5px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-1.5 rounded">
                        {w.wardNumber}
                      </span>
                      <span className="font-semibold text-[#172B3A]">{w.name}</span>
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {w.floor} &middot; {w.nurseStation || 'Central Station'}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#172B3A]">{w.department}</p>
                    <p className="text-[11px] text-[#64748B]">{w.category}</p>
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold tabular-nums text-[#172B3A]">
                    {w.total}
                    {w.configuredCapacity > w.total && (
                      <span className="text-[10px] text-[#64748B] block font-normal">
                        Max {w.configuredCapacity}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold tabular-nums text-[#172B3A]">
                    {w.occupied}
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold tabular-nums text-[#16A37A]">
                    {w.available}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[#F1F5F7] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            w.occupancyPct >= 85 ? 'bg-[#DC5353]' : 'bg-[#147F80]'
                          }`}
                          style={{ width: `${w.occupancyPct}%` }}
                        />
                      </div>
                      <span className="font-semibold text-[11px] tabular-nums w-8 text-right">
                        {w.occupancyPct}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge status={w.status || 'Active'} />
                  </td>
                  <td
                    className="py-3.5 px-5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setInspectWardId(w.id)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
                        title="Open Ward Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingWard(w);
                          setModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7]"
                        title="Edit Ward"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateWard(w.id, {
                            status: (w.status || 'Active') === 'Active' ? 'Inactive' : 'Active',
                          })
                        }
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#E5A329] hover:bg-[#FFFBEB]"
                        title={
                          (w.status || 'Active') === 'Active'
                            ? 'Deactivate Ward'
                            : 'Activate Ward'
                        }
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(w)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5555] hover:bg-[#FEF2F2]"
                        title="Delete Ward"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ward Profile Details Drawer */}
      <BedDrawer
        isOpen={Boolean(inspectedWard)}
        onClose={() => setInspectWardId(null)}
        title={inspectedWard ? `${inspectedWard.wardNumber} · ${inspectedWard.name}` : 'Ward Profile'}
        subtitle={
          inspectedWard
            ? `${inspectedWard.department} · ${inspectedWard.floor} · ${inspectedWard.nurseStation}`
            : ''
        }
        widthClass="max-w-xl"
        footer={
          inspectedWard && (
            <>
              <button
                type="button"
                onClick={() => {
                  onSelectWardInMap?.(inspectedWard.name);
                  setInspectWardId(null);
                  onNavigateSection('bed-map');
                }}
                className="px-4 py-2 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold"
              >
                Open Ward Floor Map
              </button>
            </>
          )
        }
      >
        {inspectedWard && (
          <div className="space-y-5 text-xs">
            {/* Capacity Breakdown */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
              {[
                { label: 'Total', val: inspectedWard.total, cls: 'text-[#172B3A]' },
                { label: 'Occupied', val: inspectedWard.occupied, cls: 'text-[#147F80]' },
                { label: 'Available', val: inspectedWard.available, cls: 'text-[#16A37A]' },
                { label: 'Reserved', val: inspectedWard.reserved, cls: 'text-[#D97706]' },
                { label: 'Cleaning', val: inspectedWard.cleaning, cls: 'text-[#4285C5]' },
                { label: 'Maint.', val: inspectedWard.maintenance, cls: 'text-[#DC5353]' },
              ].map((b) => (
                <div key={b.label} className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1]">
                  <p className="text-[10px] text-[#64748B] font-semibold">{b.label}</p>
                  <p className={`text-base font-semibold tabular-nums mt-0.5 ${b.cls}`}>
                    {b.val}
                  </p>
                </div>
              ))}
            </div>

            {/* Ward Staff & Department */}
            <div className="rounded-xl border border-[#E5EDF1] p-3.5 grid grid-cols-2 gap-3 bg-[#FAFBFC]">
              <div>
                <p className="text-[#64748B]">Clinical Department</p>
                <p className="font-semibold text-[#172B3A] mt-0.5">{inspectedWard.department}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Responsible Supervisor</p>
                <p className="font-semibold text-[#172B3A] mt-0.5 inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#147F80]" />
                  {inspectedWard.supervisor}
                </p>
              </div>
            </div>

            {/* Current Admitted Patients */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Current Admitted Patients ({inspectedAdmissions.length})
              </h4>
              {inspectedAdmissions.length === 0 ? (
                <p className="text-[#94A3B8]">No admitted patients currently in this ward.</p>
              ) : (
                <div className="divide-y divide-[#F1F5F7] rounded-xl border border-[#E5EDF1]">
                  {inspectedAdmissions.map((adm) => (
                    <div key={adm.id} className="p-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#172B3A]">
                          {getPatientById(adm.patientId)?.fullName || adm.patientId}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Bed {adm.bedNumber} &middot; {adm.diagnosis}
                        </p>
                      </div>
                      <Badge status={adm.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Available Beds */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Available Beds Ready ({inspectedWardBeds.filter((b) => b.status === 'Available').length})
              </h4>
              <div className="flex flex-wrap gap-2">
                {inspectedWardBeds
                  .filter((b) => b.status === 'Available')
                  .map((b) => (
                    <span
                      key={b.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] font-mono text-[11px] font-semibold text-[#16A37A]"
                    >
                      <BedDouble className="w-3 h-3" />
                      {b.bedNumber} (Rm {b.roomNumber})
                    </span>
                  ))}
              </div>
            </div>

            {/* Recent Ward Activity */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Recent Ward Activity
              </h4>
              {inspectedLogs.length === 0 ? (
                <p className="text-[#94A3B8]">No ward history events logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {inspectedLogs.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-2.5 rounded-lg bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#172B3A] truncate">{ev.activity}</p>
                        <p className="text-[11px] text-[#64748B] truncate">{ev.relatedEntity}</p>
                      </div>
                      <span className="font-mono text-[10.5px] text-[#64748B] shrink-0">
                        {ev.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </BedDrawer>

      <WardFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingWard(null);
        }}
        initialData={editingWard}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteWard(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title="Delete Hospital Ward?"
        message={`Deleting ${deleteTarget?.name} removes unassigned beds in this wing. Active occupied wards cannot be deleted.`}
        confirmLabel="Delete Ward"
        variant="danger"
      />
    </div>
  );
}

/**
 * LEVEL 2 — CENTRALIZED BED INVENTORY MANAGEMENT
 */
export function BedsAdminView({ onSelectBed, onNavigateHistory }) {
  const { wards, beds, allocationHistory = [], getPatientById, deleteBed } = useHospital();

  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBed, setEditingBed] = useState(null);
  const [historyBed, setHistoryBed] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredBeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return beds.filter((b) => {
      if (wardFilter !== 'All' && b.ward !== wardFilter) return false;
      if (catFilter !== 'All' && inferBedCategory(b) !== catFilter) return false;
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (!q) return true;
      const pat = b.assignedPatientId ? getPatientById(b.assignedPatientId) : null;
      return (
        b.bedNumber.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        String(b.roomNumber || '').toLowerCase().includes(q) ||
        String(pat?.fullName || '').toLowerCase().includes(q)
      );
    });
  }, [beds, wardFilter, catFilter, statusFilter, search, getPatientById]);

  const selectedBedHistory = useMemo(() => {
    if (!historyBed) return [];
    return allocationHistory.filter(
      (h) => h.bedId === historyBed.id || h.bedNumber === historyBed.bedNumber
    );
  }, [historyBed, allocationHistory]);

  const columns = useMemo(
    () => [
      {
        key: 'bedNumber',
        label: 'Bed ID',
        sortable: true,
        render: (r) => (
          <div>
            <span className="font-mono text-xs font-semibold text-[#172B3A]">{r.bedNumber}</span>
            <p className="text-[11px] text-[#64748B]">{inferBedFloor(r)}</p>
          </div>
        ),
      },
      {
        key: 'ward',
        label: 'Ward & Room',
        sortable: true,
        render: (r) => (
          <div>
            <p className="text-xs font-semibold text-[#172B3A]">{r.ward}</p>
            <p className="text-[11px] font-mono text-[#64748B]">Room {r.roomNumber}</p>
          </div>
        ),
      },
      {
        key: 'bedCategory',
        label: 'Bed Category',
        sortable: true,
        sortValue: (r) => inferBedCategory(r),
        render: (r) => (
          <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#FAFBFC] border border-[#E5EDF1] text-[11px] font-medium text-[#64748B] whitespace-nowrap">
            {inferBedCategory(r)}
          </span>
        ),
      },
      {
        key: 'assignedPatientId',
        label: 'Patient Allocation',
        sortable: true,
        sortValue: (r) => {
          const pat = r.assignedPatientId ? getPatientById(r.assignedPatientId) : null;
          return pat?.fullName || '';
        },
        render: (r) => {
          const pat = r.assignedPatientId ? getPatientById(r.assignedPatientId) : null;
          return pat ? (
            <div>
              <p className="text-xs font-semibold text-[#172B3A]">{pat.fullName}</p>
              <p className="text-[11px] font-mono text-[#147F80]">{r.admissionId}</p>
            </div>
          ) : (
            <span className="text-xs text-[#94A3B8]">Unassigned</span>
          );
        },
      },
      {
        key: 'status',
        label: 'Bed Status',
        sortable: true,
        render: (r) => <BedStatusPill status={r.status} />,
      },
      {
        key: 'lastUpdated',
        label: 'Last Updated',
        sortable: true,
        render: (r) => (
          <span className="text-xs text-[#64748B] whitespace-nowrap tabular-nums">
            {r.lastUpdated || formatDate(r.lastCleanedDate)}
          </span>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <div className="inline-flex items-center justify-end gap-1">
            {(r.status === 'Available' || r.status === 'Reserved') && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectBed(r, { startAllocate: true });
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1] hover:bg-[#CCFBF1]/60 text-[11px] font-semibold"
                title="Allocate patient to bed"
              >
                <UserPlus className="w-3 h-3" />
                Allocate
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setHistoryBed(r);
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#147F80] hover:bg-[#F0FDFA]"
              title="View Allocation History"
            >
              <History className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditingBed(r);
                setModalOpen(true);
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7]"
              title="Edit bed & status"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTarget(r);
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC5555] hover:bg-[#FEF2F2]"
              title="Delete bed"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [getPatientById, onSelectBed]
  );

  const hasActiveFilter =
    Boolean(search.trim()) ||
    wardFilter !== 'All' ||
    catFilter !== 'All' ||
    statusFilter !== 'All';

  const resetAllFilters = () => {
    setSearch('');
    setWardFilter('All');
    setCatFilter('All');
    setStatusFilter('All');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
            Hospital Bed Inventory ({beds.length} Beds)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Unified physical bed registry tracking room numbers, categories, occupancy states, and audit updates.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onNavigateHistory && (
            <button
              type="button"
              onClick={onNavigateHistory}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-xs font-medium text-[#172B3A]"
            >
              <History className="w-3.5 h-3.5 text-[#147F80]" />
              Full Audit History
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingBed(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Bed
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden shadow-[0_1px_2px_rgba(23,43,58,0.02)]">
        <div className="p-4 border-b border-[#E5EDF1] flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Bed ID, Room Number, or Assigned Patient..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
            >
              <option value="All">All Wards</option>
              {wards.map((w) => (
                <option key={w.id} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
            >
              <option value="All">All Categories</option>
              {BED_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium border border-[#E5EDF1] rounded-lg bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Reserved">Reserved</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Inactive">Inactive</option>
            </select>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] hover:bg-white text-xs font-medium text-[#64748B] hover:text-[#172B3A]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredBeds}
          pageSize={12}
          pageSizeOptions={[10, 12, 24, 36]}
          onRowClick={(r) => onSelectBed(r)}
          emptyTitle="No matching beds found"
          emptyDescription="Clear active ward, category, or status filters to inspect the hospital bed inventory."
          emptyActionLabel={hasActiveFilter ? 'Reset Filters' : undefined}
          onEmptyAction={hasActiveFilter ? resetAllFilters : undefined}
        />
      </div>

      {/* Individual Bed Allocation History Drawer */}
      <BedDrawer
        isOpen={Boolean(historyBed)}
        onClose={() => setHistoryBed(null)}
        title={historyBed ? `Allocation History · ${historyBed.bedNumber}` : 'Bed History'}
        subtitle={historyBed ? `${historyBed.ward} · Room ${historyBed.roomNumber}` : ''}
      >
        {historyBed && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] flex items-center justify-between">
              <div>
                <p className="text-[#64748B]">Current Status</p>
                <div className="mt-1">
                  <BedStatusPill status={historyBed.status} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-[#64748B]">Daily Tariff</p>
                <p className="font-semibold text-[#172B3A] tabular-nums mt-0.5">
                  {formatINR(historyBed.dailyRate)}/day
                </p>
              </div>
            </div>

            {selectedBedHistory.length === 0 ? (
              <p className="text-[#94A3B8]">No prior patient stays logged for {historyBed.bedNumber}.</p>
            ) : (
              <div className="divide-y divide-[#F1F5F7] rounded-xl border border-[#E5EDF1]">
                {selectedBedHistory.map((h) => (
                  <div key={h.id} className="p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#172B3A]">
                        {getPatientById(h.patientId)?.fullName || h.patientId}{' '}
                        <span className="font-mono text-[11px] text-[#147F80]">
                          ({h.admissionId})
                        </span>
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                        {formatDate(h.admissionDate)} &rarr;{' '}
                        {h.dischargeDate ? formatDate(h.dischargeDate) : 'Active Stay'}
                      </p>
                    </div>
                    <Badge status={h.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </BedDrawer>

      <BedFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingBed(null);
        }}
        initialData={editingBed}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteBed(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title={`Remove Bed ${deleteTarget?.bedNumber || ''}?`}
        message="Occupied or reserved beds cannot be removed until vacated."
        confirmLabel="Remove Bed"
        variant="danger"
      />
    </div>
  );
}
