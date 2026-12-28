import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import SidebarItem from './SidebarItem';
import { EASE_OUT } from '../../utils/motion';

/**
 * Shared collapsible navigation section with refined uppercase label and Framer Motion transitions.
 */
export default function SidebarGroup({
  group,
  isCollapsed = false,
  isClosed = false,
  onToggleGroup,
  isRouteActive,
  layoutGroupId,
  onSelectItem,
  onTooltipEnter,
  onTooltipLeave,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="min-w-0">
      {!isCollapsed ? (
        <button
          type="button"
          aria-expanded={!isClosed}
          onClick={() => onToggleGroup?.(group.id)}
          className="w-full flex items-center justify-between px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#8FA8AF] hover:text-[#F4F9F9] rounded focus-visible:ring-2 focus-visible:ring-[#36B5A3]/70 focus-visible:outline-none transition-colors duration-150"
        >
          <span className="truncate">{group.label}</span>
          <ChevronDown
            className={`w-3 h-3 shrink-0 transition-transform duration-200 ${
              isClosed ? '-rotate-90' : ''
            }`}
            strokeWidth={1.85}
            aria-hidden="true"
          />
        </button>
      ) : (
        <div className="mx-2 my-2 border-t border-white/[0.08] first:hidden" />
      )}

      <AnimatePresence initial={false}>
        {(!isClosed || isCollapsed) && (
          <motion.ul
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }
            }
            className="space-y-0.5 overflow-hidden"
          >
            {group.items.map((item) => (
              <SidebarItem
                key={`${group.id}-${item.path}`}
                item={item}
                active={isRouteActive(item)}
                isCollapsed={isCollapsed}
                layoutGroupId={layoutGroupId}
                onSelect={onSelectItem}
                onTooltipEnter={onTooltipEnter}
                onTooltipLeave={onTooltipLeave}
              />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
