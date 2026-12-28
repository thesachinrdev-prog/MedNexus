import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Bell,
  CheckCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EASE_OUT } from '../../utils/motion';

function getNotificationSection(category = '') {
  const c = category.toLowerCase();
  if (c === 'clinical' || c === 'laboratory' || c === 'pharmacy') {
    return 'Clinical & Pharmacy';
  }
  if (c === 'billing') {
    return 'Finance & Billing';
  }
  if (c === 'announcement') {
    return 'Announcements';
  }
  return 'Operations & Care';
}

/**
 * Unified role-aware Notifications menu rendered inside GlobalTopbar.
 */
export default function NotificationMenu({
  containerRef,
  isOpen,
  onToggle,
  onClose,
  role,
  roleNotifications = [],
  readNotifications = [],
  unreadCount = 0,
  unreadCriticalCount = 0,
  alertSoundEnabled = false,
  setAlertSoundEnabled,
  onMarkRead,
  onMarkAllRead,
  viewAllPath,
  onNavigate,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedSection, setSelectedSection] = useState('All');

  const sections = useMemo(() => {
    const counts = {};
    roleNotifications.forEach((n) => {
      const sec = getNotificationSection(n.category);
      counts[sec] = (counts[sec] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [roleNotifications]);

  const filteredNotifications = useMemo(() => {
    if (selectedSection === 'All') return roleNotifications;
    return roleNotifications.filter(
      (n) => getNotificationSection(n.category) === selectedSection
    );
  }, [roleNotifications, selectedSection]);

  const groupedBySection = useMemo(() => {
    const map = new Map();
    filteredNotifications.forEach((item) => {
      const sec = getNotificationSection(item.category);
      if (!map.has(sec)) map.set(sec, []);
      map.get(sec).push(item);
    });
    return Array.from(map.entries());
  }, [filteredNotifications]);

  const hasCritical = unreadCriticalCount > 0;

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`Notifications (${unreadCount} unread)`}
        className={`relative h-10 w-10 inline-flex items-center justify-center rounded-full border transition-colors duration-150 ${
          isOpen
            ? 'border-[#147F80]/40 bg-[#F0FDFA]/70 text-[#147F80]'
            : 'border-transparent hover:border-[#E5EDF1] hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172B3A]'
        }`}
      >
        <Bell className="w-[18px] h-[18px] shrink-0" strokeWidth={1.85} aria-hidden="true" />

        {unreadCount > 0 && (
          <motion.span
            key={unreadCount}
            initial={shouldReduceMotion ? false : { scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
            className={`absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold leading-none tabular-nums inline-flex items-center justify-center ring-2 ring-white ${
              hasCritical ? 'bg-[#DC5353] text-white' : 'bg-[#147F80] text-white'
            }`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Notification Centre"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? false : { opacity: 0, y: 4, scale: 0.985 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
            className="absolute right-0 mt-2 w-[320px] sm:w-[368px] max-w-[calc(100vw-24px)] bg-white rounded-xl border border-[#E5EDF1] shadow-[0_18px_42px_-12px_rgba(23,43,58,0.16)] z-50 overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-[13px] font-semibold text-[#172B3A] tracking-[-0.01em]">
                    Notification Centre
                  </h4>
                  {unreadCount > 0 && (
                    <span className="text-[11px] font-semibold text-[#147F80] bg-[#E6F4F3] px-1.5 py-0.5 rounded-full tabular-nums">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  {hasCritical
                    ? `${unreadCriticalCount} critical alert${unreadCriticalCount > 1 ? 's' : ''} requiring review`
                    : unreadCount > 0
                    ? 'Operational updates and clinical queue alerts'
                    : 'All notifications reviewed'}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {setAlertSoundEnabled && (
                  <button
                    type="button"
                    onClick={() => setAlertSoundEnabled((s) => !s)}
                    title={
                      alertSoundEnabled
                        ? 'Mute critical alert chime'
                        : 'Enable critical alert chime'
                    }
                    aria-label="Toggle notification sound"
                    className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors duration-150 ${
                      alertSoundEnabled
                        ? 'bg-[#F0FDFA] border-[#147F80]/30 text-[#147F80]'
                        : 'bg-white border-[#E5EDF1] text-[#64748B] hover:text-[#172B3A]'
                    }`}
                  >
                    {alertSoundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onMarkAllRead?.(roleNotifications.map((n) => n.id))}
                    className="h-7 px-2 rounded-md border border-[#E5EDF1] bg-white hover:border-[#147F80]/40 text-[11px] font-medium text-[#147F80] inline-flex items-center gap-1 transition-colors duration-150"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark read
                  </button>
                )}
              </div>
            </div>

            {sections.length > 1 && (
              <div className="px-3 py-2 border-b border-[#E5EDF1] bg-white flex items-center gap-1 overflow-x-auto sidebar-scroll">
                <button
                  type="button"
                  onClick={() => setSelectedSection('All')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors duration-150 ${
                    selectedSection === 'All'
                      ? 'bg-[#172B3A] text-white'
                      : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#FAFBFC]'
                  }`}
                >
                  All ({roleNotifications.length})
                </button>
                {sections.map((sec) => (
                  <button
                    key={sec.name}
                    type="button"
                    onClick={() => setSelectedSection(sec.name)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors duration-150 ${
                      selectedSection === sec.name
                        ? 'bg-[#147F80] text-white'
                        : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#FAFBFC]'
                    }`}
                  >
                    {sec.name} ({sec.count})
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[340px] overflow-y-auto divide-y divide-[#F1F5F7]">
              {groupedBySection.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-[13px] font-medium text-[#172B3A]">
                    No active notifications
                  </p>
                  <p className="text-[11.5px] text-[#64748B] mt-1">
                    All operational alerts and updates are clear.
                  </p>
                </div>
              ) : (
                groupedBySection.map(([sectionName, items]) => (
                  <div key={sectionName}>
                    <div className="px-4 py-1.5 bg-[#FAFBFC] border-b border-[#F1F5F7] flex items-center justify-between">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                        {sectionName}
                      </span>
                      <span className="text-[10.5px] text-[#94A3B8] tabular-nums">
                        {items.length}
                      </span>
                    </div>

                    <div className="divide-y divide-[#F1F5F7]">
                      {items.map((n) => {
                        const isRead = readNotifications.includes(n.id);
                        const targetPath =
                          role === 'admin' && !n.link.startsWith('/admin')
                            ? `/admin${n.link}`
                            : n.link;
                        const accentBar =
                          n.severity === 'critical'
                            ? 'border-l-[#DC5353]'
                            : n.severity === 'warning'
                            ? 'border-l-[#E5A329]'
                            : 'border-l-[#147F80]';

                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              onMarkRead?.(n.id);
                              onNavigate(targetPath);
                              onClose();
                            }}
                            className={`group w-full px-4 py-3 text-left border-l-2 transition-colors duration-150 flex items-start gap-2.5 ${accentBar} ${
                              n.severity === 'critical' && !isRead
                                ? 'bg-[#FEF2F2]/45 hover:bg-[#FEF2F2]/75'
                                : 'hover:bg-[#FAFBFC]'
                            } ${isRead ? 'opacity-65' : ''}`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                isRead
                                  ? 'bg-[#CBD5E1]'
                                  : n.severity === 'critical'
                                  ? 'bg-[#DC5353]'
                                  : n.severity === 'warning'
                                  ? 'bg-[#E5A329]'
                                  : 'bg-[#147F80]'
                              }`}
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[12.5px] font-semibold text-[#172B3A] truncate">
                                  {n.title}
                                </p>
                                <span className="text-[10.5px] text-[#94A3B8] shrink-0">
                                  {n.timestamp || n.category}
                                </span>
                              </div>
                              <p className="text-[11.5px] text-[#64748B] mt-0.5 line-clamp-2 leading-relaxed">
                                {n.description}
                              </p>
                            </div>

                            <ArrowUpRight className="w-3.5 h-3.5 text-[#94A3B8] opacity-0 group-hover:opacity-100 group-hover:text-[#147F80] transition-opacity shrink-0 mt-1" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {viewAllPath && (
              <div className="px-4 py-2.5 border-t border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
                <span className="text-[11px] text-[#64748B]">
                  Showing {filteredNotifications.length} item{filteredNotifications.length === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate(viewAllPath);
                  }}
                  className="text-[12px] font-semibold text-[#147F80] hover:text-[#0F6B6C] transition-colors inline-flex items-center gap-1"
                >
                  Open Notifications Workspace
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
