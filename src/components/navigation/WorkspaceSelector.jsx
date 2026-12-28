import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronsUpDown,
  Check,
  ArrowRight,
  LayoutGrid,
} from 'lucide-react';
import { WORKSPACES, resolveWorkspaceFromRoute } from '../../config/workspaces';
import { useUser } from '../../context/UserContext';
import { EASE_OUT } from '../../utils/motion';

/**
 * Unified workspace / role switcher rendered inside GlobalTopbar.
 */
export default function WorkspaceSelector({
  containerRef,
  isOpen,
  onToggle,
  onClose,
  onSwitchWorkspace,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { activeRole } = useUser();

  const activeWorkspace = resolveWorkspaceFromRoute(
    location.pathname,
    activeRole
  );
  const ActiveIcon = activeWorkspace.icon;

  return (
    <div ref={containerRef} className="relative hidden lg:block shrink-0">
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Switch workspace (current: ${activeWorkspace.name})`}
        className={`h-10 inline-flex items-center gap-2 px-1.5 xl:px-2.5 rounded-full border text-[13px] font-medium transition-colors duration-150 ${
          isOpen
            ? 'border-[#147F80]/40 bg-[#F0FDFA]/70 text-[#172B3A]'
            : 'border-[#E5EDF1] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#172B3A]'
        }`}
      >
        <span
          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${activeWorkspace.iconStyle}`}
        >
          <ActiveIcon className="w-[15px] h-[15px]" strokeWidth={1.85} aria-hidden="true" />
        </span>

        <span className="hidden xl:inline font-medium text-[#172B3A] whitespace-nowrap">
          <span className="2xl:hidden">
            {activeWorkspace.shortName || activeWorkspace.name}
          </span>
          <span className="hidden 2xl:inline">
            {activeWorkspace.name}
          </span>
        </span>

        <ChevronsUpDown
          className={`w-3.5 h-3.5 shrink-0 transition-colors duration-150 ${
            isOpen ? 'text-[#147F80]' : 'text-[#94A3B8]'
          }`}
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? false : { opacity: 0, y: 4, scale: 0.985 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
            role="menu"
            aria-label="Hospital Workspaces"
            className="absolute right-0 mt-2 w-[340px] sm:w-[368px] max-w-[calc(100vw-24px)] bg-white rounded-xl border border-[#E5EDF1] shadow-[0_18px_42px_-12px_rgba(23,43,58,0.16)] z-50 overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                Hospital Workspaces
              </span>
              <span className="text-[11px] font-medium text-[#94A3B8] tabular-nums">
                {WORKSPACES.length} Portals
              </span>
            </div>

            <div className="p-2 space-y-1">
              {WORKSPACES.map((ws) => {
                const Icon = ws.icon;
                const isActive = ws.role === activeWorkspace.role;

                return (
                  <button
                    key={ws.role}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => onSwitchWorkspace(ws.role)}
                    className={`group w-full p-2.5 rounded-lg border text-left flex items-start gap-3 transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#F0FDFA]/70 border-[#147F80]/30'
                        : 'border-transparent hover:bg-[#FAFBFC] hover:border-[#E5EDF1]'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${ws.iconStyle}`}
                    >
                      <Icon className="w-[17px] h-[17px]" strokeWidth={1.85} aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-[13px] font-semibold leading-tight truncate ${
                            isActive ? 'text-[#147F80]' : 'text-[#172B3A]'
                          }`}
                        >
                          {ws.name}
                        </p>

                        {isActive ? (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#147F80] shrink-0">
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                            Active
                          </span>
                        ) : (
                          <ArrowRight
                            className="w-3.5 h-3.5 text-[#94A3B8] opacity-0 group-hover:opacity-100 group-hover:text-[#147F80] group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <p className="mt-1 text-[11.5px] leading-[1.45] text-[#64748B] line-clamp-2">
                        {ws.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-2 border-t border-[#E5EDF1] bg-[#FAFBFC]">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onClose();
                  navigate('/portal');
                }}
                className="w-full px-3 py-2 rounded-lg text-[12px] font-semibold text-[#172B3A] hover:text-[#147F80] hover:bg-white border border-transparent hover:border-[#E5EDF1] flex items-center justify-between transition-colors duration-150"
              >
                <span className="inline-flex items-center gap-2">
                  <LayoutGrid className="w-3.5 h-3.5 text-[#147F80]" aria-hidden="true" />
                  View All Workspaces
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
