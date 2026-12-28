import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Megaphone,
  CheckCheck,
  ArrowRight,
  Plus,
  Pill,
  BedDouble,
  FlaskConical,
  ReceiptIndianRupee,
  Trash2,
  ShieldAlert,
} from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import { AdminPage, AdminSurface, AdminSegmentedTabs } from '../components/AdminUI';
import { formatDate } from '../../../utils/formatters';

const CATEGORY_ICON = {
  Pharmacy: Pill,
  'IP Management': BedDouble,
  Laboratory: FlaskConical,
  Billing: ReceiptIndianRupee,
};

export default function AdminNotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    clinicalAlerts = [],
    readNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    announcements,
    createAnnouncement,
    dismissAnnouncement,
  } = useHospital();

  const unresolvedClinicalCount = useMemo(
    () => clinicalAlerts.filter((a) => a.status !== 'RESOLVED').length,
    [clinicalAlerts]
  );

  const [filter, setFilter] = useState('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    message: '',
    audience: 'All Clinical Staff',
    category: 'Operations',
    priority: 'Routine',
    pinned: false,
  });

  const filteredAlerts = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const handlePublish = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    createAnnouncement({
      ...form,
      title: form.title.trim(),
      message: form.message.trim(),
    });
    setForm({
      title: '',
      message: '',
      audience: 'All Clinical Staff',
      category: 'Operations',
      priority: 'Routine',
      pinned: false,
    });
    setComposeOpen(false);
  };

  return (
    <AdminPage>
      <PageHeader
        title="Notifications & Announcements"
        subtitle="Hospital-wide operational alerts, pharmacy restock warnings, outstanding receivables, and leadership broadcasts."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={ShieldAlert}
              onClick={() => navigate('/admin/clinical-alerts')}
            >
              Critical Care Alerts ({unresolvedClinicalCount})
            </Button>
            <Button size="sm" variant="secondary" icon={CheckCheck} onClick={markAllNotificationsRead}>
              Mark All Read
            </Button>
            <Button size="sm" icon={Plus} onClick={() => setComposeOpen(true)}>
              New Announcement
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Live Operational Alerts */}
        <div className="lg:col-span-7 space-y-4">
          <AdminSurface
            icon={Bell}
            title="Operational Alerts"
            subtitle={`${notifications.filter((n) => !readNotifications.includes(n.id)).length} unread system alerts`}
          >
            <div className="space-y-4">
              <AdminSegmentedTabs
                layoutId="admin-notif-filter"
                value={filter}
                onChange={setFilter}
                options={[
                  { id: 'all', label: 'All Alerts', count: notifications.length },
                  { id: 'Pharmacy', label: 'Pharmacy' },
                  { id: 'IP Management', label: 'Wards & IP' },
                  { id: 'Laboratory', label: 'Lab' },
                  { id: 'Billing', label: 'Payments' },
                ]}
              />

              <div className="space-y-2.5">
                {filteredAlerts.length > 0 ? (
                  filteredAlerts.map((alert) => {
                    const isRead = readNotifications.includes(alert.id);
                    const Icon = CATEGORY_ICON[alert.category] || Bell;
                    const targetPath = alert.link.startsWith('/admin') ? alert.link : `/admin${alert.link}`;
                    return (
                      <div
                        key={alert.id}
                        className={`p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                          isRead
                            ? 'bg-[#F8FAFC] border-[#E5EDF1] opacity-75'
                            : 'bg-white border-[#BFD3DC]'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                              alert.severity === 'warning'
                                ? 'bg-[#FFFBEB] text-[#E5A329] border-[#FDE68A]'
                                : 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-xs font-semibold text-[#172B3A]">{alert.title}</p>
                              <Badge status={alert.severity === 'warning' ? 'High' : 'Routine'} label={alert.category} showDot={false} />
                            </div>
                            <p className="text-xs text-[#64748B] mt-1">{alert.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {!isRead && (
                            <button
                              type="button"
                              onClick={() => markNotificationRead(alert.id)}
                              className="text-[11px] font-medium text-[#64748B] hover:text-[#172B3A]"
                            >
                              Acknowledge
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(alert.id);
                              navigate(targetPath);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F0FDFA] text-[#147F80] border border-[#CCFBF1] text-[11px] font-semibold hover:bg-[#CCFBF1]/50"
                          >
                            Resolve <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-[#64748B] text-center py-8">
                    No active alerts in this category.
                  </p>
                )}
              </div>
            </div>
          </AdminSurface>
        </div>

        {/* Hospital Announcements */}
        <div className="lg:col-span-5">
          <AdminSurface
            icon={Megaphone}
            title="Hospital Announcements"
            subtitle="Published operational bulletins across clinical & desk teams"
          >
            <div className="space-y-3">
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EDF1] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge status={ann.priority} />
                      <span className="text-[11px] font-medium text-[#147F80]">{ann.audience}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => dismissAnnouncement(ann.id)}
                      className="p-1 rounded text-[#64748B] hover:text-[#DC5353]"
                      title="Archive announcement"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="text-sm font-semibold text-[#172B3A]">{ann.title}</h4>
                  <p className="text-xs text-[#64748B] leading-relaxed">{ann.message}</p>
                  <p className="text-[11px] text-[#64748B] pt-1 border-t border-[#E5EDF1]">
                    Posted by {ann.createdBy} · {formatDate(ann.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </AdminSurface>
        </div>
      </div>

      <Modal
        isOpen={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="Publish Hospital Announcement"
        subtitle="Broadcast policy updates, roster changes, or operational notices."
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Announcement Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Monsoon Dengue Triage Protocol Active"
              required
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Target Audience</label>
              <select
                value={form.audience}
                onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
              >
                <option value="All Clinical Staff">All Clinical Staff</option>
                <option value="Doctors & Consultants">Doctors & Consultants</option>
                <option value="Nursing & Wards">Nursing & Wards</option>
                <option value="Pharmacy & Wards">Pharmacy & Wards</option>
                <option value="Front Desk Operations">Front Desk Operations</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg bg-white"
              >
                <option value="Routine">Routine</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Message *</label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="Enter detailed bulletin instructions..."
              required
              className="w-full px-3 py-2 text-sm border border-[#E5EDF1] rounded-lg focus:outline-none focus:border-[#147F80]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E5EDF1]">
            <Button variant="secondary" onClick={() => setComposeOpen(false)}>Cancel</Button>
            <Button type="submit" icon={Megaphone}>Publish Notice</Button>
          </div>
        </form>
      </Modal>
    </AdminPage>
  );
}
