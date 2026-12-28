import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  MailCheck,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  UserCog,
  UserPlus,
} from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import AnimatedCounter from '../../../../components/common/AnimatedCounter';
import Button from '../../../../components/common/Button';
import { AdminDrawer } from '../AdminUI';
import { EASE_OUT } from '../../../../utils/motion';
import { formatDate } from '../../../../utils/formatters';

function getEventPresentation(evt) {
  const act = String(evt.activity || '').toLowerCase();
  const cat = String(evt.category || '').toLowerCase();

  if (act.includes('suspend')) {
    return {
      title: 'ACCOUNT SUSPENDED',
      icon: ShieldAlert,
      iconCls: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]',
      resultLabel: 'Restricted',
      resultDot: 'bg-[#E5A329]',
      summary: 'Account temporarily suspended after repeated unsuccessful login attempts.',
    };
  }
  if (act.includes('failed')) {
    return {
      title: 'FAILED LOGIN',
      icon: Lock,
      iconCls: 'text-[#DC5353] bg-[#FEF2F2] border-[#FECACA]',
      resultLabel: 'Blocked',
      resultDot: 'bg-[#DC5353]',
      summary: 'Multiple invalid sign-in attempts blocked by account protection.',
    };
  }
  if (act.includes('activated')) {
    return {
      title: 'ACCOUNT ACTIVATED',
      icon: UserCheck,
      iconCls: 'text-[#16A37A] bg-[#F0FDF4] border-[#BBF7D0]',
      resultLabel: 'Activated',
      resultDot: 'bg-[#16A37A]',
      summary: 'Staff invitation completed and portal sign-in access enabled.',
    };
  }
  if (act.includes('provision') || act.includes('created')) {
    return {
      title: 'ACCOUNT CREATED',
      icon: UserPlus,
      iconCls: 'text-[#147F80] bg-[#F0FDFA] border-[#99F6E4]',
      resultLabel: 'Completed',
      resultDot: 'bg-[#16A37A]',
      summary: 'New hospital staff account created with department access and protection.',
    };
  }
  if (act.includes('permission')) {
    return {
      title: 'PERMISSION UPDATED',
      icon: SlidersHorizontal,
      iconCls: 'text-[#147F80] bg-[#F0FDFA] border-[#99F6E4]',
      resultLabel: 'Updated',
      resultDot: 'bg-[#147F80]',
      summary: 'Module viewing or approval permissions updated for this hospital role.',
    };
  }
  if (act.includes('role') || cat.includes('role')) {
    return {
      title: 'ROLE CHANGED',
      icon: UserCog,
      iconCls: 'text-[#172B3A] bg-[#F1F5F7] border-[#E2E8F0]',
      resultLabel: 'Updated',
      resultDot: 'bg-[#147F80]',
      summary: 'Assigned role responsibilities or department privileges adjusted.',
    };
  }
  if (act.includes('2fa') || act.includes('password')) {
    return {
      title: act.includes('password') ? 'PASSWORD SECURITY' : 'TWO-FACTOR UPDATED',
      icon: KeyRound,
      iconCls: 'text-[#172B3A] bg-[#F1F5F7] border-[#E2E8F0]',
      resultLabel: evt.status === 'Warning' ? 'Review' : 'Updated',
      resultDot: evt.status === 'Warning' ? 'bg-[#E5A329]' : 'bg-[#16A37A]',
      summary: act.includes('password')
        ? 'Account password rotation or reset action recorded.'
        : 'Two-factor login protection setting updated for account.',
    };
  }
  return {
    title: String(evt.activity || 'ACCOUNT ACTIVITY').toUpperCase(),
    icon: ShieldCheck,
    iconCls: 'text-[#147F80] bg-[#F0FDFA] border-[#99F6E4]',
    resultLabel: evt.status || 'Completed',
    resultDot: evt.status === 'Warning' ? 'bg-[#E5A329]' : 'bg-[#16A37A]',
    summary: evt.details || 'Account security event recorded in MedNexus access log.',
  };
}

function cleanAccountName(affected = '') {
  return String(affected).replace(/\s*\([^)]*\)\s*$/, '').trim() || affected;
}

function formatReadableEventDate(evt) {
  const raw = evt.date || String(evt.timestamp || '').slice(0, 10);
  const parsed = dayjs(raw);
  return parsed.isValid() ? parsed.format('D MMMM YYYY') : raw || 'Recent';
}

/**
 * Redesigned Users & Roles Overview (Sections 03, 04, 05, 06, 07, 08 & 09).
 * Replaces dense card clutter with:
 * - Refined 5-Metric Summary Strip with human-friendly counts & context
 * - Balanced 2-Column Main Layout: Account Activity Overview (with Activity Details Drawer) + Actionable Accounts Requiring Attention
 * - Open Lower Band: Pending Staff Invitations + Hospital Role Distribution
 */
export default function IamOverviewTab({
  userAccounts = [],
  roles = [],
  userInvitations = [],
  iamAuditLogs = [],
  onOpenTab,
  onFilterAccounts,
  onOpenUserProfile,
  onEnable2FA,
  onReactivateUser,
  onResetPassword,
  onResendInvite,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedActivity, setSelectedActivity] = useState(null);

  const metrics = useMemo(() => {
    const total = userAccounts.length;
    const active = userAccounts.filter((u) => u.status === 'Active').length;
    const suspended = userAccounts.filter((u) => u.status === 'Suspended').length;
    const pendingInvites = userInvitations.filter((i) => i.status === 'Pending').length;
    const mfaEnabled = userAccounts.filter((u) => u.mfaEnabled).length;
    const mfaPct = total > 0 ? Math.round((mfaEnabled / total) * 100) : 0;
    return { total, active, suspended, pendingInvites, mfaEnabled, mfaPct };
  }, [userAccounts, userInvitations]);

  const activitySummary = useMemo(() => {
    const created = iamAuditLogs.filter(
      (l) =>
        String(l.activity).toLowerCase().includes('provision') ||
        String(l.activity).toLowerCase().includes('created')
    ).length;
    const activated = iamAuditLogs.filter((l) =>
      String(l.activity).toLowerCase().includes('activated')
    ).length;
    const roleChanges = iamAuditLogs.filter(
      (l) =>
        String(l.activity).toLowerCase().includes('role') ||
        String(l.activity).toLowerCase().includes('permission')
    ).length;
    const suspensions = iamAuditLogs.filter((l) =>
      String(l.activity).toLowerCase().includes('suspend')
    ).length;
    return { created, activated, roleChanges, suspensions };
  }, [iamAuditLogs]);

  const attentionQueue = useMemo(() => {
    const items = [];

    userAccounts.forEach((u) => {
      if (u.status === 'Suspended') {
        items.push({
          key: `susp-${u.id}`,
          type: 'suspended',
          priority: 0,
          user: u,
          name: u.name,
          subtitle: `${u.role} · ${u.department}`,
          issue: 'Account temporarily suspended following unsuccessful sign-ins.',
          dotCls: 'bg-[#DC5353]',
          actionLabel: 'Reactivate Account',
          onAction: () => onReactivateUser?.(u),
          onInspect: () => onOpenUserProfile(u),
        });
        return;
      }

      if (!u.mfaEnabled) {
        items.push({
          key: `mfa-${u.id}`,
          type: 'mfa',
          priority: 1,
          user: u,
          name: u.name,
          subtitle: `${u.role} · ${u.department}`,
          issue: 'Two-factor authentication is disabled.',
          dotCls: 'bg-[#E5A329]',
          actionLabel: 'Enable 2FA',
          onAction: () => onEnable2FA?.(u.id),
          onInspect: () => onOpenUserProfile(u),
        });
        return;
      }

      if (u.passwordResetRequired) {
        items.push({
          key: `pwd-${u.id}`,
          type: 'password',
          priority: 2,
          user: u,
          name: u.name,
          subtitle: `${u.role} · ${u.department}`,
          issue: 'Mandatory password reset is required.',
          dotCls: 'bg-[#E5A329]',
          actionLabel: 'Reset Password',
          onAction: () => onResetPassword?.(u),
          onInspect: () => onOpenUserProfile(u),
        });
        return;
      }

      if (Number(u.failedLoginAttempts) > 0) {
        items.push({
          key: `login-${u.id}`,
          type: 'login',
          priority: 3,
          user: u,
          name: u.name,
          subtitle: `${u.role} · ${u.department}`,
          issue: `Unusual login activity (${u.failedLoginAttempts} failed attempt${
            u.failedLoginAttempts === 1 ? '' : 's'
          }).`,
          dotCls: 'bg-[#E5A329]',
          actionLabel: 'Review Account',
          onAction: () => onOpenUserProfile(u),
          onInspect: () => onOpenUserProfile(u),
        });
      }
    });

    userInvitations
      .filter((inv) => inv.status === 'Pending')
      .forEach((inv) => {
        items.push({
          key: `inv-${inv.id}`,
          type: 'invite',
          priority: 4,
          invitation: inv,
          name: inv.name,
          subtitle: `${inv.role} · ${inv.department}`,
          issue: 'Pending staff invitation has not been accepted yet.',
          dotCls: 'bg-[#4285C5]',
          actionLabel: 'Resend Invite',
          onAction: () => onResendInvite?.(inv.id),
          onInspect: () =>
            onFilterAccounts({ status: 'All', mfa: 'All', view: 'invitations' }),
        });
      });

    return items.sort((a, b) => a.priority - b.priority);
  }, [
    userAccounts,
    userInvitations,
    onEnable2FA,
    onReactivateUser,
    onResetPassword,
    onResendInvite,
    onOpenUserProfile,
    onFilterAccounts,
  ]);

  const roleCounts = useMemo(
    () =>
      roles.map((r) => ({
        id: r.id,
        name: r.name,
        scope: r.departmentScope,
        userCount: userAccounts.filter((u) => u.role === r.name).length,
      })),
    [roles, userAccounts]
  );

  const pendingInvitations = useMemo(
    () => userInvitations.filter((i) => i.status === 'Pending'),
    [userInvitations]
  );

  const summaryItems = [
    {
      id: 'total',
      label: 'TOTAL ACCOUNTS',
      value: metrics.total,
      isPercent: false,
      description: 'All registered hospital accounts across every department.',
      dot: 'bg-[#172B3A]',
      onClick: () => onFilterAccounts({ status: 'All', mfa: 'All', view: 'accounts' }),
    },
    {
      id: 'active',
      label: 'ACTIVE ACCOUNTS',
      value: metrics.active,
      isPercent: false,
      description: 'Currently enabled accounts allowed to sign in.',
      dot: 'bg-[#16A37A]',
      onClick: () => onFilterAccounts({ status: 'Active', mfa: 'All', view: 'accounts' }),
    },
    {
      id: 'suspended',
      label: 'SUSPENDED ACCOUNTS',
      value: metrics.suspended,
      isPercent: false,
      description:
        metrics.suspended > 0
          ? 'Accounts temporarily restricted from hospital access.'
          : 'No accounts are currently suspended.',
      dot: metrics.suspended > 0 ? 'bg-[#D97706]' : 'bg-[#CBD5E1]',
      onClick: () => onFilterAccounts({ status: 'Suspended', mfa: 'All', view: 'accounts' }),
    },
    {
      id: 'invites',
      label: 'PENDING INVITATIONS',
      value: metrics.pendingInvites,
      isPercent: false,
      description: 'Staff members who have not accepted their invitations.',
      dot: metrics.pendingInvites > 0 ? 'bg-[#4285C5]' : 'bg-[#CBD5E1]',
      onClick: () => onFilterAccounts({ status: 'All', mfa: 'All', view: 'invitations' }),
    },
    {
      id: 'mfa',
      label: 'TWO-FACTOR SECURITY',
      value: metrics.mfaPct,
      isPercent: true,
      description: `${metrics.mfaEnabled} of ${metrics.total} accounts have additional login protection.`,
      dot: metrics.mfaPct >= 80 ? 'bg-[#16A37A]' : 'bg-[#147F80]',
      onClick: () => onOpenTab('security'),
    },
  ];

  const selectedEvtMeta = selectedActivity ? getEventPresentation(selectedActivity) : null;

  return (
    <div className="space-y-9 pt-2">
      {/* ACCOUNT SUMMARY — Clean Editorial Strip (Section 03) */}
      <motion.section
        aria-label="Account Summary Statistics"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
        className="border-y border-[#E5EDF1] bg-white"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#EEF2F5]">
          {summaryItems.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={item.onClick}
              whileHover={shouldReduceMotion ? undefined : { backgroundColor: '#FAFBFC' }}
              transition={{ duration: 0.15 }}
              className="px-5 py-5 text-left flex flex-col justify-between gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147F80]/30"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                  {item.label}
                </span>
                <span className={`w-2 h-2 rounded-full shrink-0 ${item.dot}`} />
              </div>

              <p className="font-display text-[34px] font-bold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
                <AnimatedCounter value={item.value} duration={0.35} />
                {item.isPercent ? '%' : ''}
              </p>

              <p className="text-[12.5px] text-[#64748B] leading-snug">
                {item.description}
              </p>
            </motion.button>
          ))}
        </div>
      </motion.section>

      {/* MAIN CONTENT — Balanced 6 + 6 Two-Column Workspace (Sections 04, 05 & 06) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT COLUMN (6 cols): ACCOUNT ACTIVITY OVERVIEW */}
        <section aria-label="Account Activity Overview" className="lg:col-span-6 space-y-4">
          <div className="pb-3 border-b border-[#E5EDF1] flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                Account Activity Overview
              </h2>
              <p className="text-[12.5px] text-[#64748B] mt-1 tabular-nums">
                <strong className="font-medium text-[#172B3A]">{activitySummary.created}</strong>{' '}
                created
                <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
                <strong className="font-medium text-[#172B3A]">
                  {activitySummary.activated}
                </strong>{' '}
                activated
                <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
                <strong className="font-medium text-[#172B3A]">
                  {activitySummary.roleChanges}
                </strong>{' '}
                role updates
                <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
                <strong className="font-medium text-[#172B3A]">
                  {activitySummary.suspensions}
                </strong>{' '}
                suspended
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenTab('audit')}
              className="text-[12.5px] font-medium text-[#147F80] hover:text-[#0F6566] inline-flex items-center gap-1 shrink-0"
            >
              <span>View All Activity</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#EEF2F5]">
            {iamAuditLogs.slice(0, 5).map((evt, idx) => {
              const pres = getEventPresentation(evt);
              const Icon = pres.icon;
              return (
                <motion.article
                  key={evt.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.2, delay: idx * 0.04, ease: EASE_OUT }
                  }
                  className="py-4 flex items-start gap-3.5"
                >
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${pres.iconCls}`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.85} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                        {pres.title}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#64748B]">
                        <span className={`w-1.5 h-1.5 rounded-full ${pres.resultDot}`} />
                        <span>{pres.resultLabel}</span>
                      </span>
                    </div>

                    <p className="text-[14.5px] font-semibold text-[#172B3A]">
                      {cleanAccountName(evt.affectedAccount)}
                    </p>

                    <p className="text-[13px] text-[#64748B] leading-relaxed">
                      {pres.summary}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64748B]">
                      <span>
                        Performed by:{' '}
                        <strong className="font-medium text-[#172B3A]">{evt.user}</strong>
                        <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
                        Date:{' '}
                        <span className="text-[#172B3A]">{formatReadableEventDate(evt)}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedActivity(evt)}
                        className="text-[12px] font-medium text-[#147F80] hover:underline shrink-0"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* RIGHT COLUMN (6 cols): ACCOUNTS REQUIRING ATTENTION (Section 05) */}
        <section
          aria-label="Accounts Requiring Attention"
          className="lg:col-span-6 space-y-4"
        >
          <div className="pb-3 border-b border-[#E5EDF1] flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                Accounts Requiring Attention
              </h2>
              <p className="text-[12.5px] text-[#64748B] mt-1">
                Staff accounts needing two-factor setup, reactivation, password reset, or onboarding
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenTab('security')}
              className="text-[12.5px] font-medium text-[#147F80] hover:text-[#0F6566] shrink-0"
            >
              Security Centre &rarr;
            </button>
          </div>

          {attentionQueue.length === 0 ? (
            <div className="py-10 text-center border-b border-[#EEF2F5]">
              <CheckCircle2 className="w-7 h-7 text-[#16A37A] mx-auto mb-2" />
              <p className="text-[14.5px] font-semibold text-[#172B3A]">
                All accounts comply with security policies
              </p>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Every active staff account has two-factor authentication enabled and zero holds.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEF2F5]">
              {attentionQueue.slice(0, 6).map((item, idx) => (
                <motion.div
                  key={item.key}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.2, delay: idx * 0.035, ease: EASE_OUT }
                  }
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Avatar name={item.name} src={item.user?.avatar} size="sm" />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <p className="text-[14.5px] font-semibold text-[#172B3A] truncate">
                          {item.name}
                        </p>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.dotCls}`} />
                      </div>
                      <p className="text-[12.5px] text-[#64748B]">{item.subtitle}</p>
                      <p className="text-[12.5px] text-[#172B3A]/85 pt-0.5">{item.issue}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pl-11 sm:pl-0">
                    <button
                      type="button"
                      onClick={item.onInspect}
                      className="h-8 px-2.5 rounded-md text-[12px] font-medium text-[#64748B] hover:text-[#172B3A] hover:bg-[#F1F5F7] transition-colors"
                    >
                      Review Account
                    </button>

                    <button
                      type="button"
                      onClick={item.onAction}
                      className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80] transition-colors whitespace-nowrap"
                    >
                      {item.actionLabel}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ADDITIONAL CONTENT — Pending Invitations + Role Access Distribution (Section 06) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-4 border-t border-[#E5EDF1] items-start">
        <section aria-label="Pending Staff Invitations" className="lg:col-span-6 space-y-3">
          <div className="pb-2.5 border-b border-[#E5EDF1] flex items-end justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-semibold text-[#172B3A]">
                Pending Staff Invitations
              </h3>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Staff members awaiting account activation ({pendingInvitations.length} pending)
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onFilterAccounts({ status: 'All', mfa: 'All', view: 'invitations' })
              }
              className="text-[12px] font-medium text-[#147F80] hover:text-[#0F6566]"
            >
              Manage Invitations &rarr;
            </button>
          </div>

          {pendingInvitations.length === 0 ? (
            <p className="py-4 text-[13px] text-[#64748B]">
              No staff invitations awaiting acceptance.
            </p>
          ) : (
            <div className="divide-y divide-[#EEF2F5]">
              {pendingInvitations.map((inv) => (
                <div
                  key={inv.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#172B3A] inline-flex items-center gap-1.5">
                      <MailCheck className="w-3.5 h-3.5 text-[#4285C5] shrink-0" />
                      <span>{inv.name}</span>
                    </p>
                    <p className="text-[12px] text-[#64748B]">
                      {inv.role} &middot; {inv.department} &middot; Expires {formatDate(inv.expiresAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResendInvite?.(inv.id)}
                    className="h-7 px-2.5 rounded-md border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80]"
                  >
                    Resend
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section aria-label="Role Seat Summary" className="lg:col-span-6 space-y-3">
          <div className="pb-2.5 border-b border-[#E5EDF1] flex items-end justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-semibold text-[#172B3A]">
                Role Access Summary
              </h3>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Registered accounts assigned across all {roles.length} hospital roles
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTab('roles')}
              className="text-[12px] font-medium text-[#147F80] hover:text-[#0F6566]"
            >
              Manage Roles &rarr;
            </button>
          </div>

          <div className="divide-y divide-[#EEF2F5]">
            {roleCounts.slice(0, 6).map((r) => (
              <div
                key={r.id}
                className="py-2.5 flex items-center justify-between gap-3 text-[13px]"
              >
                <div className="min-w-0">
                  <span className="font-medium text-[#172B3A]">{r.name}</span>
                  <span className="text-[12px] text-[#64748B] ml-2">{r.scope}</span>
                </div>
                <span className="font-mono text-[12.5px] font-semibold text-[#172B3A] tabular-nums shrink-0">
                  {r.userCount} {r.userCount === 1 ? 'account' : 'accounts'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Activity Details Drawer (Section 04) */}
      <AdminDrawer
        isOpen={Boolean(selectedActivity)}
        onClose={() => setSelectedActivity(null)}
        title={selectedEvtMeta ? selectedEvtMeta.title : 'Activity Details'}
        subtitle={
          selectedActivity
            ? `${selectedActivity.id} · ${selectedActivity.category}`
            : ''
        }
        footer={
          selectedActivity && (
            <div className="flex justify-end gap-2 w-full">
              <Button variant="secondary" size="sm" onClick={() => setSelectedActivity(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedActivity(null);
                  onOpenTab('audit');
                }}
              >
                Open Full Audit Logs
              </Button>
            </div>
          )
        }
      >
        {selectedActivity && selectedEvtMeta && (
          <div className="space-y-4 text-[13px]">
            <div className="pb-4 border-b border-[#E5EDF1] space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                Affected Account
              </p>
              <p className="text-[17px] font-semibold text-[#172B3A]">
                {cleanAccountName(selectedActivity.affectedAccount)}
              </p>
              <p className="text-[12.5px] text-[#64748B]">{selectedEvtMeta.summary}</p>
            </div>

            <div className="divide-y divide-[#F1F5F7]">
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-[#64748B]">What Happened</span>
                <span className="font-medium text-[#172B3A]">{selectedActivity.activity}</span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-[#64748B]">Performed By</span>
                <span className="font-medium text-[#172B3A]">
                  {selectedActivity.user} ({selectedActivity.userRole})
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-[#64748B]">Date</span>
                <span className="font-medium text-[#172B3A]">
                  {formatReadableEventDate(selectedActivity)}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-[#64748B]">Exact Timestamp</span>
                <span className="font-mono text-[12px] text-[#172B3A] tabular-nums">
                  {selectedActivity.timestamp}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-[#64748B]">Result</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#172B3A]">
                  <span className={`w-1.5 h-1.5 rounded-full ${selectedEvtMeta.resultDot}`} />
                  {selectedActivity.status}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5EDF1]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] mb-1.5">
                Full Audit Note
              </p>
              <p className="text-[13px] text-[#172B3A]/90 leading-relaxed">
                {selectedActivity.details}
              </p>
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
