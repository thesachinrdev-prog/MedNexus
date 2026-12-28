import React from 'react';
import { motion } from 'framer-motion';

const VARIANTS = {
  primary: 'bg-[#147F80] hover:bg-[#0F6B6C] text-white border border-transparent shadow-[0_1px_2px_rgba(20,127,128,0.18)]',
  secondary: 'bg-white hover:bg-[#F7F9FA] text-[#172B3A] border border-[#E5EDF1] hover:border-[#CBDCE4] shadow-[0_1px_2px_rgba(23,43,58,0.03)]',
  subtle: 'bg-[#F1F5F7] hover:bg-[#E5EDF1] text-[#172B3A] border border-transparent',
  ghost: 'bg-transparent hover:bg-[#F1F5F7] text-[#64748B] hover:text-[#172B3A] border border-transparent',
  danger: 'bg-[#DC5353] hover:bg-[#C24141] text-white border border-transparent shadow-[0_1px_2px_rgba(220,83,83,0.18)]',
};

const SIZES = {
  xs: 'px-2.5 py-1 text-[11.5px]',
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-[13px]',
  lg: 'px-5 py-2.5 text-sm',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  icon: Icon,
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      <span>{loading ? 'Processing...' : children}</span>
    </motion.button>
  );
}
