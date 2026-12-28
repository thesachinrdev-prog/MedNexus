import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Shared navigation item across all MedNexus portals.
 * Uses uniform 16px Lucide iconography, soft mint/teal active pill (#DDF4EF),
 * dark teal text/icon (#087F73), and crisp Framer Motion transitions.
 */
export default function SidebarItem({
  item,
  active = false,
  isCollapsed = false,
  layoutGroupId,
  onSelect,
  onTooltipEnter,
  onTooltipLeave,
}) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = item.icon;

  return (
    <li className="relative group min-w-0">
      <Link
        to={item.path}
        onClick={() => onSelect?.()}
        onMouseEnter={(e) => {
          if (isCollapsed) onTooltipEnter?.(e, item.label);
        }}
        onMouseLeave={() => {
          if (isCollapsed) onTooltipLeave?.();
        }}
        onFocus={(e) => {
          if (isCollapsed) onTooltipEnter?.(e, item.label);
        }}
        onBlur={() => {
          if (isCollapsed) onTooltipLeave?.();
        }}
        aria-label={isCollapsed ? item.label : undefined}
        aria-current={active ? 'page' : undefined}
        className={`relative h-[38px] flex items-center gap-3 rounded-xl text-[13.5px] focus-visible:ring-2 focus-visible:ring-[#36B5A3]/70 focus-visible:outline-none transition-colors duration-150 ${
          isCollapsed ? 'justify-center px-0' : 'px-3'
        } ${
          active
            ? 'text-[#087F73] font-semibold'
            : 'text-[#DCE8EB] font-normal hover:bg-white/[0.06] hover:text-white'
        }`}
      >
        {active && (
          <motion.span
            layoutId={shouldReduceMotion ? undefined : layoutGroupId}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 460, damping: 38 }
            }
            className="absolute inset-0 rounded-xl bg-[#DDF4EF] shadow-[0_2px_10px_-3px_rgba(8,127,115,0.28)]"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#087F73]"
            />
          </motion.span>
        )}

        <Icon
          className={`relative z-10 w-4 h-4 shrink-0 transition-colors duration-150 ${
            active
              ? 'text-[#087F73]'
              : 'text-[#9FB5BC] group-hover:text-white'
          }`}
          strokeWidth={active ? 2.15 : 1.75}
          aria-hidden="true"
        />

        {!isCollapsed && (
          <span className="relative z-10 truncate leading-none">
            {item.label}
          </span>
        )}
      </Link>
    </li>
  );
}
