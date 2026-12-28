import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const FINANCE_ALL_SECTION_IDS = [
  'dashboard',
  'invoices',
  'create-invoice',
  'transactions',
  'payment-history',
  'outstanding',
  'follow-ups',
  'claims',
  'providers',
  'refund-requests',
  'refund-history',
  'manage-expenses',
  'expense-overview',
  'reports',
  'revenue-analytics',
  'pricing',
  'tax-settings',
  'audit-logs',
];

/**
 * Minimal motion-enabled content canvas for Finance views.
 * Separate horizontal Finance sub-navigation has been removed and unified
 * inside the main Administrator Portal left sidebar.
 */
export default function FinanceWorkspaceShell({ activeSection, children }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      key={activeSection}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
      }
      className="w-full min-w-0 space-y-6"
    >
      {children}
    </motion.div>
  );
}
