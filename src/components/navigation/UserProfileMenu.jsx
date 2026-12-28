import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import { EASE_OUT } from '../../utils/motion';

/**
 * Standardized user profile chip & dropdown menu inside GlobalTopbar.
 */
export default function UserProfileMenu({
  containerRef,
  isOpen,
  onToggle,
  onClose,
  displayName,
  fullName,
  designation,
  email,
  avatarSrc,
  badgeText,
  menuItems = [],
  onLogout,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Account menu (${fullName || displayName})`}
        className={`h-10 flex items-center gap-2 pl-1 pr-1.5 sm:pr-2.5 rounded-full border transition-colors duration-150 shrink-0 ${
          isOpen
            ? 'border-[#147F80]/40 bg-[#F0FDFA]/70'
            : 'border-transparent hover:border-[#E5EDF1] hover:bg-[#F8FAFC]'
        }`}
      >
        <div className="relative shrink-0">
          <Avatar name={displayName} src={avatarSrc} size="sm" />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#16A37A] ring-2 ring-white"
          />
        </div>

        <div className="hidden xl:block text-left whitespace-nowrap max-w-[118px] 2xl:max-w-[152px]">
          <p className="text-[13px] font-semibold text-[#172B3A] leading-tight truncate">
            {displayName}
          </p>
          <p className="hidden 2xl:block text-[11px] text-[#64748B] leading-tight mt-0.5 truncate">
            {designation}
          </p>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-[#94A3B8] hidden sm:block shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#172B3A]' : ''
          }`}
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            aria-label="Account menu"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? false : { opacity: 0, y: 4, scale: 0.985 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
            className="absolute right-0 mt-2 w-[272px] max-w-[calc(100vw-24px)] bg-white rounded-xl border border-[#E5EDF1] shadow-[0_18px_42px_-12px_rgba(23,43,58,0.16)] z-50 overflow-hidden"
          >
            {/* Identity Header */}
            <div className="px-4 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center gap-3">
              <Avatar name={fullName || displayName} src={avatarSrc} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#172B3A] truncate">
                    {fullName || displayName}
                  </p>
                  {badgeText && (
                    <span className="text-[10px] font-semibold text-[#147F80] bg-[#E6F4F3] px-1.5 py-0.5 rounded shrink-0">
                      {badgeText}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                  {designation}
                </p>
                {email && (
                  <p className="text-[11px] text-[#94A3B8] truncate">
                    {email}
                  </p>
                )}
              </div>
            </div>

            {/* Role Actions */}
            <div className="p-1.5 space-y-0.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onClose();
                      item.onClick?.();
                    }}
                    className="group w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2.5 text-[12.5px] font-medium text-[#172B3A] hover:bg-[#FAFBFC] hover:text-[#147F80] transition-colors duration-150"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          item.accent ? 'text-[#147F80]' : 'text-[#64748B] group-hover:text-[#147F80]'
                        } transition-colors duration-150`}
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#CBD5E1] group-hover:text-[#147F80] shrink-0 transition-colors" />
                  </button>
                );
              })}

              <div className="my-1.5 border-t border-[#E5EDF1]" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onClose();
                  onLogout?.();
                }}
                className="w-full px-3 py-2 rounded-lg text-left flex items-center gap-2.5 text-[12.5px] font-medium text-[#DC5353] hover:bg-[#FEF2F2] transition-colors duration-150"
              >
                <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
