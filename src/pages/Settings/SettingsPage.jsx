import React, { useState } from 'react';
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
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Stethoscope,
  BedDouble,
  CalendarDays,
  Receipt,
  Activity,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  ArrowUpRight,
  Info,
  Hash,
  X,
  LayoutGrid,
} from 'lucide-react';

import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';

// --------------------------------------------------
// ANIMATION CONFIGURATION
// --------------------------------------------------

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.18 },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: 'easeOut' },
  },
};

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

function SectionHeading({ eyebrow, title, description, icon: Icon }) {
  return (
    <div className="flex items-start gap-3 pb-5 border-b border-slate-100">
      <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0">
        <Icon size={18} className="text-[#147F80]" />
      </div>

      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#147F80] mb-1">
            {eyebrow}
          </p>
        )}

        <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
          {title}
        </h2>

        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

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
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] font-medium text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#147F80] focus:ring-[3px] focus:ring-[#147F80]/10';

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold tracking-wide text-slate-600">
        {label}
        {required && <span className="text-[#147F80] ml-1">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={15}
            className="absolute left-3.5 top-3 text-slate-400 pointer-events-none"
          />
        )}

        {rows ? (
          <textarea
            rows={rows}
            value={value ?? ''}
            placeholder={placeholder}
            onChange={onChange}
            required={required}
            className={`${inputClass} resize-none ${Icon ? 'pl-10' : ''}`}
          />
        ) : (
          <input
            type={type}
            value={value ?? ''}
            placeholder={placeholder}
            onChange={onChange}
            required={required}
            className={`${inputClass} ${Icon ? 'pl-10' : ''}`}
          />
        )}
      </div>

      {hint && (
        <p className="text-[10px] text-slate-400">{hint}</p>
      )}
    </div>
  );
}

function SaveButton({ children }) {
  return (
    <motion.button
      type="submit"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#147F80] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#147F80]/15 transition-colors hover:bg-[#0F6B6C]"
    >
      <Save size={14} />
      {children}
    </motion.button>
  );
}

function Toggle({ enabled, onClick }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onClick}
      className={`relative h-[25px] w-[46px] shrink-0 rounded-full p-[3px] transition-colors duration-300 focus:outline-none focus:ring-4 focus:ring-[#147F80]/10 ${
        enabled ? 'bg-[#147F80]' : 'bg-slate-200'
      }`}
    >
      <motion.span
        animate={{ x: enabled ? 21 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="block h-[19px] w-[19px] rounded-full bg-white shadow-sm"
      />
    </button>
  );
}

function SettingsCard({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function SettingsPage() {
  const {
    settings,
    departments,
    updateSettings,
    addDepartment,
    toggleDepartment,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('profile');
  const [deptModalOpen, setDeptModalOpen] = useState(false);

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

  // --------------------------------------------------
  // SAVE HANDLERS
  // --------------------------------------------------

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
      defaultDurationMinutes:
        Number(consultForm.defaultDurationMinutes) || 20,
      defaultTaxPercent:
        Number(consultForm.defaultTaxPercent) || 5,
      opRegistrationFee:
        Number(consultForm.opRegistrationFee) || 250,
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

    setNewDept({
      name: '',
      head: '',
      floor: '',
      bedsAllocated: 6,
    });

    setDeptModalOpen(false);
  };

  const updateProfile = (key, value) => {
    setProfileForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateConsult = (key, value) => {
    setConsultForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

  const TABS = [
    {
      id: 'profile',
      label: 'Hospital Profile',
      description: 'Identity & contact',
      icon: Building2,
      group: 'GENERAL',
    },
    {
      id: 'departments',
      label: 'Departments',
      description: 'Clinical organization',
      icon: Layers3,
      group: 'GENERAL',
    },
    {
      id: 'consultation',
      label: 'Consultation',
      description: 'Scheduling & billing',
      icon: Clock3,
      group: 'OPERATIONS',
    },
    {
      id: 'notifications',
      label: 'Notifications',
      description: 'Alert preferences',
      icon: Bell,
      group: 'OPERATIONS',
    },
    {
      id: 'appearance',
      label: 'Appearance',
      description: 'Interface preferences',
      icon: Palette,
      group: 'PREFERENCES',
    },
  ];

  const activeTabData = TABS.find(
    (tab) => tab.id === activeTab
  );

  const groupedTabs = [
    {
      label: 'GENERAL',
      items: TABS.filter((tab) => tab.group === 'GENERAL'),
    },
    {
      label: 'OPERATIONS',
      items: TABS.filter((tab) => tab.group === 'OPERATIONS'),
    },
    {
      label: 'PREFERENCES',
      items: TABS.filter((tab) => tab.group === 'PREFERENCES'),
    },
  ];

  // --------------------------------------------------
  // NOTIFICATION CONFIGURATION
  // --------------------------------------------------

  const notificationItems = [
    {
      key: 'appointmentReminders',
      label: 'Appointment Reminders',
      description:
        'Keep the reception team informed about upcoming outpatient visits.',
      icon: CalendarDays,
      category: 'PATIENT EXPERIENCE',
    },
    {
      key: 'lowStockAlerts',
      label: 'Pharmacy Stock Alerts',
      description:
        'Identify medicines approaching their minimum inventory threshold.',
      icon: Layers3,
      category: 'INVENTORY',
    },
    {
      key: 'criticalLabAlerts',
      label: 'Critical Laboratory Results',
      description:
        'Bring abnormal and critical diagnostic findings to immediate attention.',
      icon: Activity,
      category: 'CLINICAL',
    },
    {
      key: 'bedCapacityAlerts',
      label: 'Ward Capacity Alerts',
      description:
        'Monitor ICU and emergency bed availability before capacity becomes critical.',
      icon: BedDouble,
      category: 'FACILITY',
    },
    {
      key: 'billingOverdueAlerts',
      label: 'Pending Invoice Reminders',
      description:
        'Track outstanding balances and partially settled patient invoices.',
      icon: Receipt,
      category: 'FINANCE',
    },
  ];

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className="space-y-6 pb-8"
    >
      {/* PAGE HEADER */}

      <PageHeader
        title="Platform Settings"
        subtitle="Manage your hospital identity, operational preferences and platform configuration."
      />

      {/* CLEAN WORKSPACE SUBHEADER LINE */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EDF1] pb-4">
        <div className="flex items-center gap-2.5 text-xs text-[#64748B]">
          <Settings2 size={15} className="text-[#147F80]" />
          <span className="font-semibold text-[#172B3A]">{settings.hospitalName}</span>
          <span>·</span>
          <span>Reg: {settings.registrationNumber}</span>
        </div>
        <span className="text-[11px] font-medium text-[#16A37A]">
          All operational configuration syncs live across modules
        </span>
      </div>

      {/* SETTINGS LAYOUT */}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* LEFT NAVIGATION */}

        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm lg:sticky lg:top-5">

            <div className="px-3 pt-3 pb-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                WORKSPACE SETTINGS
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Manage your preferences
              </p>
            </div>

            <nav className="space-y-4">
              {groupedTabs.map((group) => (
                <div key={group.label}>
                  <p className="px-3 mb-2 text-[9px] font-bold tracking-[0.16em] text-slate-400">
                    {group.label}
                  </p>

                  <div className="space-y-1">
                    {group.items.map((tab) => {
                      const Icon = tab.icon;
                      const active = activeTab === tab.id;

                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`relative w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
                            active
                              ? 'bg-teal-50 text-[#147F80]'
                              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="settings-active-indicator"
                              className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#147F80]"
                              transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 30,
                              }}
                            />
                          )}

                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 transition-colors ${
                              active
                                ? 'bg-white text-[#147F80] shadow-sm'
                                : 'bg-slate-50 text-slate-400'
                            }`}
                          >
                            <Icon size={17} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-bold ${
                                active
                                  ? 'text-[#147F80]'
                                  : 'text-slate-700'
                              }`}
                            >
                              {tab.label}
                            </p>

                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {tab.description}
                            </p>
                          </div>

                          {active && (
                            <motion.div
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                            >
                              <ChevronRight
                                size={15}
                                className="text-[#147F80]"
                              />
                            </motion.div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* SIDEBAR FOOTER */}

            <div className="mt-5 rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck size={15} className="text-[#147F80]" />

                <span className="text-[11px] font-bold text-slate-700">
                  Administrative controls
                </span>
              </div>

              <p className="text-[10px] leading-relaxed text-slate-500">
                Changes to operational settings may affect multiple hospital modules.
              </p>
            </div>
          </div>
        </aside>

        {/* RIGHT CONTENT */}

        <main className="lg:col-span-9 min-w-0">
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">

            {/* PANEL HEADER */}

            <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 sm:px-7 py-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#147F80]">
                    SETTINGS
                  </span>

                  <ChevronRight size={11} className="text-slate-300" />

                  <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                    {activeTabData?.label}
                  </span>
                </div>

                <h2 className="text-base font-bold tracking-tight text-slate-900">
                  {activeTabData?.label}
                </h2>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 border border-slate-100">
                {activeTabData &&
                  React.createElement(activeTabData.icon, {
                    size: 18,
                    className: 'text-slate-500',
                  })}
              </div>
            </div>

            {/* TAB CONTENT */}

            <div className="p-5 sm:p-7">

              <AnimatePresence mode="wait">

                {/* -------------------------------- */}
                {/* 1. HOSPITAL PROFILE */}
                {/* -------------------------------- */}

                {activeTab === 'profile' && (
                  <motion.form
                    key="profile"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    onSubmit={handleSaveProfile}
                    className="space-y-7"
                  >
                    <motion.div variants={itemVariants}>
                      <SectionHeading
                        eyebrow="ORGANIZATION IDENTITY"
                        title="Hospital information"
                        description="Maintain the official identity and contact details used throughout your hospital platform."
                        icon={Building2}
                      />
                    </motion.div>

                    {/* IDENTITY */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <Building2 size={15} className="text-[#147F80]" />

                        <h3 className="text-xs font-bold text-slate-800">
                          Organization details
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          label="Hospital Name"
                          required
                          value={profileForm.hospitalName}
                          onChange={(e) =>
                            updateProfile('hospitalName', e.target.value)
                          }
                          placeholder="Enter hospital name"
                          icon={Building2}
                        />

                        <FormField
                          label="Hospital Subtitle"
                          value={profileForm.subtitle}
                          onChange={(e) =>
                            updateProfile('subtitle', e.target.value)
                          }
                          placeholder="Healthcare excellence"
                        />

                        <FormField
                          label="Registration Number"
                          value={profileForm.registrationNumber}
                          onChange={(e) =>
                            updateProfile(
                              'registrationNumber',
                              e.target.value
                            )
                          }
                          placeholder="Hospital registration ID"
                          icon={Hash}
                        />

                        <FormField
                          label="GSTIN"
                          value={profileForm.gstin}
                          onChange={(e) =>
                            updateProfile('gstin', e.target.value)
                          }
                          placeholder="Enter GSTIN"
                          icon={Receipt}
                        />
                      </div>
                    </motion.div>

                    {/* CONTACT */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4 pt-5 border-t border-slate-100"
                    >
                      <div className="flex items-center gap-2">
                        <Phone size={15} className="text-[#147F80]" />

                        <h3 className="text-xs font-bold text-slate-800">
                          Contact information
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          label="Primary Contact"
                          value={profileForm.phone}
                          onChange={(e) =>
                            updateProfile('phone', e.target.value)
                          }
                          placeholder="+91 00000 00000"
                          icon={Phone}
                        />

                        <FormField
                          label="Emergency Helpline"
                          value={profileForm.emergencyPhone}
                          onChange={(e) =>
                            updateProfile('emergencyPhone', e.target.value)
                          }
                          placeholder="Emergency contact number"
                          icon={Activity}
                        />

                        <div className="sm:col-span-2">
                          <FormField
                            label="Official Email Address"
                            type="email"
                            value={profileForm.email}
                            onChange={(e) =>
                              updateProfile('email', e.target.value)
                            }
                            placeholder="contact@hospital.com"
                            icon={Mail}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <FormField
                            label="Hospital Address"
                            rows={3}
                            value={profileForm.address}
                            onChange={(e) =>
                              updateProfile('address', e.target.value)
                            }
                            placeholder="Enter complete hospital address..."
                            icon={MapPin}
                          />
                        </div>
                      </div>
                    </motion.div>

                    {/* BRANDING & WORKING HOURS */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4 pt-5 border-t border-slate-100"
                    >
                      <div className="flex items-center gap-2">
                        <Clock3 size={15} className="text-[#147F80]" />

                        <h3 className="text-xs font-bold text-slate-800">
                          Working hours &amp; document branding
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          label="Brand Tagline"
                          value={profileForm.tagline}
                          onChange={(e) => updateProfile('tagline', e.target.value)}
                          placeholder="Hospital platform tagline"
                        />
                        <FormField
                          label="Weekday OPD Hours"
                          value={profileForm.weekdayHours}
                          onChange={(e) => updateProfile('weekdayHours', e.target.value)}
                          placeholder="08:00 AM – 08:00 PM"
                          icon={Clock3}
                        />
                        <FormField
                          label="Saturday Hours"
                          value={profileForm.saturdayHours}
                          onChange={(e) => updateProfile('saturdayHours', e.target.value)}
                          placeholder="08:30 AM – 05:00 PM"
                        />
                        <FormField
                          label="Laboratory Hours"
                          value={profileForm.labHours}
                          onChange={(e) => updateProfile('labHours', e.target.value)}
                          placeholder="07:00 AM – 09:00 PM"
                        />
                        <FormField
                          label="Invoice Number Prefix"
                          value={profileForm.invoicePrefix}
                          onChange={(e) => updateProfile('invoicePrefix', e.target.value)}
                          placeholder="INV"
                          icon={Hash}
                        />
                        <FormField
                          label="OP Slip Prefix"
                          value={profileForm.opPrefix}
                          onChange={(e) => updateProfile('opPrefix', e.target.value)}
                          placeholder="OP-2026"
                          icon={Hash}
                        />
                      </div>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      className="flex justify-end pt-5 border-t border-slate-100"
                    >
                      <SaveButton>
                        Save Hospital Profile
                      </SaveButton>
                    </motion.div>
                  </motion.form>
                )}

                {/* -------------------------------- */}
                {/* 2. DEPARTMENTS */}
                {/* -------------------------------- */}

                {activeTab === 'departments' && (
                  <motion.div
                    key="departments"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="space-y-6"
                  >
                    <motion.div variants={itemVariants}>
                      <SectionHeading
                        eyebrow="CLINICAL ORGANIZATION"
                        title="Department management"
                        description="Organize medical specialties, department leadership and allocated bed capacity."
                        icon={Layers3}
                      />
                    </motion.div>

                    {/* DEPARTMENT SUMMARY */}

                    <motion.div
                      variants={itemVariants}
                      className="grid grid-cols-2 sm:grid-cols-3 gap-3"
                    >
                      {[
                        {
                          label: 'Total Departments',
                          value: departments.length,
                          icon: Layers3,
                        },
                        {
                          label: 'Active Departments',
                          value: departments.filter((d) => d.active).length,
                          icon: Activity,
                        },
                        {
                          label: 'Allocated Beds',
                          value: departments.reduce(
                            (sum, d) =>
                              sum + (Number(d.bedsAllocated) || 0),
                            0
                          ),
                          icon: BedDouble,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                        >
                          <div className="flex items-center justify-between">
                            <item.icon
                              size={17}
                              className="text-[#147F80]"
                            />

                            <ArrowUpRight
                              size={13}
                              className="text-slate-300"
                            />
                          </div>

                          <p className="text-xl font-bold tracking-tight text-slate-900 mt-3">
                            {item.value}
                          </p>

                          <p className="text-[10px] font-medium text-slate-500 mt-1">
                            {item.label}
                          </p>
                        </div>
                      ))}
                    </motion.div>

                    {/* DEPARTMENT HEADER */}

                    <motion.div
                      variants={itemVariants}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <h3 className="text-xs font-bold text-slate-800">
                          Registered departments
                        </h3>

                        <p className="text-[11px] text-slate-400 mt-1">
                          Manage departmental availability and resources.
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setDeptModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#147F80] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#147F80]/15 hover:bg-[#0F6B6C] transition-colors"
                      >
                        <Plus size={15} />
                        Add Department
                      </motion.button>
                    </motion.div>

                    {/* DEPARTMENT LIST */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-3"
                    >
                      {departments.length > 0 ? (
                        departments.map((dept, index) => (
                          <motion.div
                            key={dept.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: index * 0.04,
                            }}
                            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition-all duration-200 hover:border-teal-200 hover:shadow-md hover:shadow-slate-200/40"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 border border-teal-100 text-[#147F80] transition-colors group-hover:bg-[#147F80] group-hover:text-white">
                                <Stethoscope size={19} />
                              </div>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-[13px] font-bold text-slate-900">
                                    {dept.name}
                                  </h4>

                                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[9px] font-semibold text-slate-500">
                                    {dept.id}
                                  </span>
                                </div>

                                <p className="text-[11px] text-slate-500 mt-1">
                                  {dept.head || 'Department head not assigned'}
                                </p>

                                <div className="flex flex-wrap items-center gap-3 mt-2">
                                  <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                    <MapPin size={11} />
                                    {dept.floor || 'Floor not assigned'}
                                  </span>

                                  <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                    <BedDouble size={11} />
                                    {dept.bedsAllocated} beds
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-3">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${
                                  dept.active
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    dept.active
                                      ? 'bg-emerald-500'
                                      : 'bg-slate-400'
                                  }`}
                                />

                                {dept.active ? 'Operational' : 'Inactive'}
                              </span>

                              <Toggle
                                enabled={Boolean(dept.active)}
                                onClick={() => toggleDepartment(dept.id)}
                              />
                            </div>
                          </motion.div>
                        ))
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
                          <Layers3
                            size={28}
                            className="mx-auto text-slate-300"
                          />

                          <h3 className="text-sm font-bold text-slate-700 mt-3">
                            No departments found
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            Add your first clinical department to get started.
                          </p>
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                )}

                {/* -------------------------------- */}
                {/* 3. CONSULTATION SETTINGS */}
                {/* -------------------------------- */}

                {activeTab === 'consultation' && (
                  <motion.form
                    key="consultation"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    onSubmit={handleSaveConsult}
                    className="space-y-7"
                  >
                    <motion.div variants={itemVariants}>
                      <SectionHeading
                        eyebrow="OUTPATIENT OPERATIONS"
                        title="Consultation & billing"
                        description="Define default appointment schedules, registration charges and invoice taxation."
                        icon={Clock3}
                      />
                    </motion.div>

                    {/* APPOINTMENT CONFIGURATION */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="text-[#147F80]"
                        />

                        <h3 className="text-xs font-bold text-slate-800">
                          Appointment configuration
                        </h3>
                      </div>

                      <SettingsCard className="bg-slate-50/50">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <FormField
                            label="Default Slot Duration"
                            type="number"
                            value={consultForm.defaultDurationMinutes}
                            onChange={(e) =>
                              updateConsult(
                                'defaultDurationMinutes',
                                e.target.value
                              )
                            }
                            placeholder="20"
                            hint="Duration of each outpatient appointment in minutes."
                          />

                          <FormField
                            label="OP Registration Fee (₹)"
                            type="number"
                            value={consultForm.opRegistrationFee}
                            onChange={(e) =>
                              updateConsult(
                                'opRegistrationFee',
                                e.target.value
                              )
                            }
                            placeholder="250"
                            hint="Default registration charge for outpatient visits."
                          />
                        </div>
                      </SettingsCard>
                    </motion.div>

                    {/* WORKING HOURS */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <Clock3 size={15} className="text-[#147F80]" />

                        <h3 className="text-xs font-bold text-slate-800">
                          Consultation hours
                        </h3>
                      </div>

                      <SettingsCard className="bg-slate-50/50">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <FormField
                            label="OP Start Time"
                            type="time"
                            value={consultForm.slotStartHour}
                            onChange={(e) =>
                              updateConsult(
                                'slotStartHour',
                                e.target.value
                              )
                            }
                          />

                          <FormField
                            label="OP End Time"
                            type="time"
                            value={consultForm.slotEndHour}
                            onChange={(e) =>
                              updateConsult(
                                'slotEndHour',
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div className="flex items-start gap-2 mt-4 rounded-lg bg-teal-50 border border-teal-100 p-3">
                          <Info
                            size={14}
                            className="text-[#147F80] shrink-0 mt-0.5"
                          />

                          <p className="text-[10px] leading-relaxed text-[#147F80]">
                            These timings define the default outpatient consultation window. Individual doctor schedules may require separate configuration.
                          </p>
                        </div>
                      </SettingsCard>
                    </motion.div>

                    {/* BILLING */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <Receipt size={15} className="text-[#147F80]" />

                        <h3 className="text-xs font-bold text-slate-800">
                          Billing configuration
                        </h3>
                      </div>

                      <SettingsCard className="bg-slate-50/50">
                        <div className="max-w-sm">
                          <FormField
                            label="Default Invoice Tax (%)"
                            type="number"
                            value={consultForm.defaultTaxPercent}
                            onChange={(e) =>
                              updateConsult(
                                'defaultTaxPercent',
                                e.target.value
                              )
                            }
                            placeholder="5"
                            hint="Default tax percentage applied to applicable invoices."
                          />
                        </div>
                      </SettingsCard>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      className="flex justify-end pt-5 border-t border-slate-100"
                    >
                      <SaveButton>
                        Save Consultation Settings
                      </SaveButton>
                    </motion.div>
                  </motion.form>
                )}

                {/* -------------------------------- */}
                {/* 4. NOTIFICATIONS */}
                {/* -------------------------------- */}

                {activeTab === 'notifications' && (
                  <motion.div
                    key="notifications"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="space-y-6"
                  >
                    <motion.div variants={itemVariants}>
                      <SectionHeading
                        eyebrow="OPERATIONAL COMMUNICATION"
                        title="Notification preferences"
                        description="Control which operational events should appear in your hospital notification center."
                        icon={Bell}
                      />
                    </motion.div>

                    {/* NOTIFICATION SUMMARY */}

                    <motion.div
                      variants={itemVariants}
                      className="flex items-center justify-between gap-4 rounded-xl border border-teal-100 bg-teal-50/60 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#147F80] border border-teal-100">
                          <Bell size={18} />
                        </div>

                        <div>
                          <p className="text-xs font-bold text-slate-800">
                            Alert configuration
                          </p>

                          <p className="text-[10px] text-slate-500 mt-1">
                            Manage your operational alert preferences.
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xl font-bold text-[#147F80]">
                          {
                            notificationItems.filter(
                              (item) =>
                                settings.notifications[item.key]
                            ).length
                          }
                          <span className="text-slate-400 text-sm font-medium">
                            /{notificationItems.length}
                          </span>
                        </p>

                        <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                          Enabled
                        </p>
                      </div>
                    </motion.div>

                    {/* NOTIFICATION OPTIONS */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-3"
                    >
                      {notificationItems.map((item, index) => {
                        const Icon = item.icon;

                        const enabled = Boolean(
                          settings.notifications[item.key]
                        );

                        return (
                          <motion.div
                            key={item.key}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: index * 0.05,
                            }}
                            className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition-all duration-200 hover:border-teal-200 hover:shadow-sm"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                  enabled
                                    ? 'bg-teal-50 text-[#147F80]'
                                    : 'bg-slate-50 text-slate-400'
                                }`}
                              >
                                <Icon size={18} />
                              </div>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-xs font-bold text-slate-800">
                                    {item.label}
                                  </h4>

                                  <span className="text-[8px] font-bold tracking-wider text-slate-400 bg-slate-100 rounded px-1.5 py-0.5">
                                    {item.category}
                                  </span>
                                </div>

                                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed max-w-md">
                                  {item.description}
                                </p>
                              </div>
                            </div>

                            <Toggle
                              enabled={enabled}
                              onClick={() =>
                                updateSettings('notifications', {
                                  [item.key]: !enabled,
                                })
                              }
                            />
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  </motion.div>
                )}

                {/* -------------------------------- */}
                {/* 5. APPEARANCE */}
                {/* -------------------------------- */}

                {activeTab === 'appearance' && (
                  <motion.div
                    key="appearance"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="space-y-7"
                  >
                    <motion.div variants={itemVariants}>
                      <SectionHeading
                        eyebrow="WORKSPACE EXPERIENCE"
                        title="Appearance preferences"
                        description="Adjust how information is presented across your hospital management workspace."
                        icon={Palette}
                      />
                    </motion.div>

                    {/* TABLE DENSITY */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <LayoutGrid
                          size={15}
                          className="text-[#147F80]"
                        />

                        <h3 className="text-xs font-bold text-slate-800">
                          Data presentation
                        </h3>
                      </div>

                      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-teal-50 text-[#147F80]">
                            <SlidersHorizontal size={18} />
                          </div>

                          <div>
                            <p className="text-xs font-bold text-slate-800">
                              Compact Data Tables
                            </p>

                            <p className="text-[11px] text-slate-500 mt-1 max-w-md leading-relaxed">
                              Display more patient records and operational data with reduced row spacing.
                            </p>

                            <span className="inline-flex mt-2 text-[9px] font-semibold text-slate-400">
                              {settings.appearance.compactTables
                                ? 'COMPACT VIEW'
                                : 'COMFORTABLE VIEW'}
                            </span>
                          </div>
                        </div>

                        <Toggle
                          enabled={Boolean(
                            settings.appearance.compactTables
                          )}
                          onClick={() =>
                            updateSettings('appearance', {
                              compactTables:
                                !settings.appearance.compactTables,
                            })
                          }
                        />
                      </div>
                    </motion.div>

                    {/* DATE FORMAT */}

                    <motion.div
                      variants={itemVariants}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="text-[#147F80]"
                        />

                        <h3 className="text-xs font-bold text-slate-800">
                          Regional formatting
                        </h3>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-4">
                        <div className="mb-4">
                          <p className="text-xs font-bold text-slate-800">
                            Date Display Format
                          </p>

                          <p className="text-[11px] text-slate-500 mt-1">
                            Choose how dates are displayed throughout the interface.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            {
                              format: 'DD MMM YYYY',
                              example: '02 Dec 2026',
                            },
                            {
                              format: 'DD/MM/YYYY',
                              example: '02/12/2026',
                            },
                            {
                              format: 'YYYY-MM-DD',
                              example: '2026-12-02',
                            },
                          ].map((item) => {
                            const selected =
                              settings.appearance.dateFormat ===
                              item.format;

                            return (
                              <motion.button
                                key={item.format}
                                type="button"
                                whileHover={{ y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() =>
                                  updateSettings('appearance', {
                                    dateFormat: item.format,
                                  })
                                }
                                className={`relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all duration-200 ${
                                  selected
                                    ? 'border-[#147F80] bg-teal-50/70 ring-2 ring-[#147F80]/10'
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                              >
                                <div className="flex w-full items-center justify-between">
                                  <CalendarDays
                                    size={16}
                                    className={
                                      selected
                                        ? 'text-[#147F80]'
                                        : 'text-slate-400'
                                    }
                                  />

                                  {selected && (
                                    <Check
                                      size={15}
                                      className="text-[#147F80]"
                                    />
                                  )}
                                </div>

                                <p
                                  className={`text-xs font-bold mt-4 ${
                                    selected
                                      ? 'text-[#147F80]'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  {item.format}
                                </p>

                                <p className="text-[10px] text-slate-400 mt-1">
                                  {item.example}
                                </p>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>

                    {/* APPEARANCE INFORMATION */}

                    <motion.div
                      variants={itemVariants}
                      className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-100 p-4"
                    >
                      <Info
                        size={15}
                        className="text-[#147F80] shrink-0 mt-0.5"
                      />

                      <p className="text-[10px] leading-relaxed text-slate-500">
                        Appearance preferences are applied through the hospital platform wherever the corresponding components support these settings.
                      </p>
                    </motion.div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>

      {/* -------------------------------- */}
      {/* ADD DEPARTMENT MODAL */}
      {/* -------------------------------- */}

      <Modal
        isOpen={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        title="Add Clinical Department"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeptModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>

            <motion.button
              type="submit"
              form="add-dept-form"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#147F80] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#147F80]/15 transition-colors hover:bg-[#0F6B6C]"
            >
              <Plus size={14} />
              Create Department
            </motion.button>
          </>
        }
      >
        <form
          id="add-dept-form"
          onSubmit={handleAddDept}
          className="space-y-4"
        >
          <div className="rounded-xl bg-teal-50 border border-teal-100 p-3.5 mb-5">
            <div className="flex items-center gap-2">
              <Stethoscope size={16} className="text-[#147F80]" />

              <p className="text-xs font-bold text-[#172B3A]">
                Department information
              </p>
            </div>

            <p className="text-[10px] text-[#147F80] mt-1 leading-relaxed">
              Add a new clinical specialty and assign its department head and physical location.
            </p>
          </div>

          <FormField
            label="Department Name"
            required
            value={newDept.name}
            onChange={(e) =>
              setNewDept({
                ...newDept,
                name: e.target.value,
              })
            }
            placeholder="e.g. Oncology"
            icon={Building2}
          />

          <FormField
            label="Department Head"
            required
            value={newDept.head}
            onChange={(e) =>
              setNewDept({
                ...newDept,
                head: e.target.value,
              })
            }
            placeholder="Dr. Name"
            icon={Stethoscope}
          />

          <FormField
            label="Wing / Floor"
            required
            value={newDept.floor}
            onChange={(e) =>
              setNewDept({
                ...newDept,
                floor: e.target.value,
              })
            }
            placeholder="5th Floor, West Wing"
            icon={MapPin}
          />

          <FormField
            label="Allocated Beds"
            type="number"
            value={newDept.bedsAllocated}
            onChange={(e) =>
              setNewDept({
                ...newDept,
                bedsAllocated: e.target.value,
              })
            }
            placeholder="6"
            icon={BedDouble}
          />
        </form>
      </Modal>
    </motion.div>
  );
}