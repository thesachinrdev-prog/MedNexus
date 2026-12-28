import React, { useMemo } from 'react';
import Avatar from '../../../../components/common/Avatar';

/**
 * Calm, Authoritative Account Security Centre (Section 12).
 * Presents 2FA adoption, missing MFA gaps, failed login tracking, and resets
 * using refined typography and hairline separators without alarmist alert cards.
 */
export default function IamSecurityTab({
  userAccounts = [],
  iamAuditLogs = [],
  onEnable2FA,
  onForceReset,
  onSuspendAccount,
  onOpenUserProfile,
  onOpenAuditTab,
}) {
  const security = useMemo(() => {
    const total = Math.max(1, userAccounts.length);
    const mfaEnabled = userAccounts.filter((u) => u.mfaEnabled).length;
    const adoptionPct = Math.round((mfaEnabled / total) * 100);
    const without2fa = userAccounts.filter((u) => !u.mfaEnabled);
    const suspended = userAccounts.filter((u) => u.status === 'Suspended');
    const pendingResets = userAccounts.filter((u) => u.passwordResetRequired);
    const failedLoginsTotal = userAccounts.reduce(
      (sum, u) => sum + (Number(u.failedLoginAttempts) || 0),
      0
    );
    const flaggedUsers = userAccounts.filter(
      (u) =>
        (Number(u.failedLoginAttempts) || 0) > 0 ||
        u.passwordResetRequired ||
        u.status === 'Suspended'
    );
    return {
      adoptionPct,
      without2fa,
      suspended,
      pendingResets,
      failedLoginsTotal,
      flaggedUsers,
    };
  }, [userAccounts]);

  const securityEvents = useMemo(
    () =>
      iamAuditLogs
        .filter(
          (e) =>
            e.status === 'Warning' ||
            e.status === 'Blocked' ||
            e.category === 'Password & 2FA' ||
            e.category === 'Authentication'
        )
        .slice(0, 6),
    [iamAuditLogs]
  );

  return (
    <div className="space-y-8 pt-2">
      {/* Horizontal Security Summary Strip */}
      <section aria-label="Security Summary Metrics" className="border-y border-[#E5EDF1] bg-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#EEF2F5]">
          <div className="px-5 py-5 flex flex-col justify-between gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Two-Factor Security
            </span>
            <p className="font-display text-[32px] font-bold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
              {security.adoptionPct}%
            </p>
            <div className="space-y-1.5">
              <div className="w-full h-1 bg-[#F1F5F7] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#147F80] transition-all duration-300"
                  style={{ width: `${security.adoptionPct}%` }}
                />
              </div>
              <p className="text-[12px] text-[#64748B]">
                {userAccounts.length - security.without2fa.length} of {userAccounts.length} protected
              </p>
            </div>
          </div>

          <div className="px-5 py-5 flex flex-col justify-between gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Missing Two-Factor
            </span>
            <p className="font-display text-[32px] font-bold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
              {security.without2fa.length}
            </p>
            <p className="text-[12px] text-[#64748B]">Accounts needing extra sign-in setup</p>
          </div>

          <div className="px-5 py-5 flex flex-col justify-between gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Suspended Accounts
            </span>
            <p className="font-display text-[32px] font-bold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
              {security.suspended.length}
            </p>
            <p className="text-[12px] text-[#64748B]">Sign-in temporarily restricted</p>
          </div>

          <div className="px-5 py-5 flex flex-col justify-between gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Failed Login Attempts
            </span>
            <p className="font-display text-[32px] font-bold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
              {security.failedLoginsTotal}
            </p>
            <p className="text-[12px] text-[#64748B]">Blocked unsuccessful login attempts</p>
          </div>

          <div className="px-5 py-5 flex flex-col justify-between gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Password Resets Pending
            </span>
            <p className="font-display text-[32px] font-bold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums">
              {security.pendingResets.length}
            </p>
            <p className="text-[12px] text-[#64748B]">Accounts awaiting password rotation</p>
          </div>
        </div>
      </section>

      {/* Two-Column Calm Security Administration */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Accounts Without 2FA */}
        <section className="xl:col-span-6 space-y-3">
          <div className="pb-3 border-b border-[#E5EDF1]">
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A]">
              Accounts Without Two-Factor Authentication
            </h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Review staff seats lacking 2FA verification and enforce policy compliance
            </p>
          </div>

          {security.without2fa.length === 0 ? (
            <p className="py-6 text-[13px] text-[#16A37A] font-medium">
              All provisioned accounts currently enforce two-factor authentication.
            </p>
          ) : (
            <div className="divide-y divide-[#EEF2F5]">
              {security.without2fa.map((u) => (
                <div
                  key={u.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile(u)}
                    className="flex items-center gap-3 min-w-0 text-left group"
                  >
                    <Avatar name={u.name} src={u.avatar} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#172B3A] group-hover:text-[#147F80] transition-colors truncate">
                        {u.name}
                      </p>
                      <p className="text-[12px] text-[#64748B] truncate">
                        {u.role} &middot; {u.department}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onEnable2FA(u.id)}
                    className="h-8 px-3 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#147F80] text-[12px] font-medium text-[#147F80] transition-colors shrink-0"
                  >
                    Enable 2FA
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Flagged Logins + Recent Security Activity */}
        <div className="xl:col-span-6 space-y-8">
          <section className="space-y-3">
            <div className="pb-3 border-b border-[#E5EDF1] flex items-end justify-between gap-2">
              <div>
                <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                  Credential Hygiene &amp; Suspicious Sessions
                </h2>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Accounts with failed logins, pending password resets, or holds
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAuditTab}
                className="text-[12.5px] font-medium text-[#147F80] hover:text-[#0F6566]"
              >
                Review Audit &rarr;
              </button>
            </div>

            <div className="divide-y divide-[#EEF2F5]">
              {security.flaggedUsers.map((u) => (
                <div
                  key={u.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile(u)}
                    className="min-w-0 text-left group"
                  >
                    <p className="text-[14px] font-medium text-[#172B3A] group-hover:text-[#147F80]">
                      {u.name}{' '}
                      <span className="font-mono text-[11.5px] text-[#94A3B8]">({u.id})</span>
                    </p>
                    <p className="text-[12px] text-[#64748B] mt-0.5">
                      {u.status === 'Suspended'
                        ? 'Account suspended'
                        : u.passwordResetRequired
                        ? 'Password reset required'
                        : 'Active credential'}
                      {u.failedLoginAttempts > 0 &&
                        ` · ${u.failedLoginAttempts} failed attempt(s)`}
                    </p>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onForceReset(u)}
                      className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:bg-[#FAFBFC] text-[12px] font-medium text-[#172B3A]"
                    >
                      Force Reset
                    </button>
                    {u.status === 'Active' && (
                      <button
                        type="button"
                        onClick={() => onSuspendAccount(u)}
                        className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-white hover:border-[#DC5353] text-[12px] font-medium text-[#DC5353]"
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="pb-2.5 border-b border-[#E5EDF1]">
              <h3 className="text-[15px] font-semibold text-[#172B3A]">
                Recent Security Events
              </h3>
            </div>
            <div className="divide-y divide-[#EEF2F5]">
              {securityEvents.map((evt) => (
                <div key={evt.id} className="py-2.5 flex items-start justify-between gap-4 text-[12.5px]">
                  <div className="min-w-0">
                    <p className="font-medium text-[#172B3A]">
                      {evt.activity}{' '}
                      <span className="font-normal text-[#64748B]">· {evt.affectedAccount}</span>
                    </p>
                    <p className="text-[12px] text-[#64748B] truncate mt-0.5">{evt.details}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                    {evt.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
