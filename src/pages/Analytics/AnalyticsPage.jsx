import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  Users,
  IndianRupee,
  CalendarClock,
  Bed,
  Download,
  TrendingUp,
  Activity,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import { calculateAge, formatINR } from '../../utils/formatters';
import { exportToCSV } from '../../utils/csvExport';
import { HISTORICAL_MONTHLY_TRENDS } from '../../data/mockData';

const GENDER_COLORS = ['#0D9488', '#17283B', '#3B82F6'];

export default function AnalyticsPage() {
  const {
    patients,
    doctors,
    appointments,
    admissions,
    beds,
    invoices,
    departments,
  } = useHospital();

  const [dateRange, setDateRange] = useState('all');
  const [deptFilter, setDeptFilter] = useState('All');

  const isInRange = (dateStr) => {
    if (dateRange === 'all' || !dateStr) return true;
    const diff = dayjs().diff(dayjs(dateStr), 'day');
    if (dateRange === '7d') return diff <= 7;
    if (dateRange === '30d') return diff <= 30;
    if (dateRange === '6m') return diff <= 180;
    return true;
  };

  const filteredData = useMemo(() => {
    const fApts = appointments.filter(
      (a) => isInRange(a.date) && (deptFilter === 'All' || a.department === deptFilter)
    );
    const fAdm = admissions.filter(
      (a) => isInRange(a.admissionDate) && (deptFilter === 'All' || a.department === deptFilter)
    );
    const fInv = invoices.filter(
      (i) => isInRange(i.invoiceDate) && (deptFilter === 'All' || i.department === deptFilter)
    );
    const fPat = patients.filter((p) => isInRange(p.registrationDate));
    return { fApts, fAdm, fInv, fPat };
  }, [appointments, admissions, invoices, patients, dateRange, deptFilter]);

  const metrics = useMemo(() => {
    const totalBilled = filteredData.fInv.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const totalCollected = filteredData.fInv.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    const outstanding = Math.max(0, totalBilled - totalCollected);

    const totalApts = filteredData.fApts.length;
    const cancelledApts = filteredData.fApts.filter((a) => a.status === 'Cancelled').length;
    const cancellationRate = totalApts > 0 ? ((cancelledApts / totalApts) * 100).toFixed(1) : '0.0';

    const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
    const occupancyRate = beds.length > 0 ? Math.round((occupiedBeds / beds.length) * 100) : 0;

    return {
      totalPatients: filteredData.fPat.length,
      totalBilled,
      totalCollected,
      outstanding,
      totalApts,
      cancellationRate,
      occupancyRate,
      admissionsCount: filteredData.fAdm.length,
    };
  }, [filteredData, beds]);

  // Age & Gender distribution
  const genderDistribution = useMemo(() => {
    const counts = { Male: 0, Female: 0, Other: 0 };
    filteredData.fPat.forEach((p) => {
      counts[p.gender] = (counts[p.gender] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, val]) => val > 0)
      .map(([name, value], idx) => ({ name, value, color: GENDER_COLORS[idx % GENDER_COLORS.length] }));
  }, [filteredData.fPat]);

  const ageDistribution = useMemo(() => {
    const brackets = [
      { label: '0–18', min: 0, max: 18, count: 0 },
      { label: '19–35', min: 19, max: 35, count: 0 },
      { label: '36–50', min: 36, max: 50, count: 0 },
      { label: '51–65', min: 51, max: 65, count: 0 },
      { label: '65+', min: 66, max: 120, count: 0 },
    ];
    filteredData.fPat.forEach((p) => {
      const age = calculateAge(p.dob);
      if (typeof age === 'number') {
        const b = brackets.find((br) => age >= br.min && age <= br.max);
        if (b) b.count += 1;
      }
    });
    return brackets.map((b) => ({ group: b.label, patients: b.count }));
  }, [filteredData.fPat]);

  // Department-wise Revenue & Appointments
  const deptBreakdown = useMemo(() => {
    const activeDepts =
      deptFilter === 'All' ? departments.map((d) => d.name) : [deptFilter];
    return activeDepts.map((dept) => {
      const aptCount = filteredData.fApts.filter((a) => a.department === dept).length;
      const admCount = filteredData.fAdm.filter((a) => a.department === dept).length;
      const rev = filteredData.fInv
        .filter((i) => i.department === dept)
        .reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
      return {
        department: dept.length > 12 ? `${dept.slice(0, 11)}.` : dept,
        fullName: dept,
        appointments: aptCount,
        admissions: admCount,
        revenue: rev,
      };
    });
  }, [departments, deptFilter, filteredData]);

  // Top Doctor Performance
  const doctorPerformance = useMemo(() => {
    return doctors
      .filter((d) => deptFilter === 'All' || d.department === deptFilter)
      .map((doc) => {
        const docApts = filteredData.fApts.filter((a) => a.doctorId === doc.id);
        const completed = docApts.filter((a) => a.status === 'Completed').length;
        const ipCount = filteredData.fAdm.filter((a) => a.doctorId === doc.id).length;
        return {
          id: doc.id,
          name: doc.name,
          department: doc.department,
          totalApts: docApts.length,
          completed,
          ipCount,
        };
      })
      .sort((a, b) => b.totalApts - a.totalApts)
      .slice(0, 6);
  }, [doctors, deptFilter, filteredData]);

  // Growth Trends
  const growthSeries = useMemo(() => {
    return [
      ...HISTORICAL_MONTHLY_TRENDS,
      {
        month: dayjs().format('MMM'),
        newPatients: 50 + filteredData.fPat.length,
        returningPatients: 145 + filteredData.fApts.length,
        revenue: metrics.totalCollected,
        admissions: 36 + filteredData.fAdm.length,
      },
    ];
  }, [filteredData, metrics.totalCollected]);

  const exportDepartmentReport = () => {
    exportToCSV(
      `mednexus-analytics-${dayjs().format('YYYY-MM-DD')}`,
      [
        { label: 'Department', accessor: 'fullName' },
        { label: 'Appointments', accessor: 'appointments' },
        { label: 'IP Admissions', accessor: 'admissions' },
        { label: 'Total Revenue (INR)', accessor: 'revenue' },
      ],
      deptBreakdown
    );
  };

  const exportFinancialCSV = () => {
    exportToCSV(
      `mednexus-financial-report-${dayjs().format('YYYY-MM-DD')}`,
      [
        { label: 'Invoice ID', accessor: 'id' },
        { label: 'Patient ID', accessor: 'patientId' },
        { label: 'Department', accessor: 'department' },
        { label: 'Invoice Date', accessor: 'invoiceDate' },
        { label: 'Total Amount', accessor: 'totalAmount' },
        { label: 'Paid Amount', accessor: 'paidAmount' },
        { label: 'Status', accessor: 'paymentStatus' },
        { label: 'Method', accessor: 'paymentMethod' },
      ],
      filteredData.fInv
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Executive insights across patient growth, clinical throughput, bed utilization, and revenue."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportFinancialCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-ink-primary bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export Financial CSV
            </button>
            <button
              type="button"
              onClick={exportDepartmentReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Export Dept CSV
            </button>
          </div>
        }
      />

      {/* Interactive Filter Strip */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">Date Window:</span>
          {[
            { id: '7d', label: 'Last 7 Days' },
            { id: '30d', label: 'Last 30 Days' },
            { id: '6m', label: 'Last 6 Months' },
            { id: 'all', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDateRange(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                dateRange === opt.id
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Department:</span>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white"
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

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Registered Patients"
          value={metrics.totalPatients}
          change="+14.2%"
          comparison="in selected window"
          trend="up"
          icon={Users}
          accentColor="teal"
        />
        <KpiCard
          title="Revenue Collected"
          value={formatINR(metrics.totalCollected)}
          change={`${formatINR(metrics.outstanding)} due`}
          comparison={`of ${formatINR(metrics.totalBilled)} billed`}
          trend="up"
          icon={IndianRupee}
          accentColor="emerald"
        />
        <KpiCard
          title="Appointment Volume"
          value={metrics.totalApts}
          change={`${metrics.cancellationRate}% cancel`}
          comparison="cancellation rate"
          trend={Number(metrics.cancellationRate) < 12 ? 'up' : 'down'}
          icon={CalendarClock}
          accentColor="blue"
        />
        <KpiCard
          title="Bed Occupancy Rate"
          value={`${metrics.occupancyRate}%`}
          change={`${metrics.admissionsCount} IP stays`}
          comparison="current ward utilization"
          trend="up"
          icon={Bed}
          accentColor="amber"
        />
      </div>

      {/* Section 1 & 2: Patient Growth + Financial Collections */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                Patient & Admission Growth
              </h2>
              <p className="text-xs text-slate-500">New registrations and inpatient admissions over 6 months</p>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthSeries} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="newPatients" name="New Patients" stroke="#0D9488" fill="#CCFBF1" strokeWidth={2} />
                <Area type="monotone" dataKey="admissions" name="IP Admissions" stroke="#17283B" fill="#E2E8F0" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-ink-primary">Department-Wise Revenue (₹)</h2>
            <p className="text-xs text-slate-500">Billed revenue comparison across specialties</p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptBreakdown} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => formatINR(val)} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="revenue" name="Revenue" fill="#0D9488" radius={[5, 5, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section 3: Age Distribution, Gender Distribution, Doctor Leaderboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <h2 className="text-sm font-semibold text-ink-primary">Patient Age Distribution</h2>
          <p className="text-xs text-slate-500 mb-3">Demographic cohort breakdown</p>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageDistribution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="group" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="patients" name="Patients" fill="#17283B" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <h2 className="text-sm font-semibold text-ink-primary">Gender Distribution</h2>
          <p className="text-xs text-slate-500 mb-2">Active patient registry split</p>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={genderDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3}>
                  {genderDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs">
            {genderDistribution.map((g) => (
              <span key={g.name} className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                {g.name}: <strong>{g.value}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200/90 p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                Doctor Performance
              </h2>
              <p className="text-xs text-slate-500">Consultations & inpatient load by specialist</p>
            </div>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 pr-3">Doctor</th>
                  <th className="py-2 pr-3">Dept</th>
                  <th className="py-2 pr-3 text-right">Apts</th>
                  <th className="py-2 pr-3 text-right">Done</th>
                  <th className="py-2 text-right">IP Cases</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctorPerformance.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-2.5 pr-3 font-semibold text-ink-primary">{doc.name}</td>
                    <td className="py-2.5 pr-3 text-slate-500">{doc.department}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold">{doc.totalApts}</td>
                    <td className="py-2.5 pr-3 text-right text-emerald-700 font-semibold">{doc.completed}</td>
                    <td className="py-2.5 text-right text-blue-700 font-semibold">{doc.ipCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

