import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 text-[13.5px] bg-[#F8FAFC] border border-[#E5EDF1] rounded-lg text-[#142B3B] placeholder:text-[#64748B]/75 focus:outline-none focus:bg-white focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/10 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="p-0.5 rounded text-[#64748B] hover:text-[#142B3B] absolute right-2.5 top-1/2 -translate-y-1/2"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
