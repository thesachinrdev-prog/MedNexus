import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Standardized role-specific primary/secondary contextual CTA in GlobalTopbar.
 * Maintains uniform 40px height (h-10) and crisp responsive labels across workspaces.
 */
export default function ContextualAction({ action, onNavigate }) {
  const shouldReduceMotion = useReducedMotion();
  if (!action) return null;

  const Icon = action.icon;
  const isPrimary = action.variant === 'primary';

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
      onClick={() => {
        if (action.onClick) {
          action.onClick();
        } else if (action.path) {
          onNavigate?.(action.path);
        }
      }}
      title={action.label}
      aria-label={action.label}
      className={`hidden md:inline-flex items-center justify-center gap-2 h-10 w-10 2xl:w-auto px-0 2xl:px-4 rounded-full text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/50 ${
        isPrimary
          ? 'bg-[#147F80] hover:bg-[#0F6B6C] text-white'
          : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E5EDF1] text-[#172B3A] hover:text-[#147F80]'
      }`}
    >
      {Icon && (
        <Icon
          className={`w-[16px] h-[16px] shrink-0 ${
            isPrimary ? 'text-white' : 'text-[#147F80]'
          }`}
          strokeWidth={1.9}
          aria-hidden="true"
        />
      )}
      <span className="hidden 2xl:inline">{action.label}</span>
    </motion.button>
  );
}
