import React, { useState } from 'react';
import {
  Building2,
  Layers,
  Clock,
  Bell,
  Palette,
  Save,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';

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

  // Local editable state synced on save
  const [profileForm, setProfileForm] = useState({
    hospitalName: settings.hospitalName,
    subtitle: settings.subtitle,
    address: settings.address,
    phone: settings.phone,
    emergencyPhone: settings.emergencyPhone,
    email: settings.email,
    registrationNumber: settings.registrationNumber,
    gstin: settings.gstin,
  });

  const [consultForm, setConsultForm] = useState({ ...settings.consultationSettings });

  const [newDept, setNewDept] = useState({
    name: '',
    head: '',
    floor: '',
    bedsAllocated: 6,
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateSettings(profileForm);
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
    if (!newDept.name) return;
    addDepartment(newDept);
    setNewDept({ name: '', head: '', floor: '', bedsAllocated: 6 });
    setDeptModalOpen(false);
  };

  const TABS = [
    { id: 'profile', label: 'Hospital Profile', icon: Building2 },
    { id: 'departments', label: 'Departments', icon: Layers },
    { id: 'consultation', label: 'Consultation Settings', icon: Clock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Platform & Hospital Settings"
        subtitle="Configure hospital identity, clinical departments, consultation rules, and UI preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Settings Side Navigation */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-card h-fit">
          <nav className="space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-teal-50 text-teal-800 border border-teal-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-ink-primary border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-teal-600' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Settings Panel Content */}
        <div className="lg:col-span-9 bg-white rounded-xl border border-slate-200/90 p-6 shadow-card">
          {/* 1. Hospital Profile */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-ink-primary">Hospital Profile</h2>
                <p className="text-xs text-slate-500">
                  Changes appear immediately across headers, printed invoices, and lab reports.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hospital Name</label>
                  <input
                    type="text"
                    value={profileForm.hospitalName}
                    onChange={(e) => setProfileForm({ ...profileForm, hospitalName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hospital Subtitle</label>
                  <input
                    type="text"
                    value={profileForm.subtitle}
                    onChange={(e) => setProfileForm({ ...profileForm, subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Primary Contact Phone</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Emergency Helpline</label>
                  <input
                    type="text"
                    value={profileForm.emergencyPhone}
                    onChange={(e) => setProfileForm({ ...profileForm, emergencyPhone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Official Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={profileForm.gstin}
                    onChange={(e) => setProfileForm({ ...profileForm, gstin: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hospital Address</label>
                  <textarea
                    rows={2}
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Hospital Profile
                </button>
              </div>
            </form>
          )}

          {/* 2. Departments */}
          {activeTab === 'departments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-ink-primary">Clinical Departments</h2>
                  <p className="text-xs text-slate-500">Manage active specialties available for appointments & billing.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeptModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Department
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {departments.map((dept) => (
                  <div key={dept.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-ink-primary">{dept.name}</span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {dept.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Head: {dept.head} · {dept.floor} · {dept.bedsAllocated} beds allocated
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleDepartment(dept.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                        dept.active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {dept.active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Consultation Settings */}
          {activeTab === 'consultation' && (
            <form onSubmit={handleSaveConsult} className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-ink-primary">Consultation & Billing Defaults</h2>
                <p className="text-xs text-slate-500">Configure outpatient slot durations, OP registration fees, and tax rates.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Default Slot Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="60"
                    value={consultForm.defaultDurationMinutes}
                    onChange={(e) =>
                      setConsultForm({ ...consultForm, defaultDurationMinutes: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    OP Registration Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={consultForm.opRegistrationFee}
                    onChange={(e) => setConsultForm({ ...consultForm, opRegistrationFee: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">OP Start Hour</label>
                  <input
                    type="time"
                    value={consultForm.slotStartHour}
                    onChange={(e) => setConsultForm({ ...consultForm, slotStartHour: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">OP End Hour</label>
                  <input
                    type="time"
                    value={consultForm.slotEndHour}
                    onChange={(e) => setConsultForm({ ...consultForm, slotEndHour: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Default Invoice Tax (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="28"
                    value={consultForm.defaultTaxPercent}
                    onChange={(e) => setConsultForm({ ...consultForm, defaultTaxPercent: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Consultation Settings
                </button>
              </div>
            </form>
          )}

          {/* 4. Notification Preferences */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-ink-primary">Notification Preferences</h2>
                <p className="text-xs text-slate-500">Toggle real-time operational alerts shown in the top notification center.</p>
              </div>

              <div className="divide-y divide-slate-100">
                {[
                  { key: 'appointmentReminders', label: 'Appointment Reminders', desc: 'Alert reception desk ahead of scheduled OP visits' },
                  { key: 'lowStockAlerts', label: 'Pharmacy Low-Stock Alerts', desc: 'Show warnings when medicines fall below reorder threshold' },
                  { key: 'criticalLabAlerts', label: 'Critical Lab Result Alerts', desc: 'Highlight abnormal or critical diagnostic reports immediately' },
                  { key: 'bedCapacityAlerts', label: 'Ward Capacity Alerts', desc: 'Notify when ICU or Emergency beds fall below 20% availability' },
                  { key: 'billingOverdueAlerts', label: 'Pending Invoice Reminders', desc: 'Daily digest of partially paid or overdue patient bills' },
                ].map((item) => {
                  const enabled = Boolean(settings.notifications[item.key]);
                  return (
                    <div key={item.key} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-ink-primary">{item.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings('notifications', { [item.key]: !enabled })}
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                          enabled ? 'bg-teal-600' : 'bg-slate-200'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Appearance Preferences */}
          {activeTab === 'appearance' && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-ink-primary">Appearance Preferences</h2>
                <p className="text-xs text-slate-500">Customize table density and date formatting across the MedNexus interface.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-ink-primary">Compact Data Tables</p>
                    <p className="text-[11px] text-slate-500">Reduce row padding to display more clinical records per screen</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings('appearance', {
                        compactTables: !settings.appearance.compactTables,
                      })
                    }
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                      settings.appearance.compactTables ? 'bg-teal-600' : 'bg-slate-200'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        settings.appearance.compactTables ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Date Display Format</label>
                  <div className="flex flex-wrap gap-2">
                    {['DD MMM YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'].map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => updateSettings('appearance', { dateFormat: fmt })}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border ${
                          settings.appearance.dateFormat === fmt
                            ? 'bg-teal-50 border-teal-600 text-teal-800'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {settings.appearance.dateFormat === fmt && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Department Modal */}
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
              className="px-3.5 py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-dept-form"
              className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg"
            >
              Add Department
            </button>
          </>
        }
      >
        <form id="add-dept-form" onSubmit={handleAddDept} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department Name *</label>
            <input
              type="text"
              required
              placeholder="e.g., Oncology"
              value={newDept.name}
              onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department Head *</label>
            <input
              type="text"
              required
              placeholder="Dr. ..."
              value={newDept.head}
              onChange={(e) => setNewDept({ ...newDept, head: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Wing / Floor *</label>
            <input
              type="text"
              required
              placeholder="5th Floor, West Wing"
              value={newDept.floor}
              onChange={(e) => setNewDept({ ...newDept, floor: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Allocated Beds</label>
            <input
              type="number"
              min="0"
              value={newDept.bedsAllocated}
              onChange={(e) => setNewDept({ ...newDept, bedsAllocated: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

