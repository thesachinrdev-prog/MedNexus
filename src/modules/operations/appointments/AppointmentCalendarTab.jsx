import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Stethoscope,
} from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import { TIME_SLOTS } from '../../../data/mockData';
import { formatDate } from '../../../utils/formatters';

const SCALES = [
  { id: 'day', label: 'Daily' },
  { id: 'week', label: 'Weekly' },
  { id: 'month', label: 'Monthly' },
];

const BLOCK_STYLES = {
  Completed: 'border-l-[#16A37A] bg-[#ECFDF5]/60 hover:bg-[#ECFDF5]',
  Confirmed: 'border-l-[#147F80] bg-[#F0FDFA]/80 hover:bg-[#F0FDFA]',
  Upcoming: 'border-l-[#4285C5] bg-[#EFF6FF]/70 hover:bg-[#EFF6FF]',
  Pending: 'border-l-[#E5A329] bg-[#FFFBEB]/75 hover:bg-[#FFFBEB]',
  Cancelled: 'border-l-[#DC5353] bg-[#FEF2F2]/60 opacity-65 hover:opacity-100',
};

/**
 * Interactive Appointment Calendar supporting Daily (with open slot booking),
 * Weekly (7-day column view), and Monthly schedules scoped by Department or Doctor.
 */
export default function AppointmentCalendarTab({
  appointments = [],
  departments = [],
  doctors = [],
  todayStr,
  getPatientById,
  getDoctorById,
  onInspectAppointment,
  onBookSlot,
}) {
  const [scale, setScale] = useState('week');
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [monthCursor, setMonthCursor] = useState(dayjs(todayStr).startOf('month'));
  const [calDept, setCalDept] = useState('All');
  const [calDoctor, setCalDoctor] = useState('All');

  const scopedAppointments = useMemo(
    () =>
      appointments.filter((a) => {
        if (calDept !== 'All' && a.department !== calDept) return false;
        if (calDoctor !== 'All' && a.doctorId !== calDoctor) return false;
        return true;
      }),
    [appointments, calDept, calDoctor]
  );

  const dayScheduleRows = useMemo(() => {
    const dayItems = scopedAppointments.filter((a) => a.date === selectedDate);
    return TIME_SLOTS.map((slot) => {
      const slotApts = dayItems.filter((a) => a.timeSlot === slot);
      return {
        slot,
        appointments: slotApts,
      };
    });
  }, [scopedAppointments, selectedDate]);

  const weekColumns = useMemo(() => {
    const start = dayjs(selectedDate).startOf('week');
    return Array.from({ length: 7 }, (_, i) => {
      const dObj = start.add(i, 'day');
      const dateStr = dObj.format('YYYY-MM-DD');
      return {
        dateStr,
        dayName: dObj.format('ddd'),
        dateLabel: dObj.format('DD MMM'),
        appointments: scopedAppointments
          .filter((a) => a.date === dateStr)
          .sort((a, b) => String(a.timeSlot || '').localeCompare(String(b.timeSlot || ''))),
      };
    });
  }, [selectedDate, scopedAppointments]);

  const monthCells = useMemo(() => {
    const start = monthCursor.startOf('month');
    const offset = start.day();
    const totalDays = monthCursor.daysInMonth();
    const cells = [];
    for (let i = 0; i < offset; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) {
      const dateStr = monthCursor.date(d).format('YYYY-MM-DD');
      cells.push({
        day: d,
        dateStr,
        appointments: scopedAppointments.filter((a) => a.date === dateStr),
      });
    }
    return cells;
  }, [monthCursor, scopedAppointments]);

  const selectedDayAgenda = useMemo(
    () =>
      scopedAppointments
        .filter((a) => a.date === selectedDate)
        .sort((a, b) => String(a.timeSlot || '').localeCompare(String(b.timeSlot || ''))),
    [scopedAppointments, selectedDate]
  );

  const stepPeriod = (dir) => {
    if (scale === 'month') {
      const next = monthCursor.add(dir, 'month');
      setMonthCursor(next);
      setSelectedDate(next.format('YYYY-MM-DD'));
    } else if (scale === 'week') {
      const next = dayjs(selectedDate).add(dir * 7, 'day');
      setSelectedDate(next.format('YYYY-MM-DD'));
      setMonthCursor(next.startOf('month'));
    } else {
      const next = dayjs(selectedDate).add(dir, 'day');
      setSelectedDate(next.format('YYYY-MM-DD'));
      setMonthCursor(next.startOf('month'));
    }
  };

  return (
    <div className="space-y-4">
      {/* Calendar Control Strip */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E5EDF1] bg-[#F7F9FA] p-0.5">
            {SCALES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScale(s.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  scale === s.id
                    ? 'bg-[#172B3A] text-white font-semibold'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => stepPeriod(-1)}
              aria-label="Previous period"
              className="p-1.5 rounded-lg border border-[#E5EDF1] hover:bg-[#FAFBFC] text-[#64748B]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDate(todayStr);
                setMonthCursor(dayjs(todayStr).startOf('month'));
              }}
              className="px-2.5 h-8 rounded-lg border border-[#E5EDF1] hover:bg-[#FAFBFC] text-xs font-semibold text-[#172B3A]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => stepPeriod(1)}
              aria-label="Next period"
              className="p-1.5 rounded-lg border border-[#E5EDF1] hover:bg-[#FAFBFC] text-[#64748B]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <span className="text-sm font-semibold text-[#172B3A] ml-1">
            {scale === 'month'
              ? monthCursor.format('MMMM YYYY')
              : scale === 'week'
              ? `Week of ${formatDate(weekColumns[0].dateStr, 'DD MMM YYYY')}`
              : formatDate(selectedDate, 'dddd, DD MMM YYYY')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={calDept}
            onChange={(e) => setCalDept(e.target.value)}
            aria-label="Filter calendar by department"
            className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={calDoctor}
            onChange={(e) => setCalDoctor(e.target.value)}
            aria-label="Filter calendar by doctor"
            className="h-8 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A] max-w-[190px]"
          >
            <option value="All">All Physicians</option>
            {doctors
              .filter((d) => calDept === 'All' || d.department === calDept)
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Daily Slot Timeline */}
      {scale === 'day' && (
        <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#147F80]" />
              <span className="text-xs font-semibold text-[#172B3A]">
                Consultation Slot Matrix &middot; {formatDate(selectedDate, 'DD MMM YYYY')}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B]">
              Click an empty slot to book directly for {calDoctor !== 'All' ? getDoctorById(calDoctor)?.name : 'available doctor'}
            </span>
          </div>

          <div className="divide-y divide-[#F1F5F7]">
            {dayScheduleRows.map(({ slot, appointments: slotApts }) => (
              <div
                key={slot}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-[#FAFBFC]/60"
              >
                <div className="w-24 shrink-0 font-mono text-xs font-semibold text-[#172B3A] tabular-nums">
                  {slot}
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {slotApts.map((apt) => {
                    const pat = getPatientById(apt.patientId);
                    const doc = getDoctorById(apt.doctorId);
                    return (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={() => onInspectAppointment(apt)}
                        className={`p-2.5 rounded-lg border border-[#E5EDF1] border-l-[3px] text-left transition-colors ${
                          BLOCK_STYLES[apt.status] || BLOCK_STYLES.Upcoming
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#172B3A] truncate">
                            {pat?.fullName || apt.patientId}
                          </span>
                          <Badge status={apt.status} />
                        </div>
                        <p className="text-[11px] text-[#64748B] truncate mt-1">
                          {doc?.name} &middot; {apt.department}
                        </p>
                      </button>
                    );
                  })}

                  {(calDoctor === 'All' || slotApts.filter((a) => a.status !== 'Cancelled').length === 0) && (
                    <button
                      type="button"
                      onClick={() =>
                        onBookSlot?.({
                          date: selectedDate,
                          timeSlot: slot,
                          doctorId: calDoctor !== 'All' ? calDoctor : '',
                          department: calDept !== 'All' ? calDept : '',
                        })
                      }
                      className="p-2.5 rounded-lg border border-dashed border-[#CBD5E1] hover:border-[#147F80] hover:bg-[#F0FDFA]/40 text-left text-[11.5px] text-[#64748B] hover:text-[#147F80] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Book open {slot} slot</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly 7-Day Grid */}
      {scale === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
          {weekColumns.map((col) => {
            const isToday = col.dateStr === todayStr;
            const isSelected = col.dateStr === selectedDate;
            return (
              <div
                key={col.dateStr}
                className={`bg-white rounded-xl border p-3 flex flex-col justify-between min-h-[260px] ${
                  isSelected
                    ? 'border-[#147F80] ring-1 ring-[#147F80]/15'
                    : 'border-[#E5EDF1]'
                }`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedDate(col.dateStr)}
                    className="w-full pb-2.5 border-b border-[#F1F5F7] flex items-center justify-between"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      {col.dayName}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                        isToday ? 'bg-[#172B3A] text-white' : 'text-[#172B3A]'
                      }`}
                    >
                      {col.dateLabel}
                    </span>
                  </button>

                  <div className="mt-2.5 space-y-1.5">
                    {col.appointments.length === 0 ? (
                      <p className="text-[11px] text-[#94A3B8] py-8 text-center">No bookings</p>
                    ) : (
                      col.appointments.map((apt) => {
                        const pat = getPatientById(apt.patientId);
                        const doc = getDoctorById(apt.doctorId);
                        return (
                          <button
                            key={apt.id}
                            type="button"
                            onClick={() => onInspectAppointment(apt)}
                            className={`w-full text-left p-2 rounded-lg border border-[#E5EDF1] border-l-[3px] transition-colors ${
                              BLOCK_STYLES[apt.status] || BLOCK_STYLES.Upcoming
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-[10px] font-semibold text-[#172B3A] tabular-nums">
                                {apt.timeSlot}
                              </span>
                              <span className="text-[9.5px] font-medium text-[#64748B]">
                                {apt.status}
                              </span>
                            </div>
                            <p className="text-[11.5px] font-semibold text-[#172B3A] truncate mt-0.5">
                              {pat?.fullName || apt.patientId}
                            </p>
                            <p className="text-[10px] text-[#64748B] truncate">
                              {doc?.name || apt.department}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onBookSlot?.({
                      date: col.dateStr,
                      doctorId: calDoctor !== 'All' ? calDoctor : '',
                      department: calDept !== 'All' ? calDept : '',
                    })
                  }
                  className="mt-3 pt-2 border-t border-[#F1F5F7] text-[11px] font-semibold text-[#147F80] hover:underline flex items-center justify-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Slot
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Monthly Overview + Day Agenda */}
      {scale === 'month' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8 bg-white rounded-xl border border-[#E5EDF1] p-5">
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#64748B] pb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {monthCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-20 rounded-lg bg-[#FAFBFC]" />;
                }
                const isToday = cell.dateStr === todayStr;
                const isSelected = cell.dateStr === selectedDate;
                const activeCount = cell.appointments.filter((a) => a.status !== 'Cancelled').length;
                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateStr)}
                    className={`h-20 p-1.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-[#147F80] bg-[#F0FDFA]/50 ring-1 ring-[#147F80]/20'
                        : isToday
                        ? 'border-[#172B3A]/40 bg-[#F7F9FA]'
                        : 'border-[#E5EDF1] hover:border-[#CBD5E1] bg-white'
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center tabular-nums ${
                        isToday ? 'bg-[#172B3A] text-white' : 'text-[#172B3A]'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {cell.appointments.length > 0 && (
                      <span className="block text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1] truncate tabular-nums">
                        {activeCount} active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="xl:col-span-4 bg-white rounded-xl border border-[#E5EDF1] p-5 flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-[#F1F5F7]">
                <h3 className="text-sm font-semibold text-[#172B3A]">
                  {formatDate(selectedDate, 'dddd, DD MMM YYYY')}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {selectedDayAgenda.length} appointments matching filters
                </p>
              </div>

              <div className="mt-3 space-y-2 max-h-[400px] overflow-y-auto">
                {selectedDayAgenda.length === 0 ? (
                  <p className="text-xs text-[#94A3B8] py-10 text-center">
                    No appointments scheduled on this date.
                  </p>
                ) : (
                  selectedDayAgenda.map((apt) => {
                    const pat = getPatientById(apt.patientId);
                    const doc = getDoctorById(apt.doctorId);
                    return (
                      <div
                        key={apt.id}
                        onClick={() => onInspectAppointment(apt)}
                        className="p-3 rounded-lg border border-[#E5EDF1] hover:border-[#147F80]/50 cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-[#147F80] tabular-nums">
                            {apt.timeSlot}
                          </span>
                          <Badge status={apt.status} />
                        </div>
                        <p className="text-xs font-semibold text-[#172B3A]">
                          {pat?.fullName || apt.patientId}
                        </p>
                        <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
                          <Stethoscope className="w-3 h-3 text-[#147F80]" />
                          {doc?.name} &middot; {apt.department}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <Button
              size="sm"
              className="mt-4 w-full"
              onClick={() =>
                onBookSlot?.({
                  date: selectedDate,
                  doctorId: calDoctor !== 'All' ? calDoctor : '',
                  department: calDept !== 'All' ? calDept : '',
                })
              }
            >
              Book on {formatDate(selectedDate, 'DD MMM')}
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
