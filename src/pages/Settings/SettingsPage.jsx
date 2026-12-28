import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Layers3,
  Clock3,
  Bell,
  Palette,
  Save,
  Plus,
  Check,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Stethoscope,
  BedDouble,
  CalendarDays,
  Receipt,
  Activity,
  SlidersHorizontal,
  Info,
  Hash,
  LayoutGrid,
  Users,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import {
  AdminPage,
  AdminSurface,
  AdminSegmentedTabs,
} from '../../modules/admin/components/AdminUI';
import { EASE_OUT } from '../../utils/motion';

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  icon: Icon,
  required = false,
  rows,
  hint,
}) {
  const inputClass =
    'w-full rounded-lg border border-[#E5EDF1] bg-white px-3 py-2 text-[13px] font-medium text-[#172B3A] placeholder:text-[#94A3B8] outline-none transition-colors hover:border-[#CBDCE4] focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/10';

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[#172B3A]">
        {label}
        {required && <span className="text-[#147F80] ml-1">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={15}
            className="absolute left-3 top-2.5 text-[#64748B] pointer-events-none"
          />
        )}

        {rows ? (
          <textarea
            rows={rows}
            value={value ?? ''}
            placeholder={placeholder}
            onChange={onChange}
            required={required}
            className={`${inputClass} resize-none ${Icon ? 'pl-9' : ''}`}
          />
        ) : (
          <input
            type={type}
            value={value ?? ''}
            placeholder={placeholder}
            onChange={onChange}
            required={required}
            className={`${inputClass} ${Icon ? 'pl-9' : ''}`}
          />
        )}
      </div>

      {hint && <p className="text-[11px] text-[#64748B]">{hint}</p>}
    </div>
  );
}

function Toggle({ enabled, onClick }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onClick}
      className={`relative h-[24px] w-[44px] shrink-0 rounded-full p-[3px] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#147F80]/20 ${
        enabled ? 'bg-[#147F80]' : 'bg-[#CBD5E1]'
      }`}
    >
      <motion.span
        animate={{ x: enabled ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="block h-[18px] w-[18px] rounded-full bg-white shadow-sm"
      />
    </button>
  );
}

const PERMISSION_KEYS = [
  { key: 'viewPatients', label: 'Patients' },
  { key: 'clinicalRecords', label: 'Clinical EHR' },
  { key: 'manageAppointments', label: 'Appointments' },
  { key: 'bedAllocation', label: 'Beds & IP' },
  { key: 'pharmacyOps', label: 'Pharmacy' },
  { key: 'labOps', label: 'Laboratory' },
  { key: 'billingFinance', label: 'Billing' },
  { key: 'userAccessControl', label: 'RBAC' },
  { key: 'systemSettings', label: 'Settings' },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    settings,
    departments,
    userAccounts = [],
    rolePermissions = [],
    updateSettings,
    addDepartment,
    toggleDepartment,
    toggleUserAccountStatus,
    toggleRolePermission,
  } = useHospital();

  const [activeTab, setActiveTab] = useState(() => {
    const t = new URLSearchParams(location.search).get('tab');
    const valid = ['profile', 'departments', 'users', 'consultation', 'notifications', 'appearance'];
    return t && valid.includes(t) ? t : 'profile';
  });
  const [deptModalOpen, setDeptModalOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    const validTabs = ['profile', 'departments', 'users', 'consultation', 'notifications', 'appearance'];
    if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [location.search]);

  const [profileForm, setProfileForm] = useState({
    hospitalName: settings.hospitalName,
    subtitle: settings.subtitle,
    tagline: settings.tagline || '',
    address: settings.address,
    phone: settings.phone,
    emergencyPhone: settings.emergencyPhone,
    email: settings.email,
    registrationNumber: settings.registrationNumber,
    gstin: settings.gstin,
    invoicePrefix: settings.branding?.invoicePrefix || 'INV',
    opPrefix: settings.branding?.opPrefix || 'OP-2026',
    weekdayHours: settings.workingHours?.weekdayHours || '08:00 AM – 08:00 PM',
    saturdayHours: settings.workingHours?.saturdayHours || '08:30 AM – 05:00 PM',
    labHours: settings.workingHours?.labHours || '07:00 AM – 09:00 PM',
    pharmacyHours: settings.workingHours?.pharmacyHours || '24x7 Central Pharmacy',
  });

  const [consultForm, setConsultForm] = useState({
    ...settings.consultationSettings,
  });

  const [newDept, setNewDept] = useState({
    name: '',
    head: '',
    floor: '',
    bedsAllocated: 6,
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const {
      invoicePrefix,
      opPrefix,
      weekdayHours,
      saturdayHours,
      labHours,
      pharmacyHours,
      ...coreFields
    } = profileForm;
    updateSettings({
      ...coreFields,
      branding: {
        ...(settings.branding || {}),
        invoicePrefix,
        opPrefix,
      },
      workingHours: {
        ...(settings.workingHours || {}),
        weekdayHours,
        saturdayHours,
        labHours,
        pharmacyHours,
      },
    });
  };

  const handleSaveConsult = (e) => {
    e.preventDefault();
    updateSettings('consultationSettings', {
      ...consultForm,
      defaultDurationMinutes: Number(consultForm.defaultDurationMinutes) || 20,
      defaultTaxPercent: Number(consultForm.defaultTaxPercent) || 5,
      opRegistrationFee: Number(consultForm.opRegistrationFee) || 250,
    });
  };

  const handleAddDept = (e) => {
    e.preventDefault();
    if (!newDept.name.trim()) return;
    addDepartment({
      ...newDept,
      name: newDept.name.trim(),
      bedsAllocated: Number(newDept.bedsAllocated) || 0,
    });
    setNewDept({ name: '', head: '', floor: '', bedsAllocated: 6 });
    setDeptModalOpen(false);
  };

  const updateProfile = (key, value) => {
    setProfileForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateConsult = (key, value) => {
    setConsultForm((prev) => ({ ...prev, [key]: value }));
  };

  const notificationItems = [
    {
      key: 'appointmentReminders',
      label: 'Appointment Reminders',
      description: 'Keep the reception team informed about upcoming outpatient visits.',
      icon: CalendarDays,
      category: 'PATIENT EXPERIENCE',
    },
    {
      key: 'lowStockAlerts',
      label: 'Pharmacy Stock Alerts',
      description: 'Identify medicines approaching their minimum inventory threshold.',
      icon: Layers3,
      category: 'INVENTORY',
    },
    {
      key: 'criticalLabAlerts',
      label: 'Critical Laboratory Results',
      description: 'Bring abnormal and critical diagnostic findings to immediate attention.',
      icon: Activity,
      category: 'CLINICAL',
    },
    {
      key: 'bedCapacityAlerts',
      label: 'Ward Capacity Alerts',
      description: 'Monitor ICU and emergency bed availability before capacity becomes critical.',
      icon: BedDouble,
      category: 'FACILITY',
    },
    {
      key: 'billingOverdueAlerts',
      label: 'Pending Invoice Reminders',
      description: 'Track outstanding balances and partially settled patient invoices.',
      icon: Receipt,
      category: 'FINANCE',
    },
  ];

  return (
    <AdminPage>
      <PageHeader
        eyebrow="System Administration / Configuration"
        title="Platform Settings"
        subtitle="Manage hospital identity, clinical departments, user access, operational configuration, and system preferences."
      />

      {/* Horizontal Settings Tabs (Zero Nested Vertical Sidebar) */}
      <AdminSegmentedTabs
        layoutId="admin-settings-tabs"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { id: 'profile', label: 'Hospital Information', icon: Building2 },
          { id: 'departments', label: 'Departments', icon: Layers3, count: departments.length },
          { id: 'users', label: 'Users & Roles', icon: ShieldCheck, count: userAccounts.length },
          { id: 'consultation', label: 'App Configuration', icon: Clock3 },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'appearance', label: 'System Preferences', icon: Palette },
        ]}
      />

      <AnimatePresence mode="wait">
        {/* 1. HOSPITAL INFORMATION */}
        {activeTab === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <AdminSurface
              icon={Building2}
              title="Hospital Identity & Facility Details"
              subtitle="Official hospital metadata, registration credentials, working hours, and document prefixes"
            >
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="Hospital Name"
                    required
                    value={profileForm.hospitalName}
                    onChange={(e) => updateProfile('hospitalName', e.target.value)}
                    placeholder="Enter hospital name"
                    icon={Building2}
                  />
                  <FormField
                    label="Hospital Subtitle"
                    value={profileForm.subtitle}
                    onChange={(e) => updateProfile('subtitle', e.target.value)}
                    placeholder="Tertiary Care & Multispeciality Hospital"
                  />
                  <FormField
                    label="Registration Number"
                    value={profileForm.registrationNumber}
                    onChange={(e) => updateProfile('registrationNumber', e.target.value)}
                    placeholder="Hospital registration ID"
                    icon={Hash}
                  />
                  <FormField
                    label="GSTIN"
                    value={profileForm.gstin}
                    onChange={(e) => updateProfile('gstin', e.target.value)}
                    placeholder="Enter GSTIN"
                    icon={Receipt}
                  />
                  <FormField
                    label="Primary Contact"
                    value={profileForm.phone}
                    onChange={(e) => updateProfile('phone', e.target.value)}
                    placeholder="+91 452 412 8800"
                    icon={Phone}
                  />
                  <FormField
                    label="Emergency Helpline"
                    value={profileForm.emergencyPhone}
                    onChange={(e) => updateProfile('emergencyPhone', e.target.value)}
                    placeholder="+91 452 412 8911"
                    icon={Activity}
                  />
                  <FormField
                    label="Official Email Address"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => updateProfile('email', e.target.value)}
                    placeholder="care@mednexushospital.in"
                    icon={Mail}
                  />
                  <FormField
                    label="Brand Tagline"
                    value={profileForm.tagline}
                    onChange={(e) => updateProfile('tagline', e.target.value)}
                    placeholder="Hospital platform tagline"
                  />
                  <div className="sm:col-span-2">
                    <FormField
                      label="Hospital Address"
                      rows={2}
                      value={profileForm.address}
                      onChange={(e) => updateProfile('address', e.target.value)}
                      placeholder="Complete hospital address..."
                      icon={MapPin}
                    />
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E5EDF1] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    label="Weekday OPD Hours"
                    value={profileForm.weekdayHours}
                    onChange={(e) => updateProfile('weekdayHours', e.target.value)}
                    icon={Clock3}
                  />
                  <FormField
                    label="Saturday Hours"
                    value={profileForm.saturdayHours}
                    onChange={(e) => updateProfile('saturdayHours', e.target.value)}
                  />
                  <FormField
                    label="Invoice Prefix"
                    value={profileForm.invoicePrefix}
                    onChange={(e) => updateProfile('invoicePrefix', e.target.value)}
                    icon={Hash}
                  />
                  <FormField
                    label="OP Slip Prefix"
                    value={profileForm.opPrefix}
                    onChange={(e) => updateProfile('opPrefix', e.target.value)}
                    icon={Hash}
                  />
                </div>

                <div className="flex justify-end pt-4 border-t border-[#E5EDF1]">
                  <Button type="submit" icon={Save}>
                    Save Hospital Profile
                  </Button>
                </div>
              </form>
            </AdminSurface>
          </motion.div>
        )}

        {/* 2. DEPARTMENTS */}
        {activeTab === 'departments' && (
          <motion.div
            key="departments"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <AdminSurface
              icon={Layers3}
              title="Clinical Departments"
              subtitle="Organize medical specialties, department leadership, and bed allocations"
              action={
                <Button size="sm" icon={Plus} onClick={() => setDeptModalOpen(true)}>
                  Add Department
                </Button>
              }
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[#E5EDF1] bg-[#F7F9FA] p-4">
                    <p className="text-[11px] font-medium text-[#64748B]">Total Departments</p>
                    <p className="text-xl font-semibold text-[#172B3A] tabular-nums mt-1">{departments.length}</p>
                  </div>
                  <div className="rounded-xl border border-[#E5EDF1] bg-[#F7F9FA] p-4">
                    <p className="text-[11px] font-medium text-[#64748B]">Active Departments</p>
                    <p className="text-xl font-semibold text-[#16A37A] tabular-nums mt-1">
                      {departments.filter((d) => d.active).length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5EDF1] bg-[#F7F9FA] p-4">
                    <p className="text-[11px] font-medium text-[#64748B]">Allocated Beds</p>
                    <p className="text-xl font-semibold text-[#147F80] tabular-nums mt-1">
                      {departments.reduce((sum, d) => sum + (Number(d.bedsAllocated) || 0), 0)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {departments.map((dept) => (
                    <div
                      key={dept.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5EDF1] p-4 hover:border-[#BFD3DC] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] flex items-center justify-center shrink-0">
                          <Stethoscope size={18} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-semibold text-[#172B3A]">{dept.name}</h4>
                            <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F1F5F7] text-[#64748B]">
                              {dept.id}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {dept.head || 'Department head not assigned'} · {dept.floor || 'Main Wing'} · {dept.bedsAllocated} beds
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge status={dept.active ? 'Active' : 'Inactive'} />
                        <Toggle
                          enabled={Boolean(dept.active)}
                          onClick={() => toggleDepartment(dept.id)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </AdminSurface>
          </motion.div>
        )}

        {/* 3. USER MANAGEMENT & ROLES/PERMISSIONS */}
        {activeTab === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="space-y-5"
          >
            <AdminSurface
              icon={Users}
              title="User Accounts & Access Status"
              subtitle="Provisioned portal users across Admin, Doctor, Reception, Pharmacy, Lab, and Patient roles"
              action={
                <Button size="sm" variant="secondary" icon={ArrowRight} onClick={() => navigate('/admin/users')}>
                  Open Full RBAC Console
                </Button>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {userAccounts.slice(0, 6).map((u) => (
                  <div
                    key={u.id}
                    className="p-3.5 rounded-xl border border-[#E5EDF1] bg-[#F7F9FA] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={u.name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172B3A] truncate">{u.name}</p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {u.role} · {u.department}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleUserAccountStatus(u.id)}
                      title="Toggle user status"
                    >
                      <Badge status={u.status} />
                    </button>
                  </div>
                ))}
              </div>
            </AdminSurface>

            <AdminSurface
              icon={Lock}
              title="Roles & Permissions Matrix"
              subtitle="Toggle module-level permissions across hospital roles"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EDF1] bg-[#F7F9FA]">
                      <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Role
                      </th>
                      {PERMISSION_KEYS.map((p) => (
                        <th
                          key={p.key}
                          className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] text-center whitespace-nowrap"
                        >
                          {p.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F7]">
                    {rolePermissions.map((rp) => (
                      <tr key={rp.role} className="hover:bg-[#F7F9FA]">
                        <td className="px-4 py-2.5 text-xs font-semibold text-[#172B3A] whitespace-nowrap">
                          {rp.role}
                        </td>
                        {PERMISSION_KEYS.map((p) => {
                          const allowed = Boolean(rp[p.key]);
                          return (
                            <td key={p.key} className="px-3 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => toggleRolePermission(rp.role, p.key)}
                                className={`w-6 h-6 rounded-md inline-flex items-center justify-center border text-xs transition-colors ${
                                  allowed
                                    ? 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]'
                                    : 'bg-[#F7F9FA] text-[#94A3B8] border-[#E5EDF1]'
                                }`}
                                title={`${rp.role} — ${p.label}`}
                              >
                                {allowed ? <Check className="w-3.5 h-3.5" /> : '—'}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </AdminSurface>
          </motion.div>
        )}

        {/* 4. APPLICATION & CONSULTATION CONFIGURATION */}
        {activeTab === 'consultation' && (
          <motion.div
            key="consultation"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <AdminSurface
              icon={Clock3}
              title="Application & Consultation Configuration"
              subtitle="Define default outpatient slot timing, OP registration fees, and billing tax defaults"
            >
              <form onSubmit={handleSaveConsult} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormField
                    label="Default Slot Duration (mins)"
                    type="number"
                    value={consultForm.defaultDurationMinutes}
                    onChange={(e) => updateConsult('defaultDurationMinutes', e.target.value)}
                    placeholder="20"
                  />
                  <FormField
                    label="OP Registration Fee (₹)"
                    type="number"
                    value={consultForm.opRegistrationFee}
                    onChange={(e) => updateConsult('opRegistrationFee', e.target.value)}
                    placeholder="250"
                  />
                  <FormField
                    label="Default Invoice Tax (%)"
                    type="number"
                    value={consultForm.defaultTaxPercent}
                    onChange={(e) => updateConsult('defaultTaxPercent', e.target.value)}
                    placeholder="5"
                  />
                  <FormField
                    label="OP Start Time"
                    type="time"
                    value={consultForm.slotStartHour}
                    onChange={(e) => updateConsult('slotStartHour', e.target.value)}
                  />
                  <FormField
                    label="OP End Time"
                    type="time"
                    value={consultForm.slotEndHour}
                    onChange={(e) => updateConsult('slotEndHour', e.target.value)}
                  />
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-3.5 text-xs text-[#147F80]">
                  <Info size={15} className="shrink-0 mt-0.5" />
                  <p>
                    These defaults apply across OP Registration, Appointment Booking, and Automated Invoice Generation.
                  </p>
                </div>

                <div className="flex justify-end pt-4 border-t border-[#E5EDF1]">
                  <Button type="submit" icon={Save}>
                    Save Configuration
                  </Button>
                </div>
              </form>
            </AdminSurface>
          </motion.div>
        )}

        {/* 5. NOTIFICATION PREFERENCES */}
        {activeTab === 'notifications' && (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <AdminSurface
              icon={Bell}
              title="Notification Preferences"
              subtitle={`${notificationItems.filter((item) => settings.notifications[item.key]).length} of ${notificationItems.length} alert channels enabled`}
            >
              <div className="space-y-3">
                {notificationItems.map((item) => {
                  const Icon = item.icon;
                  const enabled = Boolean(settings.notifications[item.key]);
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 rounded-xl border border-[#E5EDF1] p-4 hover:border-[#BFD3DC] transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            enabled ? 'bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1]' : 'bg-[#F7F9FA] text-[#64748B] border border-[#E5EDF1]'
                          }`}
                        >
                          <Icon size={17} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-xs font-semibold text-[#172B3A]">{item.label}</h4>
                            <span className="text-[10px] font-semibold tracking-wider text-[#64748B] bg-[#F1F5F7] rounded px-1.5 py-0.5">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] mt-0.5">{item.description}</p>
                        </div>
                      </div>
                      <Toggle
                        enabled={enabled}
                        onClick={() =>
                          updateSettings('notifications', { [item.key]: !enabled })
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </AdminSurface>
          </motion.div>
        )}

        {/* 6. SYSTEM PREFERENCES */}
        {activeTab === 'appearance' && (
          <motion.div
            key="appearance"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <AdminSurface
              icon={Palette}
              title="System & Display Preferences"
              subtitle="Control data table density and regional date formatting across the Admin Portal"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E5EDF1] p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 flex items-center justify-center rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80]">
                      <SlidersHorizontal size={17} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#172B3A]">Compact Data Tables</p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Display higher record density with tighter vertical row spacing across tables.
                      </p>
                    </div>
                  </div>
                  <Toggle
                    enabled={Boolean(settings.appearance.compactTables)}
                    onClick={() =>
                      updateSettings('appearance', {
                        compactTables: !settings.appearance.compactTables,
                      })
                    }
                  />
                </div>

                <div className="rounded-xl border border-[#E5EDF1] p-4 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-[#172B3A]">Date Display Format</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Choose how dates appear in the top bar and operational tables.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { format: 'DD MMM YYYY', example: '21 Dec 2026' },
                      { format: 'DD/MM/YYYY', example: '21/12/2026' },
                      { format: 'YYYY-MM-DD', example: '2026-12-21' },
                    ].map((item) => {
                      const selected = settings.appearance.dateFormat === item.format;
                      return (
                        <button
                          key={item.format}
                          type="button"
                          onClick={() =>
                            updateSettings('appearance', { dateFormat: item.format })
                          }
                          className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                            selected
                              ? 'border-[#147F80] bg-[#F0FDFA] ring-1 ring-[#147F80]/20'
                              : 'border-[#E5EDF1] bg-white hover:border-[#BFD3DC]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <CalendarDays size={15} className={selected ? 'text-[#147F80]' : 'text-[#64748B]'} />
                            {selected && <Check size={14} className="text-[#147F80]" />}
                          </div>
                          <p className={`text-xs font-semibold mt-3 ${selected ? 'text-[#147F80]' : 'text-[#172B3A]'}`}>
                            {item.format}
                          </p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">{item.example}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </AdminSurface>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD DEPARTMENT MODAL */}
      <Modal
        isOpen={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        title="Add Clinical Department"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeptModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-dept-form" size="sm" icon={Plus}>
              Create Department
            </Button>
          </>
        }
      >
        <form id="add-dept-form" onSubmit={handleAddDept} className="space-y-4">
          <FormField
            label="Department Name"
            required
            value={newDept.name}
            onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
            placeholder="e.g. Oncology"
            icon={Building2}
          />
          <FormField
            label="Department Head"
            required
            value={newDept.head}
            onChange={(e) => setNewDept({ ...newDept, head: e.target.value })}
            placeholder="Dr. Name"
            icon={Stethoscope}
          />
          <FormField
            label="Wing / Floor"
            required
            value={newDept.floor}
            onChange={(e) => setNewDept({ ...newDept, floor: e.target.value })}
            placeholder="5th Floor, West Wing"
            icon={MapPin}
          />
          <FormField
            label="Allocated Beds"
            type="number"
            value={newDept.bedsAllocated}
            onChange={(e) => setNewDept({ ...newDept, bedsAllocated: e.target.value })}
            placeholder="6"
            icon={BedDouble}
          />
        </form>
      </Modal>
    </AdminPage>
  );
}
