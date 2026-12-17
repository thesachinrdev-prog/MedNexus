import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronsUpDown,
  Check,
  ArrowRight,
  LayoutGrid,
} from 'lucide-react';
import { WORKSPACES, resolveWorkspaceFromRoute } from '../../config/workspaces';
import { useUser } from '../../context/UserContext';
import { popoverMotion } from '../../utils/motion';

export default function WorkspaceSwitcher({
  containerRef,
  isOpen,
  onToggle,
  onClose,
  onSwitchWorkspace,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeRole } = useUser();

  const activeWorkspace = resolveWorkspaceFromRoute(
    location.pathname,
    activeRole
  );
  const ActiveIcon = activeWorkspace.icon;

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Switch workspace (current: ${activeWorkspace.name})`}
        className={`h-9 inline-flex items-center gap-2 px-2.5 rounded-lg border text-[12.5px] font-medium transition-colors ${
          isOpen
            ? 'border-[#147F80]/40 bg-[#F0FDFA]/60 text-[#172B3A]'
            : 'border-[#E5EDF1] bg-white hover:border-[#CBDCE4] hover:bg-[#FAFBFC] text-[#172B3A]'
        }`}
      >
        <span
          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${activeWorkspace.iconStyle}`}
        >
          <ActiveIcon className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
        </span>

        <span className="font-semibold text-[#172B3A] truncate max-w-[130px] lg:max-w-[155px] 2xl:max-w-none">
          {activeWorkspace.name}
        </span>

        <ChevronsUpDown
          className="w-3.5 h-3.5 text-[#94A3B8] shrink-0"
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            {...popoverMotion}
            role="menu"
            aria-label="Hospital Workspaces"
            className="absolute right-0 mt-2 w-[340px] sm:w-[364px] bg-white rounded-xl border border-[#E5EDF1] shadow-[0_14px_36px_-10px_rgba(23,43,58,0.14)] z-50 overflow-hidden"
          >
            <div className="px-3.5 py-2.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                Hospital Workspaces
              </span>
              <span className="text-[11px] font-medium text-[#94A3B8]">
                {WORKSPACES.length} Roles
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
                    className={`group w-full p-2.5 rounded-lg border text-left flex items-start gap-3 transition-all duration-150 ${
                      isActive
                        ? 'bg-[#F0FDFA]/70 border-[#147F80]/35'
                        : 'border-transparent hover:bg-[#F8FAFC] hover:border-[#E5EDF1]'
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
                className="w-full px-2.5 py-2 rounded-lg text-[12px] font-semibold text-[#172B3A] hover:text-[#147F80] hover:bg-white border border-transparent hover:border-[#E5EDF1] flex items-center justify-between transition-colors"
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
