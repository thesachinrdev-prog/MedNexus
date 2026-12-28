import React from 'react';
import {
  ArrowLeftRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import hospitalBgImg from '../../assets/landing/hospital-hero-bg.jpg';

/**
 * Shared anchored bottom footer across all four MedNexus workspaces.
 * Renders the full-width hospital atrium photograph clipped inside the curved
 * bottom-right sidebar silhouette, with an organic wave top seam, dark teal scrim
 * overlay, MedNexus Medical Centre branding, Switch Role, Sign Out, and collapse controls.
 */
export default function SidebarFooter({
  hospitalName = 'MedNexus Medical Centre',
  portalLabel = 'Healthcare Intelligence',
  isCollapsed = false,
  isMobile = false,
  onSwitchRole,
  onLogout,
  onToggleCollapse,
}) {
  if (isCollapsed) {
    return (
      <div className="relative shrink-0 overflow-hidden bg-[#0B1E27]">
        {/* Full-width Hospital Photograph clipped to collapsed curved silhouette */}
        <img
          src={hospitalBgImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07131A]/95 via-[#0B1E27]/72 to-[#102630]/45"
        />

        {/* Curved Organic Wave Seam */}
        <svg
          viewBox="0 0 72 18"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="relative z-10 block w-full h-4 pointer-events-none -mt-px"
        >
          <path
            d="M0,0 L72,0 L72,5 C52,15 24,2 0,11 Z"
            fill="#102630"
          />
          <path
            d="M0,11 C24,2 52,15 72,5"
            fill="none"
            stroke="rgba(127,224,209,0.26)"
            strokeWidth="1"
          />
        </svg>

        <div className="relative z-10 px-2.5 pt-2 pb-5 flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={onSwitchRole}
            title="Switch Role"
            aria-label="Switch Role"
            className="w-full h-8 inline-flex items-center justify-center rounded-lg bg-[#0E2833]/85 backdrop-blur-sm hover:bg-[#173E4E]/90 border border-white/15 text-[#DDF4EF] transition-colors duration-150 shadow-sm"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="w-full h-8 inline-flex items-center justify-center rounded-lg bg-[#0E2833]/85 backdrop-blur-sm hover:bg-[#173E4E]/90 border border-white/15 text-[#B4C8CE] hover:text-white transition-colors duration-150 shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.85} />
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="hidden md:inline-flex w-full h-8 items-center justify-center rounded-lg bg-[#147F80]/85 backdrop-blur-sm hover:bg-[#159B91] border border-white/20 text-white transition-colors duration-150 shadow-sm"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative shrink-0 overflow-hidden bg-[#0B1E27]">
      {/* Full-width Architectural Hospital Photography Backdrop */}
      <img
        src={hospitalBgImg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-60 scale-[1.03]"
      />

      {/* Balanced Dark Teal Overlay for High-Contrast Readable Branding */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07141B]/95 via-[#0B202A]/72 to-[#102630]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(21,155,145,0.18),transparent_65%)]"
      />

      {/* Organic Curved Top Transition from Midnight Navy Nav Area */}
      <svg
        viewBox="0 0 264 32"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="relative z-10 block w-full h-7 pointer-events-none -mt-px"
      >
        <path
          d="M0,0 L264,0 L264,9 C206,30 132,3 66,21 C34,29 14,25 0,19 Z"
          fill="#102630"
        />
        <path
          d="M0,19 C14,25 34,29 66,21 C132,3 206,30 264,9"
          fill="none"
          stroke="rgba(127,224,209,0.32)"
          strokeWidth="1.25"
        />
      </svg>

      {/* Content positioned comfortably above and inside the curved bottom-right arc */}
      <div className="relative z-10 pl-3.5 pr-6 pt-3 pb-5 space-y-3">
        {/* MedNexus Medical Centre Branding */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0D2834]/85 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0 text-[#7FE0D1] shadow-md">
            <Building2 className="w-4 h-4" strokeWidth={1.9} />
          </div>
          <div className="min-w-0 flex-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
            <p className="text-[12.5px] font-semibold text-white truncate leading-tight">
              {hospitalName}
            </p>
            <p className="text-[10.5px] font-medium text-[#7FE0D1] truncate leading-tight mt-0.5 tracking-[0.015em]">
              {portalLabel}
            </p>
          </div>
        </div>

        {/* Switch Role / Sign Out / Collapse Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSwitchRole}
            title="Switch Role"
            className="flex-1 h-9 inline-flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-[#0D2834]/85 backdrop-blur-sm hover:bg-[#174050]/95 border border-white/15 text-[12px] font-medium text-[#F4F9F9] transition-colors duration-150 whitespace-nowrap shadow-sm"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#7FE0D1] shrink-0" strokeWidth={1.9} />
            <span>Switch Role</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-[#0D2834]/85 backdrop-blur-sm hover:bg-[#DC5353]/85 border border-white/15 text-[#CBDCE1] hover:text-white transition-colors duration-150 shrink-0 shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.9} />
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#147F80]/85 backdrop-blur-sm hover:bg-[#159B91] border border-white/20 text-white transition-colors duration-150 shrink-0 shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
