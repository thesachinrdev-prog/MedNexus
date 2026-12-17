import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { EASE_OUT } from '../../utils/motion';

export default function PageHeader({ title, subtitle, actions, badge, eyebrow, breadcrumbs = null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6"
    >
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] mb-1">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={`${crumb}-${idx}`}>
                {idx > 0 && <ChevronRight className="w-3 h-3 text-[#94A3B8]" />}
                <span className={idx === breadcrumbs.length - 1 ? 'text-[#147F80] font-semibold' : ''}>
                  {crumb}
                </span>
              </React.Fragment>
            ))}
          </nav>
        )}
        {eyebrow && (
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#147F80] mb-1">
            {eyebrow}
          </p>
        )}
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#172B3A]">
            {title}
          </h1>
          {badge}
        </div>
        {subtitle && (
          <p className="text-[13.5px] text-[#64748B] mt-1.5 leading-relaxed">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap shrink-0">{actions}</div>}
    </motion.div>
  );
}
