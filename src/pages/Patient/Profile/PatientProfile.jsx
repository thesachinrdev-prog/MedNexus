import React, { useEffect, useState } from 'react';
import {
  UserRound,
  ShieldCheck,
  CheckCircle2,
  Save,
  CalendarDays,
  FlaskConical,
  CreditCard,
  Droplets,
  Phone,
  AlertTriangle,
  Printer,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Avatar from '../../../components/common/Avatar';
import Badge from '../../../components/common/Badge';
import {
  CARD,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  PatientReveal,
  EmptyMessage,
} from '../patientUi';

export function PatientProfile() {
  const { activePatientId } = useUser();
  const { settings, patients, updatePatient } = useHospital();

  const patient = patients.find((p) => p.id === activePatientId);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    emergencyContact: '',
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!patient) return;
    setForm({
      fullName: patient.fullName || '',
      phone: patient.phone || '',
      email: patient.email || '',
      address: patient.address || '',
      emergencyContact: patient.emergencyContact || '',
    });
  }, [patient]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!patient) return;
    updatePatient(patient.id, form);
    setSaved(true);
  };

  if (!patient) {
    return (
      <div className="space-y-5">
        <PageHeader title="My Profile" subtitle="Manage your personal information." />
        <div className={CARD}>
          <EmptyMessage
            icon={UserRound}
            title="Profile unavailable"
            description="Please log in again to access your patient profile."
          />
        </div>
      </div>
    );
  }

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="My Profile & Digital Health Card"
        subtitle="Manage your personal contact information, blood group record, allergies, and emergency contacts."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Digital Health Card */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-[16px] bg-[#0F2433] border border-[#1E3B4E] text-white p-6 shadow-[0_14px_34px_-14px_rgba(15,36,51,0.5)]">
            <div className="flex items-start justify-between gap-3 pb-5 border-b border-[#1E3A4D]">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#5EEAD4]">
                  MedNexus Digital Health ID
                </p>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  {settings?.hospitalName || 'MedNexus Medical Centre'}
                </p>
              </div>
              <Badge status={patient.status || 'Active'} />
            </div>

            <div className="py-5 flex items-center gap-4">
              <Avatar name={patient.fullName} size="xl" />
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-white truncate">
                  {patient.fullName}
                </h2>
                <p className="font-mono text-xs text-[#5EEAD4] mt-0.5">
                  {patient.id}
                </p>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  {patient.gender} {patient.dob ? `· DOB ${patient.dob}` : ''}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#1E3A4D] grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#8DA4B7] flex items-center gap-1">
                  <Droplets className="w-3 h-3 text-[#5EEAD4]" />
                  Blood Group
                </p>
                <p className="font-semibold text-white mt-1 text-sm">
                  {patient.bloodGroup || 'Unrecorded'}
                </p>
              </div>

              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-[#8DA4B7] flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#5EEAD4]" />
                  Emergency
                </p>
                <p className="font-medium text-white mt-1 truncate">
                  {form.emergencyContact || 'Not logged'}
                </p>
              </div>

              <div className="col-span-2">
                <p className="text-[10.5px] uppercase tracking-wider text-[#8DA4B7] flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-[#E5A23C]" />
                  Allergy Alerts
                </p>
                <p className="font-medium text-white mt-1">
                  {patient.allergies || 'None recorded'}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#1E3A4D] flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5EEAD4]" />
                Verified Patient Profile
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#5EEAD4] hover:underline no-print"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Card
              </button>
            </div>
          </div>
        </aside>

        {/* Personal Information Edit Form */}
        <form onSubmit={handleSave} className={`lg:col-span-7 ${CARD} overflow-hidden`}>
          <div className="p-5 sm:px-6 border-b border-[#F1F6F9]">
            <h2 className="text-sm font-semibold text-[#172B3A]">
              Personal &amp; Emergency Details
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Changes sync immediately across your MedNexus patient records.
            </p>
          </div>

          <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={LABEL}>Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Phone Number</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL}>Emergency Contact</label>
              <input
                type="text"
                value={form.emergencyContact}
                onChange={(e) => updateField('emergencyContact', e.target.value)}
                className={INPUT}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={LABEL}>Residential Address</label>
              <textarea
                rows={3}
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                className={`${INPUT} resize-none`}
              />
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-[10px] bg-[#FAFBFC] border border-[#E5EDF1] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-[#172B3A]">
                  Protected Clinical Identity ({patient.id} · Blood Group {patient.bloodGroup || 'N/A'})
                </p>
                <p className="text-[#64748B] mt-0.5">
                  Known Allergies: <strong className="text-[#172B3A]">{patient.allergies || 'None recorded'}</strong> — Verified clinical attributes can only be modified by an attending clinician.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E5EDF1] text-[11px] font-medium text-[#147F80] shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
                Clinician Managed
              </span>
            </div>
          </div>

          <div className="p-5 sm:px-6 bg-[#FAFBFC] border-t border-[#F1F6F9] flex flex-wrap justify-between items-center gap-3">
            <div>
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A37A]">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile updated successfully.
                </span>
              )}
            </div>

            <button type="submit" className={PRIMARY_BUTTON}>
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </PatientReveal>
  );
}

export function PatientSettings() {
  const { addToast } = useHospital();
  const { currentUser, logout } = useUser();

  const [prefs, setPrefs] = useState({
    smsReminders: true,
    labReportAlerts: true,
    billingAlerts: true,
    shareWithCareTeam: true,
  });

  const [pwForm, setPwForm] = useState({ current: '', next: '' });

  const toggle = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    addToast('Personal privacy & notification preference updated.', 'success');
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (!pwForm.current || pwForm.next.length < 6) {
      addToast('Enter your current password and a new password (min 6 chars).', 'warning');
      return;
    }
    setPwForm({ current: '', next: '' });
    addToast('Demo session security notice acknowledged. Credentials unchanged in demo mode.', 'info');
  };

  const settingsList = [
    {
      key: 'smsReminders',
      label: 'Appointment Reminders',
      description: 'Receive reminders before scheduled consultations.',
      icon: CalendarDays,
    },
    {
      key: 'labReportAlerts',
      label: 'Laboratory Report Notifications',
      description: 'Get notified when diagnostic test reports become available.',
      icon: FlaskConical,
    },
    {
      key: 'billingAlerts',
      label: 'Billing & Receipt Updates',
      description: 'Receive updates about invoices and payment records.',
      icon: CreditCard,
    },
    {
      key: 'shareWithCareTeam',
      label: 'Care Team Clinical Visibility Consent',
      description: 'Permit assigned MedNexus specialists to review uploaded vitals & reports.',
      icon: ShieldCheck,
    },
  ];

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="Account Settings"
        subtitle="Manage your notification preferences and account privacy."
      />

      <div className="max-w-4xl space-y-6">
      <div className={`${CARD} overflow-hidden`}>
        <div className="p-5 border-b border-[#F1F6F9]">
          <h2 className="text-sm font-semibold text-[#172B3A]">Notification Preferences</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Choose which updates you want to receive.
          </p>
        </div>

        <div className="divide-y divide-[#F1F6F9]">
          {settingsList.map((item) => {
            const Icon = item.icon;
            const enabled = prefs[item.key];

            return (
              <div
                key={item.key}
                className="p-5 flex items-center justify-between gap-4 hover:bg-[#F7F9FB] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#147F80]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#172B3A]">{item.label}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{item.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.label}
                  onClick={() => toggle(item.key)}
                  className={`w-11 h-6 rounded-full p-0.5 shrink-0 transition-colors ${
                    enabled ? 'bg-[#147F80]' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handlePasswordUpdate} className={`${CARD} overflow-hidden`}>
        <div className="p-5 border-b border-[#F1F6F9]">
          <h2 className="text-sm font-semibold text-[#172B3A]">Account Security &amp; Session</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Signed in as <span className="font-medium text-[#172B3A]">{currentUser?.email || 'patient@mednexus.in'}</span>
          </p>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={LABEL}>Current Password</label>
            <input
              type="password"
              value={pwForm.current}
              onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
              placeholder="Enter current password"
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL}>New Password</label>
            <input
              type="password"
              value={pwForm.next}
              onChange={(e) => setPwForm((p) => ({ ...p, next: e.target.value }))}
              placeholder="Minimum 6 characters"
              className={INPUT}
            />
          </div>
        </div>
        <div className="px-5 py-3.5 bg-[#FAFBFC] border-t border-[#F1F6F9] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={logout}
            className="text-xs font-semibold text-[#D95353] hover:underline"
          >
            End Active Session
          </button>
          <button type="submit" className={PRIMARY_BUTTON}>
            Update Security Check
          </button>
        </div>
      </form>

      <div className={`${CARD} p-5`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#147F80]" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[#172B3A]">
              Privacy &amp; Session Notice
            </h3>
            <p className="text-xs text-[#64748B] mt-1 leading-5">
              Your preferences are maintained strictly in memory for the current demonstration session.
            </p>
          </div>
        </div>
      </div>
      </div>
    </PatientReveal>
  );
}
