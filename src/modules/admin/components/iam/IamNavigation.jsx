import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SPRING_SNAPPY } from '../../../../utils/motion';

/**
 * Refined Horizontal Editorial Navigation for the 6 Users & Roles sections.
 * Includes clear tooltip/aria descriptions so non-technical administrators immediately
 * know the purpose of each section, plus smooth underline indicator transitions.
 */
export default function IamNavigation({ tabs = [], activeTab, onChange }) {
  const shouldReduceMotion = useReducedMotion();
  const activeMeta = tabs.find((t) => t.id === activeTab);

  return (
    <div className="space-y-2.5">
      <nav
        aria-label="Users and Roles Sections"
        className="border-b border-[#E5EDF1] flex items-center gap-6 sm:gap-7 overflow-x-auto no-scrollbar"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              title={tab.description}
              aria-current={active ? 'page' : undefined}
              className={`relative pb-3.5 pt-1 text-[13.5px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-none ${
                active
                  ? 'font-semibold text-[#172B3A]'
                  : 'font-medium text-[#64748B] hover:text-[#172B3A]'
              }`}
            >
              {Icon && (
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                    active ? 'text-[#147F80]' : 'text-[#94A3B8]'
                  }`}
                  strokeWidth={1.85}
                />
              )}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ml-0.5 text-[11.5px] tabular-nums ${
                    active ? 'text-[#147F80] font-semibold' : 'text-[#94A3B8] font-normal'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {active && (
                <motion.span
                  layoutId="iam-editorial-nav"
                  transition={shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#147F80]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {activeMeta?.description && (
        <p className="text-[12.5px] text-[#64748B] leading-snug">{activeMeta.description}</p>
      )}
    </div>
  );
}
