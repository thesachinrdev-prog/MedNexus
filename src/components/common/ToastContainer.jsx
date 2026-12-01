import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const STYLES = {
  success: 'border-emerald-200 bg-white text-ink-primary',
  error: 'border-red-200 bg-white text-ink-primary',
  warning: 'border-amber-200 bg-white text-ink-primary',
  info: 'border-blue-200 bg-white text-ink-primary',
};

const ICON_COLORS = {
  success: 'text-emerald-600',
  error: 'text-red-600',
  warning: 'text-amber-500',
  info: 'text-blue-600',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useHospital();

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0 no-print">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || Info;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg ${
                STYLES[toast.type] || STYLES.info
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${ICON_COLORS[toast.type] || ICON_COLORS.info}`} />
              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className="text-xs font-semibold text-ink-primary">{toast.title}</p>
                )}
                <p className="text-xs text-slate-600 mt-0.5 leading-snug">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

