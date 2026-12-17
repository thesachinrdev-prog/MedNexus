import React, { useState } from 'react';
import { Save, Bell, Clock3, SlidersHorizontal, Building2 } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import { DeskPage, DeskSurface } from '../components/FrontDeskUI';

const INPUT_CLASS =
  'w-full h-10 px-3 text-[13px] text-[#172B3A] bg-white border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15';

export default function ReceptionistSettingsPage() {
  const { settings, updateSettings } = useHospital();
  const { currentUser } = useUser();

  const [deskName, setDeskName] = useState(currentUser?.desk || 'Main Atrium Desk A');
  const [opFee, setOpFee] = useState(
    String(settings.consultationSettings?.opRegistrationFee ?? 250)
  );
  const [slotMinutes, setSlotMinutes] = useState(
    String(settings.consultationSettings?.defaultDurationMinutes ?? 20)
  );
  const [allowSameDay, setAllowSameDay] = useState(
    Boolean(settings.consultationSettings?.allowSameDayBooking ?? true)
  );
  const [appointmentReminders, setAppointmentReminders] = useState(
    Boolean(settings.notifications?.appointmentReminders ?? true)
  );
  const [bedCapacityAlerts, setBedCapacityAlerts] = useState(
    Boolean(settings.notifications?.bedCapacityAlerts ?? true)
  );
  const [compactTables, setCompactTables] = useState(
    Boolean(settings.appearance?.compactTables ?? false)
  );
  const [dateFormat, setDateFormat] = useState(
    settings.appearance?.dateFormat || 'DD MMM YYYY'
  );

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      consultationSettings: {
        ...settings.consultationSettings,
        opRegistrationFee: Number(opFee) || 250,
        defaultDurationMinutes: Number(slotMinutes) || 20,
        allowSameDayBooking: allowSameDay,
      },
      notifications: {
        ...settings.notifications,
        appointmentReminders,
        bedCapacityAlerts,
      },
      appearance: {
        ...settings.appearance,
        compactTables,
        dateFormat,
      },
    });
  };

  return (
    <DeskPage>
      <PageHeader
        title="Settings"
        subtitle="Configure front-desk station preferences, OP registration fee defaults, and queue alerts."
        actions={
          <button
            type="submit"
            form="desk-settings-form"
            className="h-9 inline-flex items-center gap-1.5 px-4 rounded-lg bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold"
          >
            <Save className="w-3.5 h-3.5" />
            Save Preferences
          </button>
        }
      />

      <form id="desk-settings-form" onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <DeskSurface
            title="Station & OP Fee Configuration"
            subtitle="Defaults applied when generating OP slips and quick consultation bills"
            action={<Clock3 className="w-4 h-4 text-[#147F80]" />}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Assigned Front Desk Counter
                </label>
                <input
                  type="text"
                  value={deskName}
                  onChange={(e) => setDeskName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  OP Registration Fee (INR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={opFee}
                  onChange={(e) => setOpFee(e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Default Consultation Slot (Minutes)
                </label>
                <select
                  value={slotMinutes}
                  onChange={(e) => setSlotMinutes(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="15">15 minutes</option>
                  <option value="20">20 minutes</option>
                  <option value="30">30 minutes</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#172B3A] mb-1.5">
                  Display Date Format
                </label>
                <select
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="DD MMM YYYY">15 Dec 2026 (DD MMM YYYY)</option>
                  <option value="DD/MM/YYYY">15/12/2026 (DD/MM/YYYY)</option>
                  <option value="YYYY-MM-DD">2026-12-15 (YYYY-MM-DD)</option>
                </select>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#F1F5F9]">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-[13px] font-medium text-[#172B3A]">
                    Allow Same-Day Walk-in Bookings
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    Enable front-desk coordinators to book open slots for the current date
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={allowSameDay}
                  onChange={(e) => setAllowSameDay(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80]"
                />
              </label>
            </div>
          </DeskSurface>

          <DeskSurface
            title="Notifications & Interface Density"
            subtitle="Customize front-desk alerts and table spacing"
            action={<Bell className="w-4 h-4 text-[#147F80]" />}
          >
            <div className="divide-y divide-[#F1F5F9] -my-2">
              <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-[13px] font-medium text-[#172B3A]">
                    Arrival & Queue Reminders
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    Surface notifications when patients are waiting or overdue
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={appointmentReminders}
                  onChange={(e) => setAppointmentReminders(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80]"
                />
              </label>

              <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-[13px] font-medium text-[#172B3A]">
                    Bed Capacity Alerts
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    Highlight urgent IP admission requests and low ward availability
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={bedCapacityAlerts}
                  onChange={(e) => setBedCapacityAlerts(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80]"
                />
              </label>

              <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-[13px] font-medium text-[#172B3A]">
                    Compact Table Rows
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    Show higher information density across directory and billing tables
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={compactTables}
                  onChange={(e) => setCompactTables(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80]"
                />
              </label>
            </div>
          </DeskSurface>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <DeskSurface
            title="Hospital Desk Profile"
            subtitle="Read-only facility details synced from Administration"
            action={<Building2 className="w-4 h-4 text-[#147F80]" />}
          >
            <dl className="space-y-3 text-[12.5px]">
              <div>
                <dt className="text-[11px] text-[#64748B]">Facility Name</dt>
                <dd className="font-semibold text-[#172B3A] mt-0.5">{settings.hospitalName}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#64748B]">Coordinator</dt>
                <dd className="font-medium text-[#172B3A] mt-0.5">
                  {currentUser?.name} · {currentUser?.title}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#64748B]">Main Reception Phone</dt>
                <dd className="font-medium text-[#172B3A] mt-0.5">{settings.phone}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#64748B]">Emergency Desk</dt>
                <dd className="font-medium text-[#DC6262] mt-0.5">{settings.emergencyPhone}</dd>
              </div>
            </dl>
          </DeskSurface>

          <DeskSurface
            title="Keyboard Shortcuts"
            action={<SlidersHorizontal className="w-4 h-4 text-[#147F80]" />}
          >
            <div className="space-y-2 text-[12px] text-[#475569]">
              <div className="flex items-center justify-between">
                <span>Global Quick Search</span>
                <kbd className="px-2 py-0.5 rounded border border-[#E5EDF1] bg-[#FAFBFC] font-mono text-[11px]">
                  Ctrl + K
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Close Modals / Menus</span>
                <kbd className="px-2 py-0.5 rounded border border-[#E5EDF1] bg-[#FAFBFC] font-mono text-[11px]">
                  Esc
                </kbd>
              </div>
            </div>
          </DeskSurface>
        </div>
      </form>
    </DeskPage>
  );
}
