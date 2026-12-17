import React from 'react';
import './TrustedHealthcareCarousel.css';

/**
 * Clearly identified illustrative hospital network identities for demonstration.
 * Each emblem preserves its native brand palette and aspect ratio.
 */
const HEALTHCARE_NETWORK = [
  {
    id: 'kaveri-medicity',
    name: 'Kaveri Medicity',
    specialization: 'Tertiary Care & Multispeciality',
    location: 'Bengaluru · Demo Network',
    accentDot: '#B91C1C',
    logo: (
      <div className="inline-flex items-center gap-2.5">
        <svg
          viewBox="0 0 36 36"
          className="w-8 h-8 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect width="36" height="36" rx="9" fill="#FEF2F2" />
          <path
            d="M18 6.5L27.5 10.6V17.4C27.5 23.2 23.4 28.1 18 29.5C12.6 28.1 8.5 23.2 8.5 17.4V10.6L18 6.5Z"
            fill="#B91C1C"
          />
          <path
            d="M18 12V23M12.5 17.5H23.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
        <div className="leading-none text-left">
          <span className="block text-[13.5px] font-bold tracking-[-0.02em] text-[#1E293B]">
            KAVERI
          </span>
          <span className="block text-[9.5px] font-semibold tracking-[0.14em] text-[#B91C1C] mt-0.5">
            MEDICITY
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'narmada-heart',
    name: 'Narmada Heart Institute',
    specialization: 'Cardiology & Vascular Sciences',
    location: 'Hyderabad · Demo Network',
    accentDot: '#1D4ED8',
    logo: (
      <div className="inline-flex items-center gap-2.5">
        <svg
          viewBox="0 0 36 36"
          className="w-8 h-8 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect width="36" height="36" rx="9" fill="#EFF6FF" />
          <circle cx="18" cy="18" r="10.5" stroke="#1D4ED8" strokeWidth="2.2" />
          <path
            d="M9.5 18.5H13.5L15.8 13L19.4 23.5L22 16.5L23.8 18.5H26.5"
            stroke="#E11D48"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="leading-none text-left">
          <span className="block text-[13.5px] font-bold tracking-[-0.02em] text-[#1E3A8A]">
            Narmada
          </span>
          <span className="block text-[9.5px] font-semibold tracking-[0.09em] text-[#E11D48] mt-0.5">
            HEART INSTITUTE
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'sahyadri-neuro',
    name: 'Sahyadri Neurosciences',
    specialization: 'Neurology & Spine Surgery',
    location: 'Pune · Demo Network',
    accentDot: '#4338CA',
    logo: (
      <div className="inline-flex items-center gap-2.5">
        <svg
          viewBox="0 0 36 36"
          className="w-8 h-8 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect width="36" height="36" rx="9" fill="#EEF2FF" />
          <path
            d="M11 23C11 16.5 14 11 18 11C22 11 25 16.5 25 23"
            stroke="#4338CA"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="11" r="2.6" fill="#0D9488" />
          <circle cx="11.5" cy="22.5" r="2.3" fill="#4338CA" />
          <circle cx="24.5" cy="22.5" r="2.3" fill="#4338CA" />
          <path d="M14 22.5H22" stroke="#0D9488" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
        <div className="leading-none text-left">
          <span className="block text-[13.5px] font-bold tracking-[-0.02em] text-[#312E81]">
            Sahyadri
          </span>
          <span className="block text-[9.5px] font-semibold tracking-[0.08em] text-[#0D9488] mt-0.5">
            NEUROSCIENCES
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'vindhya-surgical',
    name: 'Vindhya Surgical Centre',
    specialization: 'Orthopaedics & Trauma Care',
    location: 'Chennai · Demo Network',
    accentDot: '#047857',
    logo: (
      <div className="inline-flex items-center gap-2.5">
        <svg
          viewBox="0 0 36 36"
          className="w-8 h-8 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect width="36" height="36" rx="9" fill="#ECFDF5" />
          <path
            d="M10 12L18 25.5L26 12"
            stroke="#047857"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14.5 11.5H21.5M18 8V15"
            stroke="#D97706"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
        <div className="leading-none text-left">
          <span className="block text-[13.5px] font-bold tracking-[-0.02em] text-[#064E3B]">
            Vindhya
          </span>
          <span className="block text-[9.5px] font-semibold tracking-[0.11em] text-[#047857] mt-0.5">
            SURGICAL
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'coromandel-diagnostics',
    name: 'Coromandel Diagnostics',
    specialization: 'Pathology & Molecular Imaging',
    location: 'Madurai · Demo Network',
    accentDot: '#0369A1',
    logo: (
      <div className="inline-flex items-center gap-2.5">
        <svg
          viewBox="0 0 36 36"
          className="w-8 h-8 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect width="36" height="36" rx="9" fill="#F0F9FF" />
          <polygon
            points="18,7 27,12.2 27,23.8 18,29 9,23.8 9,12.2"
            stroke="#0369A1"
            strokeWidth="2"
            fill="#FFFFFF"
          />
          <circle cx="18" cy="18" r="4.2" fill="#10B981" />
        </svg>
        <div className="leading-none text-left">
          <span className="block text-[13px] font-bold tracking-[-0.02em] text-[#0C4A6E]">
            Coromandel
          </span>
          <span className="block text-[9.5px] font-semibold tracking-[0.1em] text-[#059669] mt-0.5">
            DIAGNOSTICS
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'malabar-maternal',
    name: 'Malabar Maternal & Child',
    specialization: 'Paediatrics & Perinatal Care',
    location: 'Kochi · Demo Network',
    accentDot: '#BE185D',
    logo: (
      <div className="inline-flex items-center gap-2.5">
        <svg
          viewBox="0 0 36 36"
          className="w-8 h-8 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect width="36" height="36" rx="9" fill="#FDF2F8" />
          <path
            d="M18 27C18 27 9.5 21.6 9.5 15.2C9.5 12.1 11.9 9.8 14.8 9.8C16.5 9.8 17.5 10.7 18 11.8C18.5 10.7 19.5 9.8 21.2 9.8C24.1 9.8 26.5 12.1 26.5 15.2C26.5 21.6 18 27 18 27Z"
            fill="#BE185D"
          />
          <path
            d="M18 14.5V20.5M15 17.5H21"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <div className="leading-none text-left">
          <span className="block text-[13.5px] font-bold tracking-[-0.02em] text-[#1E3A8A]">
            Malabar
          </span>
          <span className="block text-[9.5px] font-semibold tracking-[0.09em] text-[#BE185D] mt-0.5">
            MATERNAL CARE
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'deccan-oncology',
    name: 'Deccan Oncology Institute',
    specialization: 'Radiation & Medical Oncology',
    location: 'Coimbatore · Demo Network',
    accentDot: '#7E22CE',
    logo: (
      <div className="inline-flex items-center gap-2.5">
        <svg
          viewBox="0 0 36 36"
          className="w-8 h-8 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect width="36" height="36" rx="9" fill="#FAF5FF" />
          <rect
            x="9.5"
            y="9.5"
            width="17"
            height="17"
            rx="5"
            stroke="#7E22CE"
            strokeWidth="2.1"
          />
          <path
            d="M13.5 18H22.5M18 13.5V22.5"
            stroke="#147F80"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
        <div className="leading-none text-left">
          <span className="block text-[13.5px] font-bold tracking-[-0.02em] text-[#3B0764]">
            Deccan
          </span>
          <span className="block text-[9.5px] font-semibold tracking-[0.1em] text-[#147F80] mt-0.5">
            ONCOLOGY
          </span>
        </div>
      </div>
    ),
  },
];

function HospitalBrandCard({ item, isClone = false }) {
  return (
    <div
      className={`trusted-network-card-wrap ${isClone ? 'trusted-network-clone' : ''}`}
      aria-hidden={isClone ? 'true' : undefined}
    >
      <article className="trusted-network-card">
        <div>
          {/* Clean Brand Logo Container (native brand colors & proportions preserved) */}
          <div className="trusted-logo-stage">{item.logo}</div>

          {/* Hospital Name & Specialization */}
          <div className="mt-4 text-center px-1">
            <h3 className="text-[13.5px] font-semibold tracking-[-0.015em] text-[#172B3A] leading-snug truncate">
              {item.name}
            </h3>
            <p className="text-[11.5px] text-[#64748B] mt-1 leading-snug truncate">
              {item.specialization}
            </p>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-center gap-1.5 text-[10.5px] text-[#94A3B8]">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: item.accentDot }}
            aria-hidden="true"
          />
          <span className="truncate">{item.location}</span>
        </div>
      </article>
    </div>
  );
}

export default function TrustedHealthcareCarousel() {
  return (
    <section
      aria-label="Trusted Healthcare Network"
      className="bg-white border-y border-[#E5EDF1] py-14 sm:py-20 lg:py-24"
    >
      {/* Centered Section Header */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-10 sm:mb-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147F80]">
          TRUSTED HEALTHCARE NETWORK
        </p>
        <h2 className="text-2xl sm:text-[32px] lg:text-[36px] font-semibold tracking-[-0.03em] text-[#172B3A] mt-2.5 leading-[1.15]">
          Healthcare Institutions. Connected by MedNexus.
        </h2>
        <p className="text-sm sm:text-[15.5px] text-[#64748B] mt-3 leading-relaxed max-w-xl mx-auto">
          A unified digital experience for modern healthcare operations.
        </p>
      </div>

      {/* Horizontal Hospital Brand Showcase (marquee on tablet/desktop, swipeable rail on mobile) */}
      <div className="trusted-network-viewport">
        <div className="trusted-network-track">
          {HEALTHCARE_NETWORK.map((item) => (
            <HospitalBrandCard key={`primary-${item.id}`} item={item} />
          ))}
          {HEALTHCARE_NETWORK.map((item) => (
            <HospitalBrandCard key={`clone-${item.id}`} item={item} isClone />
          ))}
        </div>
      </div>

      <p className="mt-6 px-4 text-center text-[11px] text-[#94A3B8]">
        Illustrative fictional hospital network identities for product demonstration · Not real commercial partnerships
      </p>
    </section>
  );
}
