import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

export default function KpiCard({
  title,
  value,
  change,
  comparison = 'vs last month',
  trend = 'up',
  icon: Icon,
  accentColor = 'teal',
  sparkline = null,
  onClick,
}) {
  const shouldReduceMotion = useReducedMotion();

  const accentStyles = {
    teal: 'bg-[#F0FDFA] text-[#147F80] border-[#CCFBF1]',
    navy: 'bg-[#F1F6F9] text-[#172B3A] border-[#E5EDF1]',
    blue: 'bg-[#EFF6FF] text-[#3B82F6] border-[#DBEAFE]',
    amber: 'bg-[#FFFBEB] text-[#E5A23C] border-[#FDE68A]',
    emerald: 'bg-[#ECFDF5] text-[#16A37A] border-[#A7F3D0]',
    rose: 'bg-[#FEF2F2] text-[#DC5555] border-[#FECACA]',
  };

  const isPositive = trend === 'up';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, ease: EASE_OUT }}
      whileHover={
        shouldReduceMotion
          ? undefined
          : onClick
          ? { y: -2.5, transition: SPRING_SNAPPY }
          : { y: -1.5, transition: SPRING_SNAPPY }
      }
      whileTap={onClick && !shouldReduceMotion ? { scale: 0.99 } : undefined}
      onClick={onClick}
      className={`group bg-white rounded-[14px] border border-[#E5EDF1] p-5 shadow-[0_1px_2px_rgba(23,43,58,0.03)] transition-all duration-200 hover:shadow-[0_10px_24px_-12px_rgba(23,43,58,0.14)] hover:border-[#BFD3DC] ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#64748B] truncate">{title}</p>
          <p className="mt-2 text-[28px] sm:text-[30px] font-semibold tracking-[-0.03em] leading-none text-[#172B3A] tabular-nums truncate">
            <AnimatedCounter value={value} />
          </p>
        </div>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-[10px] border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
              accentStyles[accentColor] || accentStyles.teal
            }`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </div>
        )}
      </div>

      {sparkline && <div className="mt-3 h-7">{sparkline}</div>}

      <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-[11.5px]">
        <span
          className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
            isPositive ? 'text-[#16A37A]' : 'text-[#DC5555]'
          }`}
        >
          {isPositive ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          {change}
        </span>
        <span className="text-[#64748B] truncate">{comparison}</span>
      </div>
    </motion.div>
  );
}
