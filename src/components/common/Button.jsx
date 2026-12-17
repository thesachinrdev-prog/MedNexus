import React from 'react';
import { motion } from 'framer-motion';

const VARIANTS = {
  primary: 'bg-[#147F80] hover:bg-[#0F6B6C] text-white border border-transparent shadow-sm',
  secondary: 'bg-white hover:bg-[#F1F6F9] text-[#142B3B] border border-[#E5EDF1] shadow-card',
  subtle: 'bg-[#F1F6F9] hover:bg-[#E5EDF1] text-[#142B3B] border border-transparent',
  danger: 'bg-[#DC6262] hover:bg-[#C55050] text-white border border-transparent',
};

const SIZES = {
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
