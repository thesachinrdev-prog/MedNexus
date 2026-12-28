import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  Clock,
  Stethoscope,
  Check,
  Play,
  CheckCircle2,
  MoreHorizontal,
  Eye,
  UserPlus,
  AlertTriangle,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import Badge from '../../../../components/common/Badge';
import { PRIORITY_META } from './alertConstants';
import { formatTimeAgo } from './alertHelpers';
import { popoverMotion } from '../../../../utils/motion';

/**
 * Single prioritized alert row inside the Clinical Alert Queue.
 * Clicking the row inspects details WITHOUT auto-acknowledging.
 */
export default function AlertQueueItem({
  alert,
  isSelected,
  onSelect,
  onAcknowledge,
  onStartReview,
  onAssignDoctor,
  onEscalate,
  onResolve,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const isResolved = alert.status === 'RESOLVED';
  const isEscalated = alert.status === 'ESCALATED';
  const meta = PRIORITY_META[alert.priority] || PRIORITY_META.HIGH;
  const barCls = isResolved ? 'bg-[#16A37A]' : meta.barCls;
  const rowBg = isResolved
    ? 'bg-[#FAFCFD] opacity-80 hover:opacity-100'
    : alert.priority === 'CRITICAL'
    ? 'bg-[#FEF2F2]/35 hover:bg-[#FEF2F2]/70'
    : isEscalated
    ? 'bg-[#FEF2F2]/25 hover:bg-[#FEF2F2]/55'
    : 'bg-white hover:bg-[#FAFCFD]';

  return (
    <div
      onClick={() => onSelect(alert)}
      className={`group relative px-4 sm:px-5 py-4 transition-colors cursor-pointer grid grid-cols-1 xl:grid-cols-12 xl:items-center gap-3.5 ${rowBg} ${
        isSelected ? 'ring-2 ring-inset ring-[#147F80]/50 bg-[#F0FDFA]/40' : ''
      }`}
    >
      {/* Left Severity Indicator */}
      <span className={`absolute inset-y-0 left-0 w-[3.5px] ${barCls}`} />

      {/* 1. Patient Identity (4 cols) */}
      <div className="xl:col-span-4 flex items-start sm:items-center gap-3 min-w-0">
        <Avatar name={alert.patientName} src={alert.patientPhoto} size="md" />
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[13.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate">
              {alert.patientName}
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-[#147F80] bg-[#F0FDFA] border border-[#CCFBF1] px-1.5 py-0.2 rounded">
              {alert.patientId}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#64748B]">
            <span className="tabular-nums">
              {alert.patientAge ?? '—'} yrs · {alert.patientGender || '—'}
            </span>
            <span className="text-[#CBD5E1]">&middot;</span>
            <span className="font-medium text-[#334758] truncate">{alert.wardBed}</span>
          </div>
        </div>
      </div>

      {/* 2. Clinical Information (4 cols) */}
      <div className="xl:col-span-4 min-w-0 space-y-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge status={alert.priority} className="text-[10px] px-2 py-0" />
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#64748B]">
            {alert.category}
          </span>
          {alert.isOverdue && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] px-1.5 py-0 rounded">
              +{alert.overdueMinutes}m overdue
            </span>
          )}
        </div>

        <p className="text-[13px] font-semibold text-[#172B3A] truncate">{alert.title}</p>
        <p className="text-[11.5px] text-[#64748B] truncate">{alert.description}</p>
      </div>

      {/* 3. Response Information & Contextual Actions (4 cols) */}
      <div className="xl:col-span-4 flex flex-col sm:flex-row xl:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge status={alert.status} />
            {alert.escalationLevel > 0 && alert.status !== 'RESOLVED' && (
              <span className="font-mono text-[10px] font-semibold text-[#B91C1C]">
                L{alert.escalationLevel}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] tabular-nums">
              <Clock className="w-3 h-3 text-[#94A3B8]" />
              {formatTimeAgo(alert.createdAt)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#64748B] truncate">
            <span className="inline-flex items-center gap-1 font-medium text-[#172B3A] truncate">
              <Stethoscope className="w-3 h-3 text-[#147F80] shrink-0" />
              {alert.doctorName}
            </span>
            {alert.acknowledgedAt && (
              <span className="text-[#16A37A] truncate hidden sm:inline">
                · Ack {dayjs(alert.acknowledgedAt).format('hh:mm A')}
              </span>
            )}
          </div>
        </div>

        {/* Contextual Action Controls */}
        <div
          className="flex items-center gap-1.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {(alert.status === 'NEW' || alert.status === 'ESCALATED') && onAcknowledge && (
            <button
              type="button"
              onClick={() => onAcknowledge(alert)}
              className="h-7 px-2.5 rounded-md bg-[#172B3A] hover:bg-[#102630] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
            >
              <Check className="w-3 h-3 text-[#5EEAD4]" />
              Acknowledge
            </button>
          )}

          {alert.status === 'ACKNOWLEDGED' && onStartReview && (
            <button
              type="button"
              onClick={() => onStartReview(alert)}
              className="h-7 px-2.5 rounded-md bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
            >
              <Play className="w-3 h-3" />
              Start Review
            </button>
          )}

          {alert.status === 'IN PROGRESS' && onResolve && (
            <button
              type="button"
              onClick={() => onResolve(alert)}
              className="h-7 px-2.5 rounded-md bg-[#16A37A] hover:bg-[#15803D] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
            >
              <CheckCircle2 className="w-3 h-3" />
              Resolve
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelect(alert)}
            className="h-7 px-2.5 rounded-md border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[11px] font-medium text-[#172B3A] hover:text-[#147F80] inline-flex items-center gap-1 transition-colors"
            title="Inspect Alert Details"
          >
            <Eye className="w-3 h-3" />
            <span className="hidden sm:inline">Details</span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-[#E5EDF1] bg-white hover:bg-[#F7F9FA] text-[#64748B]"
              title="More Alert Actions"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  {...popoverMotion}
                  className="absolute right-0 top-8 w-48 rounded-xl border border-[#E5EDF1] bg-white shadow-[0_14px_34px_-10px_rgba(23,43,58,0.18)] z-40 p-1 text-left"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelect(alert);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F7F9FA] rounded-lg"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#147F80]" />
                    Inspect &amp; Context
                  </button>

                  {!isResolved && onAssignDoctor && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onAssignDoctor(alert);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#172B3A] hover:bg-[#F7F9FA] rounded-lg"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#4285C5]" />
                      Assign Physician
                    </button>
                  )}

                  {!isResolved && onEscalate && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEscalate(alert);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Escalate Alert
                    </button>
                  )}

                  {!isResolved && onResolve && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onResolve(alert);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-[#16A37A] hover:bg-[#ECFDF5] rounded-lg"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolve Alert
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
