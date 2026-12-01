import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bed,
  CalendarClock,
  IndianRupee,
  Users,
  Activity,
  Building2,
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  LayoutDashboard,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useHospital } from '../../context/HospitalContext';
import { HISTORICAL_MONTHLY_TRENDS } from '../../data/mockData';
import { formatINR } from '../../utils/formatters';
import mednexusLogo from '../../assets/mednexus-logo.png';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';

const HIGHLIGHT_TABS = [
  { id: 'overview', label: 'Hospital Overview', icon: LayoutDashboard },
  { id: 'patients', label: 'Patient Analytics', icon: Users },
  { id: 'revenue', label: 'Revenue Monitoring', icon: IndianRupee },
  { id: 'beds', label: 'Bed Occupancy', icon: Bed },
  { id: 'appointments', label: 'Appointments', icon: CalendarClock },
  { id: 'departments', label: 'Departments', icon: Activity },
];

export default function HighlightsAndFooterSection() {
  const {
    settings,
    patients,
    doctors,
    beds,
    appointments,
    invoices,
    admissions,
    getPatientById,
    addToast,
  } = useHospital();

  const [activeHighlight, setActiveHighlight] = useState('overview');
  const [contactForm, setContactForm] = useState({ name: '', org: '', email: '', message: '' });
  const [legalModal, setLegalModal] = useState(null);

  const metrics = useMemo(() => {
    const occupied = beds.filter((b) => b.status === 'Occupied').length;
    const available = beds.filter((b) => b.status === 'Available').length;
    const occPct = beds.length ? Math.round((occupied / beds.length) * 100) : 0;
    const totalRev = invoices.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
    const billedRev = invoices.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);

    const wards = ['ICU', 'Private Ward', 'Semi-Private Ward', 'General Ward', 'Emergency Ward'].map(
      (ward) => {
        const list = beds.filter((b) => b.ward === ward);
        const occ = list.filter((b) => b.status === 'Occupied').length;
        return {
          ward,
          occupied: occ,
          total: list.length,
          pct: list.length ? Math.round((occ / list.length) * 100) : 0,
        };
      }
    );

    const deptPerf = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine'].map(
      (dept) => ({
        dept: dept === 'General Medicine' ? 'Gen. Med' : dept,
        appointments: appointments.filter((a) => a.department === dept).length,
        admissions: admissions.filter((a) => a.department === dept).length,
      })
    );

    return { occupied, available, occPct, totalRev, billedRev, wards, deptPerf };
  }, [beds, invoices, appointments, admissions]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email) return;
    addToast(
      `Thank you, ${contactForm.name}. Our healthcare solutions team will contact you shortly.`,
      'success',
      'Inquiry Received'
    );
    setContactForm({ name: '', org: '', email: '', message: '' });
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* 8. PLATFORM HIGHLIGHTS */}
      <section id="features" className="py-20 sm:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700">
                Platform Highlights
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
                Real-Time Operational Intelligence Built In.
              </h2>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold hover:bg-teal-100 transition-colors self-start lg:self-auto"
            >
              Launch Live Console <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Interactive Highlight Switcher */}
          <div className="flex flex-wrap gap-2 mb-6">
            {HIGHLIGHT_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeHighlight === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveHighlight(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-teal-400' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Rich Showcase Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Interactive Main Feature Preview (Left 7 cols) */}
            <div className="lg:col-span-7 bg-[#F8FAFC] rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-card">
              {(activeHighlight === 'overview' || activeHighlight === 'patients') && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-navy-900">
                        {activeHighlight === 'overview'
                          ? 'Hospital Overview & Patient Cohort'
                          : 'Patient Analytics Trend'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        New registrations vs. returning outpatient volume
                      </p>
                    </div>
                    <Link to="/analytics" className="text-xs font-semibold text-teal-700 hover:underline">
                      Open Analytics →
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                      <p className="text-[11px] text-slate-500">Registered Patients</p>
                      <p className="text-lg font-bold text-navy-900">{patients.length}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                      <p className="text-[11px] text-slate-500">Active Specialists</p>
                      <p className="text-lg font-bold text-navy-900">{doctors.length}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                      <p className="text-[11px] text-slate-500">Available Beds</p>
                      <p className="text-lg font-bold text-teal-700">{metrics.available}</p>
                    </div>
                  </div>
                  <div className="h-[220px] bg-white rounded-xl border border-slate-200/80 p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={HISTORICAL_MONTHLY_TRENDS}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                        <Area type="monotone" dataKey="returningPatients" name="Returning" stroke="#101C2C" fill="#E2E8F0" strokeWidth={2} />
                        <Area type="monotone" dataKey="newPatients" name="New Patients" stroke="#0D9488" fill="#CCFBF1" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {activeHighlight === 'revenue' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-navy-900">Revenue Monitoring</h3>
                      <p className="text-xs text-slate-500">Monthly collections in INR (₹)</p>
                    </div>
                    <Link to="/billing" className="text-xs font-semibold text-teal-700 hover:underline">
                      Open Billing →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                      <p className="text-[11px] text-slate-500">Collected Receipts</p>
                      <p className="text-lg font-bold text-emerald-700">{formatINR(metrics.totalRev)}</p>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                      <p className="text-[11px] text-slate-500">Gross Billed</p>
                      <p className="text-lg font-bold text-navy-900">{formatINR(metrics.billedRev)}</p>
                    </div>
                  </div>
                  <div className="h-[220px] bg-white rounded-xl border border-slate-200/80 p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={HISTORICAL_MONTHLY_TRENDS}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                        <Tooltip formatter={(val) => formatINR(val)} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                        <Bar dataKey="revenue" name="Revenue" fill="#0D9488" radius={[6, 6, 0, 0]} maxBarSize={36} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {activeHighlight === 'beds' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-navy-900">Bed Occupancy Tracking</h3>
                      <p className="text-xs text-slate-500">Live allocation across 5 inpatient wards</p>
                    </div>
                    <Link to="/bed-management" className="text-xs font-semibold text-teal-700 hover:underline">
                      Ward Board →
                    </Link>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3.5">
                    {metrics.wards.map((w) => (
                      <div key={w.ward} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-navy-900">{w.ward}</span>
                          <span className="text-slate-500">
                            {w.occupied}/{w.total} occupied ({w.pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{ width: `${w.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeHighlight === 'appointments' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-navy-900">Appointment Monitoring</h3>
                      <p className="text-xs text-slate-500">Live outpatient slot queue & completion</p>
                    </div>
                    <Link to="/appointments" className="text-xs font-semibold text-teal-700 hover:underline">
                      Schedule →
                    </Link>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-100">
                    {appointments.slice(0, 5).map((apt) => (
                      <div key={apt.id} className="p-3 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-navy-900">
                            {getPatientById(apt.patientId)?.fullName || apt.patientId}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {apt.department} · {apt.timeSlot}
                          </p>
                        </div>
                        <Badge status={apt.status} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeHighlight === 'departments' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-navy-900">Department Performance</h3>
                      <p className="text-xs text-slate-500">Appointments & inpatient volume by specialty</p>
                    </div>
                    <Link to="/analytics" className="text-xs font-semibold text-teal-700 hover:underline">
                      Reports →
                    </Link>
                  </div>
                  <div className="h-[250px] bg-white rounded-xl border border-slate-200/80 p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={metrics.deptPerf}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="dept" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                        <Bar dataKey="appointments" name="Appointments" fill="#101C2C" radius={[4, 4, 0, 0]} maxBarSize={24} />
                        <Bar dataKey="admissions" name="Admissions" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={24} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* Secondary Stacked Highlights (Right 5 cols) */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-card flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                    Bed Occupancy Tracking
                  </span>
                  <h4 className="text-base font-bold text-navy-900">
                    {metrics.occPct}% Live Ward Utilization
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {metrics.occupied} occupied · {metrics.available} available across ICU, General,
                    Private, Semi-Private, and Emergency bays.
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                  <Bed className="w-5 h-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-card flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    Appointment Monitoring
                  </span>
                  <h4 className="text-base font-bold text-navy-900">
                    {appointments.length} Tracked Consultations
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Calendar and list scheduling with live status updates and duplicate slot
                    conflict prevention.
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <CalendarClock className="w-5 h-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-navy-900 text-white border border-navy-800 shadow-card flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                    Revenue Monitoring
                  </span>
                  <h4 className="text-base font-bold">
                    {formatINR(metrics.totalRev)} Collected
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Real-time visibility into settled receipts, partial payments, and department
                    billing performance.
                  </p>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-white pt-1"
                  >
                    Inspect in Admin Dashboard <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/10 text-teal-300 flex items-center justify-center shrink-0">
                  <IndianRupee className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-20 bg-[#F5F7FA] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700">
                Contact & Implementation
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-navy-900">
                Connect with MedNexus Healthcare Solutions
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Have questions about hospital deployment, department configuration, or exploring the
                interactive administration console? Reach out or launch the dashboard directly.
              </p>

              <div className="space-y-3 pt-2 text-xs text-slate-600">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80">
                  <Building2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-navy-900">{settings.hospitalName}</p>
                    <p className="text-slate-500 mt-0.5">{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80">
                  <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>{settings.phone}</span>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80">
                  <Mail className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>{settings.email}</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-card space-y-4"
            >
              <h3 className="text-base font-bold text-navy-900">Request a Platform Walkthrough</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Dr. Anirudh Rao"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hospital / Clinic</label>
                  <input
                    type="text"
                    placeholder="Hospital Name"
                    value={contactForm.org}
                    onChange={(e) => setContactForm({ ...contactForm, org: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  placeholder="director@hospital.in"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                <textarea
                  rows={3}
                  placeholder="Tell us about your hospital bed capacity and clinical modules needed..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                  Instant interactive demo available via Access Dashboard
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 9. CALL TO ACTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-navy-900 text-white p-8 sm:p-14 border border-navy-800 shadow-xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-[11px] font-semibold text-teal-300">
                Ready to Experience MedNexus
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Bring Every Hospital Operation Together.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Experience a more organized, connected and efficient approach to hospital management
                with MedNexus.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#modules"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('modules');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors"
                >
                  Explore MedNexus
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-navy-900 hover:bg-slate-100 text-sm font-semibold transition-colors"
                >
                  Access Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="bg-navy-950 text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            {/* Brand */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={mednexusLogo}
                  alt="MedNexus Logo"
                  className="w-9 h-9 rounded-xl object-cover ring-1 ring-white/15"
                />
                <span className="text-lg font-bold text-white tracking-tight">MedNexus</span>
              </div>
              <p className="text-sm text-teal-300 font-medium">
                Intelligent Hospital Operations. One Connected Platform.
              </p>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Enterprise hospital operations platform unifying patient records, clinical
                scheduling, inpatient bed capacity, diagnostics, pharmacy, and billing.
              </p>
            </div>

            {/* Navigation */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Navigation</h4>
              <ul className="space-y-2 text-xs">
                {[
                  { label: 'Home', id: 'home' },
                  { label: 'About', id: 'about' },
                  { label: 'Solutions', id: 'solutions' },
                  { label: 'Modules', id: 'modules' },
                  { label: 'Features', id: 'features' },
                  { label: 'Contact', id: 'contact' },
                ].map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo(item.id);
                      }}
                      className="text-slate-400 hover:text-teal-300 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Platform Modules */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h4>
              <ul className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: 'Patient Management', path: '/patients' },
                  { label: 'Appointment Management', path: '/appointments' },
                  { label: 'Bed Management', path: '/bed-management' },
                  { label: 'Pharmacy', path: '/pharmacy' },
                  { label: 'Laboratory', path: '/laboratory' },
                  { label: 'Billing', path: '/billing' },
                ].map((mod) => (
                  <li key={mod.path}>
                    <Link
                      to={mod.path}
                      className="text-slate-400 hover:text-teal-300 transition-colors"
                    >
                      {mod.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} MedNexus Healthcare Technologies. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-white transition-colors"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Policy Modal */}
      <Modal
        isOpen={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Privacy Policy — MedNexus Demo' : 'Terms of Service — MedNexus Demo'}
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setLegalModal(null)}
            className="px-4 py-2 text-xs font-semibold bg-navy-900 text-white rounded-lg"
          >
            Close
          </button>
        }
      >
        <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
          {legalModal === 'privacy' ? (
            <>
              <p>
                MedNexus is a frontend healthcare SaaS demonstration platform. All patient, doctor,
                clinical, laboratory, and billing records displayed in this application are fictional
                mock datasets created solely for demonstration.
              </p>
              <p>
                No data is transmitted to external servers, databases, or third-party APIs, and no
                persistent browser storage is used. Changes made during your session reside solely
                in local memory.
              </p>
            </>
          ) : (
            <>
              <p>
                This MedNexus web application demonstrates enterprise hospital operations workflows
                including outpatient/inpatient coordination, ward bed allocation, pharmacy inventory,
                laboratory reporting, and billing.
              </p>
              <p>
                It is intended exclusively for UI/UX evaluation and software architecture
                demonstration, and must not be used to store or process real protected health
                information.
              </p>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
