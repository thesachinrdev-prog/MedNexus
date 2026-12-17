import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  BarChart3,
  Download,
  Printer,
  UserPlus,
  CalendarClock,
  ClipboardList,
  Wallet,
  BedDouble,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import { exportToCSV } from '../../../utils/csvExport';
import { formatDate, formatINR } from '../../../utils/formatters';
import { DeskPage, DeskStatCard, DeskSurface } from '../components/FrontDeskUI';

export default function ReceptionistReportsPage() {
  const {
    patients,
    appointments,
    opVisits,
    admissions,
    beds,
    invoices,
    getPatientById,
    getDoctorById,
    addToast,
  } = useHospital();

  const [reportDate, setReportDate] = useState(dayjs().format('YYYY-MM-DD'));

  const summary = useMemo(() => {
    const dayRegs = patients.filter(
      (p) => (p.registrationDate || p.registeredDate) === reportDate
    );
    const dayApts = appointments.filter((a) => a.date === reportDate);
    const dayOps = opVisits.filter((v) => v.visitDate === reportDate);
    const dayAdmissions = admissions.filter((a) => a.admissionDate === reportDate);
    const dayInvoices = invoices.filter((i) => i.invoiceDate === reportDate);

    const dayCollected = dayInvoices.reduce(
      (sum, inv) => sum + (Number(inv.paidAmount) || 0),
      0
    );
    const dayBilled = dayInvoices.reduce(
      (sum, inv) => sum + (Number(inv.totalAmount) || 0),
      0
    );

    const aptBreakdown = {
      Completed: dayApts.filter((a) => a.status === 'Completed').length,
      Upcoming: dayApts.filter((a) => a.status === 'Upcoming' || a.status === 'Pending').length,
      Cancelled: dayApts.filter((a) => a.status === 'Cancelled').length,
    };

    const deptCounts = {};
    dayApts
      .filter((a) => a.status !== 'Cancelled')
      .forEach((a) => {
        deptCounts[a.department] = (deptCounts[a.department] || 0) + 1;
      });
    dayOps.forEach((v) => {
      deptCounts[v.department] = (deptCounts[v.department] || 0) + 1;
    });

    const deptRows = Object.entries(deptCounts)
      .map(([department, visits]) => ({ department, visits }))
      .sort((a, b) => b.visits - a.visits);

    const methodTotals = {};
    dayInvoices.forEach((inv) => {
      if ((Number(inv.paidAmount) || 0) > 0) {
        const mode = inv.paymentMethod || 'Cash';
        methodTotals[mode] = (methodTotals[mode] || 0) + (Number(inv.paidAmount) || 0);
      }
    });

    const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
    const occupancyRate = beds.length ? Math.round((occupiedBeds / beds.length) * 100) : 0;

    return {
      dayRegs,
      dayApts,
      dayOps,
      dayAdmissions,
      dayInvoices,
      dayCollected,
      dayBilled,
      aptBreakdown,
      deptRows,
      methodTotals,
      occupiedBeds,
      occupancyRate,
    };
  }, [patients, appointments, opVisits, admissions, invoices, beds, reportDate]);

  const handleExportCSV = () => {
    const rows = summary.dayApts.map((a) => ({
      id: a.id,
      date: a.date,
      timeSlot: a.timeSlot,
      patient: getPatientById(a.patientId)?.fullName || a.patientId,
      doctor: getDoctorById(a.doctorId)?.name || a.doctorId,
      department: a.department,
      status: a.status,
      checkIn: a.checkInStatus || 'Not Arrived',
    }));

    if (rows.length === 0) {
      addToast('No appointment records found for this date to export.', 'info');
      return;
    }

    exportToCSV(
      `front-desk-report-${reportDate}`,
      [
        { label: 'Appointment ID', accessor: 'id' },
        { label: 'Date', accessor: 'date' },
        { label: 'Time Slot', accessor: 'timeSlot' },
        { label: 'Patient', accessor: 'patient' },
        { label: 'Doctor', accessor: 'doctor' },
        { label: 'Department', accessor: 'department' },
        { label: 'Status', accessor: 'status' },
        { label: 'Check-In Stage', accessor: 'checkIn' },
      ],
      rows
    );
    addToast(`Exported daily report for ${formatDate(reportDate)}.`, 'success', 'CSV Exported');
  };

  return (
    <DeskPage>
      <PageHeader
        title="Daily Reports"
        subtitle="Shift handover operational report for registrations, appointments, OP/IP volume, and collections."
        actions={
          <div className="flex flex-wrap items-center gap-2 no-print">
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="h-9 px-3 text-[12.5px] font-medium border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
            />
            <button
              type="button"
              onClick={handleExportCSV}
              className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#172B3A]"
            >
              <Download className="w-3.5 h-3.5 text-[#147F80]" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Shift Report
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <DeskStatCard
          label="New Registrations"
          value={summary.dayRegs.length}
          subtext={`Registered on ${formatDate(reportDate)}`}
          icon={UserPlus}
          tone="teal"
        />
        <DeskStatCard
          label="Appointments"
          value={summary.dayApts.length}
          subtext={`${summary.aptBreakdown.Completed} completed · ${summary.aptBreakdown.Cancelled} cancelled`}
          icon={CalendarClock}
          tone="blue"
        />
        <DeskStatCard
          label="OP Visits & Admissions"
          value={`${summary.dayOps.length} / ${summary.dayAdmissions.length}`}
          subtext={`Bed occupancy ${summary.occupancyRate}% (${summary.occupiedBeds}/${beds.length})`}
          icon={ClipboardList}
          tone="slate"
        />
        <DeskStatCard
          label="Collections"
          value={formatINR(summary.dayCollected)}
          subtext={`Out of ${formatINR(summary.dayBilled)} billed`}
          icon={Wallet}
          tone="emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <DeskSurface
            title="Department Traffic Breakdown"
            subtitle={`Scheduled consultations and OP visits on ${formatDate(reportDate)}`}
            action={<BarChart3 className="w-4 h-4 text-[#147F80]" />}
          >
            {summary.deptRows.length === 0 ? (
              <p className="py-6 text-center text-[12.5px] text-[#64748B]">
                No department visits recorded for this date.
              </p>
            ) : (
              <div className="space-y-3">
                {summary.deptRows.map((row) => {
                  const maxVal = summary.deptRows[0]?.visits || 1;
                  const pct = Math.round((row.visits / maxVal) * 100);
                  return (
                    <div key={row.department} className="space-y-1">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="font-medium text-[#172B3A]">{row.department}</span>
                        <span className="font-semibold text-[#147F80] tabular-nums">
                          {row.visits} visit{row.visits > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#147F80]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </DeskSurface>
        </div>

        <div className="lg:col-span-6">
          <DeskSurface
            title="Collections by Payment Mode"
            subtitle={`Cash & digital settlements recorded on ${formatDate(reportDate)}`}
            action={<BedDouble className="w-4 h-4 text-[#147F80]" />}
          >
            {Object.keys(summary.methodTotals).length === 0 ? (
              <p className="py-6 text-center text-[12.5px] text-[#64748B]">
                No payments collected on this date.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F5F9] -my-2">
                {Object.entries(summary.methodTotals).map(([mode, total]) => (
                  <div
                    key={mode}
                    className="py-3 flex items-center justify-between text-[13px]"
                  >
                    <span className="font-medium text-[#172B3A]">{mode}</span>
                    <span className="font-semibold text-[#159B70] tabular-nums">
                      {formatINR(total)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </DeskSurface>
        </div>
      </div>

      <DeskSurface
        title="Daily Appointment & Visit Log"
        subtitle={`${summary.dayApts.length} scheduled records on ${formatDate(reportDate)}`}
        noPadding
      >
        {summary.dayApts.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[#64748B]">
            No appointments logged on {formatDate(reportDate)}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[#E5EDF1] bg-[#F8FAFC] text-[11px] uppercase tracking-wider text-[#64748B]">
                  <th className="px-4 py-2.5">Apt ID</th>
                  <th className="px-4 py-2.5">Time</th>
                  <th className="px-4 py-2.5">Patient</th>
                  <th className="px-4 py-2.5">Doctor</th>
                  <th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {summary.dayApts.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAFBFC]">
                    <td className="px-4 py-2.5 font-mono text-[11.5px]">{a.id}</td>
                    <td className="px-4 py-2.5 tabular-nums">{a.timeSlot}</td>
                    <td className="px-4 py-2.5 font-medium text-[#172B3A]">
                      {getPatientById(a.patientId)?.fullName || a.patientId}
                    </td>
                    <td className="px-4 py-2.5 text-[#475569]">
                      {getDoctorById(a.doctorId)?.name || a.doctorId}
                    </td>
                    <td className="px-4 py-2.5 text-[#475569]">{a.department}</td>
                    <td className="px-4 py-2.5">
                      <Badge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DeskSurface>
    </DeskPage>
  );
}
