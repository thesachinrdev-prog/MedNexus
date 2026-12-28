import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { EASE_OUT } from '../../utils/motion';

/**
 * Unified Enterprise PageHeader adhering to MedNexus Typography System:
 * Title: 30-34px display semibold/bold, tight tracking.
 * Supporting Text: 14px slate.
 */
export default function PageHeader({
  title,
  subtitle,
  actions,
  badge,
  eyebrow,
  breadcrumbs = null,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
      className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-4 border-b border-[#E5EDF1]"
    >
      <div className="min-w-0 space-y-1.5">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B]">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={`${crumb}-${idx}`}>
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#CBD5E1]" />}
                <span className={idx === breadcrumbs.length - 1 ? 'text-[#147F80] font-semibold' : ''}>
                  {crumb}
                </span>
              </React.Fragment>
            ))}
          </nav>
        )}

        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#147F80]">
            {eyebrow}
          </p>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.032em] leading-[1.1] text-[#172B3A]">
            {title}
          </h1>
          {badge}
        </div>

        {subtitle && (
          <p className="text-[14px] text-[#64748B] leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">{actions}</div>
      )}
    </motion.header>
  );
}
