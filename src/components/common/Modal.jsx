import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { EASE_OUT } from '../../utils/motion';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-[800px]',
  xl: 'max-w-[880px]',
};

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden no-print">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? false : { opacity: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#102630]/50"
          />

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 6 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
            className={`relative z-10 w-full ${SIZES[size] || SIZES.md} bg-white rounded-2xl border border-[#E5EDF1] shadow-[0_24px_60px_-16px_rgba(16,38,48,0.28)] flex flex-col max-h-[calc(100vh-1.5rem)] sm:max-h-[88vh] overflow-hidden`}
          >
            <div className="shrink-0 flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#E5EDF1] bg-[#FAFBFC]">
              <div className="min-w-0">
                <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#172B3A] truncate">{title}</h3>
                {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172B3A] hover:bg-[#E5EDF1]/60 transition-colors shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-5">{children}</div>

            {footer && (
              <div className="shrink-0 px-5 sm:px-6 py-3.5 border-t border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
