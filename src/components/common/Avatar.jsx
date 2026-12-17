import React, { useEffect, useState } from 'react';
import { getInitials } from '../../utils/formatters';

const PALETTES = [
  'bg-teal-100 text-teal-800 border-teal-200',
  'bg-sky-100 text-sky-800 border-sky-200',
  'bg-indigo-100 text-indigo-800 border-indigo-200',
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-slate-200 text-slate-800 border-slate-300',
];

function getColorIndex(name = '') {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return sum % PALETTES.length;
}

export default function Avatar({
  name = '',
  src = '',
  size = 'md',
  className = '',
  imgClassName = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const sizes = {
    xs: 'w-7 h-7 text-[11px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-16 h-16 text-lg',
    '2xl': 'w-20 h-20 text-xl',
  };

  if (src && !imgFailed) {
    return (
      <div
        className={`relative inline-flex items-center justify-center rounded-full overflow-hidden border border-[#E5EDF1] bg-[#F1F6F9] shrink-0 select-none ${sizes[size] || sizes.md} ${className}`}
      >
        <img
          src={src}
          alt={name || 'Profile portrait'}
          onError={() => setImgFailed(true)}
          loading="lazy"
          className={`w-full h-full object-cover object-top ${imgClassName}`}
        />
      </div>
    );
  }

  const color = PALETTES[getColorIndex(name)];

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-semibold border shrink-0 select-none ${sizes[size] || sizes.md} ${color} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}

