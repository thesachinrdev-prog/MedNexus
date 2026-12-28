import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import mednexusLogo from '../../assets/mednexus-logo.png';

/**
 * Shared 72px brand header block anchored at the top of the MedNexus AppSidebar.
 * Displays MedNexus logo, brand name, and Hospital Management System subtitle cleanly
 * aligned with the 72px GlobalTopbar header axis.
 */
export default function SidebarBrand({
  homePath = '/',
  isCollapsed = false,
  isMobile = false,
  onCloseMobile,
}) {
  return (
    <div
      className={`h-[72px] shrink-0 flex items-center justify-between border-b border-white/[0.08] ${
        isCollapsed ? 'justify-center px-2' : 'px-4'
      }`}
    >
      <Link
        to={homePath}
        onClick={() => onCloseMobile?.()}
        className="flex items-center gap-3 min-w-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36B5A3]/70 rounded-xl"
      >
        <img
          src={mednexusLogo}
          alt="MedNexus"
          className="w-9 h-9 rounded-xl object-cover shrink-0 bg-[#173540] ring-1 ring-white/15 shadow-sm"
        />
        {!isCollapsed && (
          <div className="min-w-0">
            <span className="block font-display text-[17px] font-bold tracking-[-0.025em] text-[#F4F9F9] leading-none group-hover:text-[#DDF4EF] transition-colors duration-150">
              MedNexus
            </span>
            <p className="text-[11px] font-medium tracking-[0.015em] text-[#9FB5BC] leading-tight mt-1 truncate">
              Hospital Management System
            </p>
          </div>
        )}
      </Link>

      {isMobile && (
        <button
          type="button"
          onClick={() => onCloseMobile?.()}
          className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#9FB5BC] hover:text-white hover:bg-white/[0.08] transition-colors duration-150 shrink-0"
          aria-label="Close navigation drawer"
        >
          <X className="w-4 h-4" strokeWidth={1.85} />
        </button>
      )}
    </div>
  );
}
