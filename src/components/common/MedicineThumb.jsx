import React, { useEffect, useState } from 'react';
import { Pill } from 'lucide-react';
import { getMedicineImage } from '../../data/mockData';

export default function MedicineThumb({
  src = '',
  name = '',
  category = '',
  className = 'w-14 h-14 rounded-lg',
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src || getMedicineImage(name, category);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F0FDFA] border border-[#CCFBF1] text-[#147F80] shrink-0 ${className}`}
      >
        <Pill className="w-5 h-5" />
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden bg-[#F8FAFC] border border-[#E5EDF1] shrink-0 ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={name || 'Medication packaging'}
        onError={() => setFailed(true)}
        loading="lazy"
        className="w-full h-full object-cover object-center"
      />
    </div>
  );
}
