import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  ChevronDown,
  Droplets,
  LogOut,
  Settings,
  UserCircle2,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import { EASE_OUT } from '../../utils/motion';

function ProfileAvatar({ profile, small = false }) {
  return (
    <div className="relative shrink-0">
      <Avatar name={profile?.name} src={profile?.avatarSrc} size={small ? 'xs' : 'sm'} />
      <span
        aria-label="Active session"
        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#36B5A3] ring-2 ring-[#173540]"
      />
    </div>
  );
}

/**
 * Shared profile identity section with expandable account controls inside AppSidebar.
 */
export default function SidebarProfile({
  profile,
  role,
  canOpenSettings = true,
  isCollapsed = false,
  isMobile = false,
  profileMenuOpen = false,
  onToggleMenu,
  onCloseMenu,
  onNavigate,
  onSwitchRole,
  onLogout,
  onTooltipEnter,
  onTooltipLeave,
  containerRef,
}) {
  const shouldReduceMotion = useReducedMotion();

  const settingsPath =
    role === 'admin'
      ? '/admin/settings'
      : role === 'receptionist'
      ? '/receptionist/settings'
      : role === 'patient'
      ? '/patient/settings'
      : null;

  const tooltipLabel = (() => {
    const sub = profile?.subtitle
      ? ` · ${profile.subtitle}`
      : profile?.badgeId
      ? ` · ${profile.badgeId}`
      : '';
    return `${profile?.name || 'Profile'}${sub}`;
  })();

  if (isCollapsed) {
    return (
      <div className="shrink-0 border-b border-white/[0.08] px-2 py-3 flex justify-center">
        <button
          type="button"
          onClick={() => {
            if (profile?.linkTo) onNavigate?.(profile.linkTo);
          }}
          onMouseEnter={(e) => onTooltipEnter?.(e, tooltipLabel)}
          onMouseLeave={() => onTooltipLeave?.()}
          onFocus={(e) => onTooltipEnter?.(e, tooltipLabel)}
          onBlur={() => onTooltipLeave?.()}
          aria-label={profile?.name || 'Account Profile'}
          className="w-10 h-10 rounded-xl bg-[#173540] border border-white/[0.08] hover:border-[#36B5A3]/70 focus-visible:ring-2 focus-visible:ring-[#36B5A3]/70 focus-visible:outline-none flex items-center justify-center transition-colors duration-150"
        >
          <ProfileAvatar profile={profile} small />
        </button>
      </div>
    );
  }

  return (
    <div
      ref={!isMobile ? containerRef : undefined}
      className="shrink-0 border-b border-white/[0.08] px-3 py-2.5"
    >
      <button
        type="button"
        onClick={onToggleMenu}
        aria-expanded={profileMenuOpen}
        className={`w-full px-2.5 py-2 rounded-xl border text-left transition-colors duration-150 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36B5A3]/70 ${
          profileMenuOpen
            ? 'bg-[#1B3E4B] border-[#36B5A3]/50'
            : 'bg-[#173540] border-white/[0.08] hover:bg-[#1B3E4B] hover:border-white/[0.14]'
        }`}
      >
        <ProfileAvatar profile={profile} />

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-[#F4F9F9] truncate leading-tight">
            {profile?.name}
          </p>

          {profile?.badgeId ? (
            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#9FB5BC]">
              <span className="font-mono font-medium text-[#7FE0D1]">
                {profile.badgeId}
              </span>
              {profile.bloodGroup && (
                <>
                  <span className="opacity-40">&bull;</span>
                  <span className="inline-flex items-center gap-0.5 font-medium text-[#E8F0F2]">
                    <Droplets className="w-2.5 h-2.5 text-[#7FE0D1]" strokeWidth={2} />
                    {profile.bloodGroup}
                  </span>
                </>
              )}
            </div>
          ) : (
            <p className="text-[11px] text-[#9FB5BC] truncate mt-0.5 leading-tight">
              {profile?.subtitle}
            </p>
          )}
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-[#9FB5BC] shrink-0 transition-transform duration-200 ${
            profileMenuOpen ? 'rotate-180 text-[#F4F9F9]' : ''
          }`}
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {profileMenuOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }
            }
            className="overflow-hidden"
          >
            <div className="mt-1.5 rounded-xl bg-[#142F3A] border border-white/[0.08] p-1.5 space-y-0.5 text-[12.5px]">
              {profile?.linkTo && (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMenu?.();
                    onNavigate?.(profile.linkTo);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md text-left text-[#E2E8F0] hover:bg-white/[0.07] hover:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-150"
                >
                  <UserCircle2 className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" strokeWidth={1.85} />
                  <span>My Profile</span>
                </button>
              )}

              {canOpenSettings && settingsPath && (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMenu?.();
                    onNavigate?.(settingsPath);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md text-left text-[#E2E8F0] hover:bg-white/[0.07] hover:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-150"
                >
                  <Settings className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" strokeWidth={1.85} />
                  <span>Settings</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onCloseMenu?.();
                  onSwitchRole?.();
                }}
                className="w-full px-2.5 py-1.5 rounded-md text-left text-[#E2E8F0] hover:bg-white/[0.07] hover:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-150"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" strokeWidth={1.85} />
                <span>Switch Workspace</span>
              </button>

              <div className="my-1 border-t border-white/[0.08]" />

              <button
                type="button"
                onClick={() => {
                  onCloseMenu?.();
                  onLogout?.();
                }}
                className="w-full px-2.5 py-1.5 rounded-md text-left text-[#FCA5A5] hover:bg-[#DC5353]/15 flex items-center gap-2 transition-colors duration-150"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
