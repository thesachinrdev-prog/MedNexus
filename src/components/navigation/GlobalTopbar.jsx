import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  ArrowLeftRight,
  Calendar,
  Clock,
  Menu,
  MoreHorizontal,
  Search,
  X,
} from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import GlobalSearch from './GlobalSearch';
import ContextualAction from './ContextualAction';
import WorkspaceSelector from './WorkspaceSelector';
import NotificationMenu from './NotificationMenu';
import UserProfileMenu from './UserProfileMenu';
import mednexusLogo from '../../assets/mednexus-logo.png';
import { EASE_OUT } from '../../utils/motion';

/**
 * Unified Enterprise Top Navigation Bar rendered across all four MedNexus workspaces
 * (Administrator Portal, Doctor Workspace, Receptionist Portal, and Patient Portal).
 * Standardized 72px height (matching SidebarBrand) with 40px controls aligned along a centered axis.
 */
export default function GlobalTopbar({
  role,
  homeRoute,
  workspaceLabel,
  breadcrumbs = [],
  dateFormat = 'DD MMM YYYY',
  onOpenMobileMenu,
  mobileSearchOpen,
  setMobileSearchOpen,
  // Search props
  searchRef,
  searchInputRef,
  searchQuery,
  setSearchQuery,
  searchFocused,
  setSearchFocused,
  searchPlaceholder,
  searchResults = [],
  searchQuickLinks = [],
  onSelectSearchResult,
  onNavigate,
  // Contextual action
  contextualAction,
  overflowActions = [],
  // Overflow menu
  overflowRef,
  overflowOpen,
  onToggleOverflow,
  onCloseOverflow,
  // Workspace Selector
  roleRef,
  roleMenuOpen,
  onToggleRoleMenu,
  onCloseRoleMenu,
  onSwitchWorkspace,
  // Notifications
  notifRef,
  notifOpen,
  onToggleNotif,
  onCloseNotif,
  roleNotifications = [],
  readNotifications = [],
  unreadCount = 0,
  unreadCriticalCount = 0,
  alertSoundEnabled = false,
  setAlertSoundEnabled,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  notificationsViewAllPath,
  // User Profile
  profileRef,
  profileOpen,
  onToggleProfile,
  onCloseProfile,
  displayName,
  fullName,
  designation,
  email,
  avatarSrc,
  badgeText,
  profileMenuItems = [],
  onLogout,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [now, setNow] = useState(() => dayjs());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(dayjs()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const currentTitle = breadcrumbs[breadcrumbs.length - 1]?.label || workspaceLabel;
  const formattedFullDate = now.format(dateFormat || 'DD MMM YYYY');
  const formattedCompactDate = now.format('DD MMM');
  const formattedTime = now.format('hh:mm A');

  const combinedOverflowActions = [
    ...(contextualAction ? [contextualAction] : []),
    ...overflowActions.filter((a) => a.id !== contextualAction?.id),
  ];

  return (
    <header className="shrink-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5EDF1] sticky top-0 md:static no-print">
      <div className="h-[72px] px-4 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4 min-w-0">
        {/* LEFT SECTION: Mobile Trigger + Structured Workspace Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 overflow-hidden">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-full border border-transparent hover:border-[#E5EDF1] hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172B3A] transition-colors duration-150 shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" strokeWidth={1.85} />
          </button>

          {/* Compact Mobile Header Identification */}
          <div className="md:hidden flex items-center gap-2 min-w-0">
            <Link to={homeRoute} className="shrink-0">
              <img
                src={mednexusLogo}
                alt="MedNexus"
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-[#E5EDF1]"
              />
            </Link>
            <span className="text-[14px] font-semibold tracking-[-0.015em] text-[#172B3A] truncate">
              {currentTitle}
            </span>
          </div>

          <Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>

        {/* CENTER SECTION: Global Search + Live Date/Time Context + Contextual Role Action */}
        <div className="hidden sm:flex items-center justify-center gap-2 shrink-0">
          <GlobalSearch
            searchRef={searchRef}
            searchInputRef={searchInputRef}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchFocused={searchFocused}
            setSearchFocused={setSearchFocused}
            searchPlaceholder={searchPlaceholder}
            searchResults={searchResults}
            quickLinks={searchQuickLinks}
            onSelectResult={onSelectSearchResult}
            onNavigate={onNavigate}
          />

          <div
            title={`${formattedFullDate} · ${formattedTime}`}
            className="hidden xl:inline-flex items-center gap-2 h-10 px-3 rounded-full bg-[#F8FAFC] border border-[#E5EDF1] text-[12px] font-medium text-[#64748B] whitespace-nowrap tabular-nums shrink-0"
          >
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-[14px] h-[14px] text-[#147F80] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span className="2xl:hidden">{formattedCompactDate}</span>
              <span className="hidden 2xl:inline">{formattedFullDate}</span>
            </span>
            <span aria-hidden="true" className="hidden 2xl:inline-block w-px h-3.5 bg-[#DCE5EA]" />
            <span className="hidden 2xl:inline-flex items-center gap-1 text-[#475569]">
              <Clock className="w-[13px] h-[13px] text-[#147F80] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              {formattedTime}
            </span>
          </div>

          <ContextualAction
            action={contextualAction}
            onNavigate={onNavigate}
          />
        </div>

        {/* Subtle Hairline Divider separating Utility Controls & Account Controls */}
        <span aria-hidden="true" className="hidden lg:block w-px h-6 bg-[#E5EDF1] shrink-0" />

        {/* RIGHT SECTION: Workspace Selector + Overflow (< xl) + Notifications + Profile */}
        <div className="flex items-center justify-end gap-1 sm:gap-1.5 lg:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            className="sm:hidden h-10 w-10 inline-flex items-center justify-center rounded-full border border-transparent hover:border-[#E5EDF1] hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172B3A] transition-colors duration-150 shrink-0"
            aria-label="Toggle search"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.85} />
          </button>

          <WorkspaceSelector
            containerRef={roleRef}
            isOpen={roleMenuOpen}
            onToggle={onToggleRoleMenu}
            onClose={onCloseRoleMenu}
            onSwitchWorkspace={onSwitchWorkspace}
          />

          {/* Compact Secondary Overflow Menu (< xl) */}
          <div ref={overflowRef} className="relative xl:hidden shrink-0">
            <button
              type="button"
              onClick={onToggleOverflow}
              aria-haspopup="menu"
              aria-expanded={overflowOpen}
              aria-label="More navigation actions"
              className={`h-10 w-10 inline-flex items-center justify-center rounded-full border transition-colors duration-150 ${
                overflowOpen
                  ? 'border-[#147F80]/40 bg-[#F0FDFA]/70 text-[#147F80]'
                  : 'border-transparent hover:border-[#E5EDF1] hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              <MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </button>

            <AnimatePresence>
              {overflowOpen && (
                <motion.div
                  role="menu"
                  aria-label="Secondary navbar actions"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? false : { opacity: 0, y: 4, scale: 0.985 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
                  className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-24px)] bg-white rounded-xl border border-[#E5EDF1] shadow-[0_18px_42px_-12px_rgba(23,43,58,0.16)] z-50 overflow-hidden p-1.5 space-y-1"
                >
                  <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#EDF2F5] flex items-center justify-between gap-2 text-[12px] font-medium text-[#64748B] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                      {formattedFullDate}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#475569]">
                      <Clock className="w-3 h-3 text-[#147F80] shrink-0" />
                      {formattedTime}
                    </span>
                  </div>

                  {combinedOverflowActions.map((act) => {
                    const ActIcon = act.icon;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onCloseOverflow?.();
                          if (act.onClick) {
                            act.onClick();
                          } else if (act.path) {
                            onNavigate(act.path);
                          }
                        }}
                        className="w-full px-3 py-2 rounded-lg text-left text-[13px] font-medium text-[#172B3A] hover:bg-[#F8FAFC] hover:text-[#147F80] flex items-center gap-2.5 transition-colors"
                      >
                        {ActIcon && <ActIcon className="w-4 h-4 text-[#147F80] shrink-0" />}
                        <span>{act.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onCloseOverflow?.();
                      onNavigate('/portal');
                    }}
                    className="lg:hidden w-full px-3 py-2 rounded-lg text-left text-[13px] font-medium text-[#172B3A] hover:bg-[#F8FAFC] hover:text-[#147F80] flex items-center gap-2.5 transition-colors"
                  >
                    <ArrowLeftRight className="w-4 h-4 text-[#147F80] shrink-0" />
                    <span>Switch Workspace</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NotificationMenu
            containerRef={notifRef}
            isOpen={notifOpen}
            onToggle={onToggleNotif}
            onClose={onCloseNotif}
            role={role}
            roleNotifications={roleNotifications}
            readNotifications={readNotifications}
            unreadCount={unreadCount}
            unreadCriticalCount={unreadCriticalCount}
            alertSoundEnabled={alertSoundEnabled}
            setAlertSoundEnabled={setAlertSoundEnabled}
            onMarkRead={onMarkNotificationRead}
            onMarkAllRead={onMarkAllNotificationsRead}
            viewAllPath={notificationsViewAllPath}
            onNavigate={onNavigate}
          />

          <UserProfileMenu
            containerRef={profileRef}
            isOpen={profileOpen}
            onToggle={onToggleProfile}
            onClose={onCloseProfile}
            displayName={displayName}
            fullName={fullName}
            designation={designation}
            email={email}
            avatarSrc={avatarSrc}
            badgeText={badgeText}
            menuItems={profileMenuItems}
            onLogout={onLogout}
          />
        </div>
      </div>

      {/* Mobile Expandable Search Row */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
            className="sm:hidden border-t border-[#E5EDF1] px-4 py-3 bg-white overflow-hidden"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={searchPlaceholder}
                className="w-full h-10 pl-10 pr-10 text-[13px] bg-[#F8FAFC] border border-[#E5EDF1] rounded-full text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-1 text-[#94A3B8] hover:text-[#172B3A] absolute right-2.5 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {searchQuery.trim() ? (
              <div className="mt-2 bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-[#F1F5F7] max-h-60 overflow-y-auto">
                    {searchResults.map((res) => {
                      const Icon = res.icon;
                      return (
                        <li key={`m-${res.type}-${res.id}`}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSearchResult(res);
                              setMobileSearchOpen(false);
                            }}
                            className="w-full px-3 py-2.5 flex items-center gap-2.5 text-left hover:bg-[#FAFBFC]"
                          >
                            <div className="w-7 h-7 rounded-md bg-[#FAFBFC] border border-[#E5EDF1] text-[#147F80] flex items-center justify-center shrink-0">
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[12.5px] font-semibold text-[#172B3A] truncate">
                                {res.title}
                              </p>
                              <p className="text-[11px] text-[#64748B] truncate">
                                {res.subtitle}
                              </p>
                            </div>
                            <span className="text-[10.5px] font-medium text-[#64748B] bg-[#F1F5F7] px-1.5 py-0.5 rounded-full shrink-0">
                              {res.type}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="px-3 py-4 text-center text-xs text-[#64748B]">
                    No matching records for &ldquo;{searchQuery}&rdquo;
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {searchQuickLinks.slice(0, 4).map((ql) => {
                  const Icon = ql.icon;
                  return (
                    <button
                      key={`m-${ql.id}`}
                      type="button"
                      onClick={() => {
                        onNavigate(ql.path);
                        setMobileSearchOpen(false);
                      }}
                      className="px-2.5 py-2 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] text-left flex items-center gap-2 text-[12px] font-medium text-[#172B3A]"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#147F80] shrink-0" />
                      <span className="truncate">{ql.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
