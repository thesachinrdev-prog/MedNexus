import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Building2,
  User,
  Clock,
  CheckCircle2,
  Sparkles,
  Wrench,
  Ban,
  X,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { BedStatusPill } from '../components/BedWardUI';
import {
  BED_STATUS_STYLE,
  computeLengthOfStayDays,
  inferBedCategory,
} from '../../../utils/bedManagement';

const STATUS_LEGEND = [
  { status: 'Available', label: 'Available' },
  { status: 'Occupied', label: 'Occupied' },
  { status: 'Reserved', label: 'Reserved' },
  { status: 'Cleaning', label: 'Cleaning' },
  { status: 'Maintenance', label: 'Maintenance' },
  { status: 'Inactive', label: 'Inactive' },
];

/**
 * LEVEL 2 — INTERACTIVE WARD BED MAP
 * Clean architectural room-by-room bed map without chaotic neon boxes.
 * Clicking any bed opens the contextual Bed Inspector Drawer.
 */
export default function InteractiveBedMapView({
  initialWardFilter = 'All',
  selectedBedId,
  onSelectBed,
}) {
  const { wards, beds, admissions, getPatientById } = useHospital();

  const [wardFilter, setWardFilter] = useState(initialWardFilter || 'All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (initialWardFilter && initialWardFilter !== 'All') {
      setWardFilter(initialWardFilter);
    }
  }, [initialWardFilter]);

  const wardGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeWards =
      wardFilter === 'All' ? wards : wards.filter((w) => w.name === wardFilter);

    return activeWards
      .map((wardObj) => {
        const allWardBeds = beds.filter((b) => b.ward === wardObj.name);
        const filteredBeds = allWardBeds.filter((bed) => {
          if (statusFilter !== 'All' && bed.status !== statusFilter) return false;
          if (!q) return true;
          const pat = bed.assignedPatientId ? getPatientById(bed.assignedPatientId) : null;
          return (
            String(bed.bedNumber || '').toLowerCase().includes(q) ||
            String(bed.roomNumber || '').toLowerCase().includes(q) ||
            String(pat?.fullName || '').toLowerCase().includes(q) ||
            String(bed.assignedPatientId || '').toLowerCase().includes(q)
          );
        });

        const roomsMap = filteredBeds.reduce((acc, b) => {
          const rm = b.roomNumber || 'General Bay';
          if (!acc[rm]) acc[rm] = [];
          acc[rm].push(b);
          return acc;
        }, {});

        return {
          ward: wardObj,
          allCount: allWardBeds.length,
          availableCount: allWardBeds.filter((b) => b.status === 'Available').length,
          occupiedCount: allWardBeds.filter((b) => b.status === 'Occupied').length,
          beds: filteredBeds,
          rooms: Object.entries(roomsMap)
            .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
            .map(([roomNumber, roomBeds]) => ({
              roomNumber,
              beds: roomBeds,
              freeCount: roomBeds.filter((b) => b.status === 'Available').length,
            })),
        };
      })
      .filter((grp) => grp.beds.length > 0);
  }, [wards, beds, wardFilter, statusFilter, search, getPatientById]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#172B3A]">
            Interactive Ward Bed Map
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Structured room-level visualization across {wards.length} wards ({beds.length} configured beds). Select any bed tile to review details or trigger workflows.
          </p>
        </div>

        {/* Filterable Status Legend */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#E5EDF1] rounded-xl px-3 py-2">
          {STATUS_LEGEND.map((item) => {
            const st = BED_STATUS_STYLE[item.status] || BED_STATUS_STYLE.Available;
            const active = statusFilter === item.status;
            return (
              <button
                key={item.status}
                type="button"
                onClick={() =>
                  setStatusFilter((prev) => (prev === item.status ? 'All' : item.status))
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                  active
                    ? `${st.badgeBg} ${st.badgeText} ${st.badgeBorder}`
                    : 'border-transparent hover:bg-[#FAFBFC] text-[#172B3A]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ward Selector & Search Strip */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWardFilter('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              wardFilter === 'All'
                ? 'bg-[#172B3A] text-white border-[#172B3A]'
                : 'bg-[#FAFBFC] text-[#64748B] border-[#E5EDF1] hover:text-[#172B3A]'
            }`}
          >
            All Wards ({beds.length})
          </button>
          {wards.map((w) => {
            const count = beds.filter((b) => b.ward === w.name).length;
            const active = wardFilter === w.name;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setWardFilter(w.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-[#147F80] text-white border-[#147F80]'
                    : 'bg-[#FAFBFC] text-[#64748B] border-[#E5EDF1] hover:text-[#172B3A]'
                }`}
              >
                {w.wardNumber} &middot; {w.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full xl:w-64">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find bed ID, room, or patient..."
            className="w-full h-9 pl-8 pr-7 text-xs bg-[#FAFBFC] border border-[#E5EDF1] rounded-lg text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear bed map search"
              className="p-0.5 text-[#94A3B8] hover:text-[#172B3A] absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Ward-by-Room Clean Structural Layout */}
      {wardGroups.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5EDF1] p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#172B3A]">
            No beds match the selected filters
          </p>
          <button
            type="button"
            onClick={() => {
              setWardFilter('All');
              setStatusFilter('All');
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg bg-[#147F80] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {wardGroups.map(({ ward, allCount, availableCount, occupiedCount, rooms }) => {
            const occPct = allCount ? Math.round((occupiedCount / allCount) * 100) : 0;
            return (
              <section
                key={ward.id}
                className="bg-white rounded-xl border border-[#E5EDF1] shadow-[0_1px_2px_rgba(23,43,58,0.03)] overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[#FAFBFC] border-b border-[#E5EDF1] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-[#147F80]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-semibold text-[#172B3A] truncate">
                        {ward.wardNumber} &mdash; {ward.name}{' '}
                        <span className="text-[#64748B] font-normal">
                          &middot; {ward.department} ({ward.floor})
                        </span>
                      </h3>
                      <p className="text-[11px] text-[#64748B]">
                        Station: {ward.nurseStation} &middot; Supervisor: {ward.supervisor} &middot;{' '}
                        {rooms.length} Rooms
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs tabular-nums shrink-0">
                    <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#16A37A] font-semibold">
                      {availableCount} Available
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E5EDF1] text-[#172B3A] font-semibold">
                      {occupiedCount}/{allCount} Occupied ({occPct}%)
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {rooms.map((room) => (
                    <div
                      key={room.roomNumber}
                      className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EDF1] pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#E5EDF1] font-mono text-[11px] font-semibold text-[#172B3A]">
                            Room {room.roomNumber}
                          </span>
                          <span className="text-[11px] text-[#64748B]">
                            {room.beds.length} {room.beds.length === 1 ? 'Bed bay' : 'Bed bays'}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-[#147F80] tabular-nums">
                          {room.freeCount} open
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3">
                        {room.beds.map((bed) => {
                          const style = BED_STATUS_STYLE[bed.status] || BED_STATUS_STYLE.Available;
                          const patient = bed.assignedPatientId
                            ? getPatientById(bed.assignedPatientId)
                            : null;
                          const adm = bed.admissionId
                            ? admissions.find((a) => a.id === bed.admissionId)
                            : null;
                          const los = adm ? computeLengthOfStayDays(adm.admissionDate) : null;
                          const isSelected = selectedBedId === bed.id;

                          return (
                            <button
                              key={bed.id}
                              type="button"
                              onClick={() => onSelectBed(bed)}
                              className={`relative overflow-hidden text-left rounded-lg border border-[#E5EDF1] bg-white p-3.5 transition-all flex flex-col justify-between min-h-[118px] ${
                                isSelected
                                  ? 'ring-2 ring-[#147F80] border-[#147F80]'
                                  : 'hover:border-[#CBD5E1] hover:shadow-sm'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`absolute inset-y-0 left-0 w-[3px] ${style.accentBar}`}
                              />

                              <div className="flex items-start justify-between gap-2 pl-1">
                                <div>
                                  <p className="font-mono text-sm font-semibold text-[#172B3A] leading-tight">
                                    {bed.bedNumber}
                                  </p>
                                  <p className="text-[11px] text-[#64748B] mt-0.5">
                                    {inferBedCategory(bed)}
                                  </p>
                                </div>
                                <BedStatusPill status={bed.status} />
                              </div>

                              <div className="mt-3 pt-2 border-t border-[#F1F5F7] text-xs pl-1">
                                {bed.status === 'Occupied' && patient ? (
                                  <div className="space-y-0.5">
                                    <p className="font-semibold text-[#172B3A] truncate inline-flex items-center gap-1.5 w-full">
                                      <User className="w-3 h-3 text-[#147F80] shrink-0" />
                                      <span className="truncate">{patient.fullName}</span>
                                    </p>
                                    <p className="text-[11px] text-[#64748B] flex items-center justify-between">
                                      <span className="font-mono">{adm?.id || bed.admissionId}</span>
                                      {los && <span>Day {los}</span>}
                                    </p>
                                  </div>
                                ) : bed.status === 'Available' ? (
                                  <p className="text-[11px] font-medium text-[#16A37A] inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Ready for allocation
                                  </p>
                                ) : bed.status === 'Reserved' ? (
                                  <p className="text-[11px] font-medium text-[#D99A35] inline-flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    Reserved hold
                                  </p>
                                ) : bed.status === 'Cleaning' ? (
                                  <p className="text-[11px] font-medium text-[#3B82F6] inline-flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    Housekeeping active
                                  </p>
                                ) : bed.status === 'Maintenance' ? (
                                  <p className="text-[11px] font-medium text-[#DC5555] inline-flex items-center gap-1.5 truncate w-full">
                                    <Wrench className="w-3.5 h-3.5 shrink-0" />
                                    <span className="truncate">
                                      {bed.maintenanceNotes || 'Maintenance'}
                                    </span>
                                  </p>
                                ) : (
                                  <p className="text-[11px] font-medium text-[#64748B] inline-flex items-center gap-1.5">
                                    <Ban className="w-3.5 h-3.5" />
                                    Inactive capacity
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
