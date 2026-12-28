import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { EASE_OUT } from '../../utils/motion';

const ROW_ONE_HOSPITALS = [
  {
    id: 'city-general',
    name: 'City General Hospital',
    location: 'Chennai',
    category: 'Acute & Multispeciality',
    note: 'Centralized OP intake, trauma coordination & wards',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="24" height="24" rx="6" stroke="#147F80" strokeWidth="1.6" />
        <path d="M14 8V20M8 14H20" stroke="#147F80" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'green-valley',
    name: 'Green Valley Medical Centre',
    location: 'Coimbatore',
    category: 'Family & Preventive Care',
    note: 'Longitudinal patient files & follow-up scheduling',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="11" stroke="#16A37A" strokeWidth="1.6" />
        <path d="M9.5 16.5C11.5 12 15.5 9.5 19.5 9.5C19.5 14 16.5 18 11.5 19" stroke="#16A37A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'sunrise-multi',
    name: 'Sunrise Multispeciality Hospital',
    location: 'Madurai',
    category: 'Tertiary Referral Care',
    note: 'Coordinated lab, pharmacy & inpatient operations',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M6 18H22" stroke="#172B3A" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M9 18C9 14.7 11.2 12 14 12C16.8 12 19 14.7 19 18" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M14 6.5V9M8 10L9.8 11.6M20 10L18.2 11.6" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'royal-health',
    name: 'Royal Health Institute',
    location: 'Bengaluru',
    category: 'Cardiac & Surgical Sciences',
    note: 'High-acuity ICU bed allocation & specialist rosters',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M14 4L22 7.8V14.2C22 19.1 18.6 23.1 14 24.3C9.4 23.1 6 19.1 6 14.2V7.8L14 4Z" stroke="#172B3A" strokeWidth="1.6" />
        <circle cx="14" cy="14" r="3" stroke="#147F80" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    id: 'primecare',
    name: 'PrimeCare Hospital',
    location: 'Hyderabad',
    category: 'Trauma & Critical Care',
    note: 'Rapid front-desk triage & billing settlement',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M5 14.5H10L12.5 9L16 19.5L18.5 14.5H23" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const ROW_TWO_HOSPITALS = [
  {
    id: 'lotus-medical',
    name: 'Lotus Medical Centre',
    location: 'Kochi',
    category: 'Women & Child Healthcare',
    note: 'Maternity wards, pediatrics & immunization tracking',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M14 7C16.5 10.5 16.5 15 14 19C11.5 15 11.5 10.5 14 7Z" stroke="#147F80" strokeWidth="1.6" />
        <path d="M7.5 12.5C10.5 13.5 12.5 15.8 14 19C10 18.8 8 16.2 7.5 12.5Z" stroke="#172B3A" strokeWidth="1.5" />
        <path d="M20.5 12.5C17.5 13.5 15.5 15.8 14 19C18 18.8 20 16.2 20.5 12.5Z" stroke="#172B3A" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: 'harmony-healthcare',
    name: 'Harmony Healthcare',
    location: 'Pune',
    category: 'Integrated Diagnostics',
    note: 'Unified pathology requests & report turnaround',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <circle cx="11" cy="14" r="6" stroke="#0F766E" strokeWidth="1.6" />
        <circle cx="17" cy="14" r="6" stroke="#172B3A" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: 'metro-care',
    name: 'Metro Care Hospital',
    location: 'Chennai',
    category: 'Outpatient & Day Surgery',
    note: 'Synchronized multi-clinic consultation queues',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <rect x="4" y="8" width="20" height="12" rx="3" stroke="#172B3A" strokeWidth="1.6" />
        <path d="M9 14H19M14 11V17" stroke="#147F80" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'silverline',
    name: 'Silverline Medical Centre',
    location: 'Tiruchirappalli',
    category: 'Orthopaedics & Neuro',
    note: 'Rehabilitation continuity & inpatient summaries',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M7 9H21M7 14H21M7 19H15" stroke="#172B3A" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="19.5" cy="19" r="2" fill="#147F80" />
      </svg>
    ),
  },
  {
    id: 'unity-healthcare',
    name: 'Unity Healthcare',
    location: 'Bengaluru',
    category: 'Community Care Network',
    note: 'Role-scoped clinical coordination & pharmacy desk',
    mark: (
      <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M8.5 8V15.5C8.5 18.5 10.9 21 14 21C17.1 21 19.5 18.5 19.5 15.5V8" stroke="#147F80" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="14" cy="9.5" r="2" fill="#172B3A" />
      </svg>
    ),
  },
];

function wrapOffset(val, width) {
  if (width <= 0) return 0;
  let next = val % width;
  if (next > 0) next -= width;
  if (next <= -width) next += width;
  return next;
}

function HospitalIdentityItem({ item, isClone = false }) {
  return (
    <div
      aria-hidden={isClone ? 'true' : undefined}
      className="group inline-flex items-center gap-4 px-7 sm:px-10 py-3.5 shrink-0 border-r border-[#E5EDF1] select-none transition-opacity duration-200 hover:opacity-100 opacity-90"
    >
      <div className="transition-transform duration-200 group-hover:scale-105">
        {item.mark}
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-2.5">
          <span className="text-[15.5px] sm:text-[16.5px] font-semibold tracking-[-0.02em] text-[#172B3A] whitespace-nowrap group-hover:text-[#147F80] transition-colors">
            {item.name}
          </span>
          <span className="text-[11px] font-medium text-[#64748B] whitespace-nowrap">
            {item.location}
          </span>
        </div>
        <p className="text-[11.5px] text-[#64748B] whitespace-nowrap mt-0.5">
          <span className="font-medium text-[#475569]">{item.category}</span>
          <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
          <span>{item.note}</span>
        </p>
      </div>
    </div>
  );
}

function InfiniteHospitalRow({
  items,
  direction = 'left',
  speedPxPerSec = 36,
  ariaLabel,
}) {
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const groupRef = useRef(null);
  const [setWidth, setSetWidth] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const measure = () => {
      if (!groupRef.current) return;
      const measuredWidth = groupRef.current.getBoundingClientRect().width;
      if (measuredWidth > 0) {
        setSetWidth(measuredWidth);
        if (direction === 'right') {
          const current = x.get();
          if (current === 0 || current > 0 || current < -measuredWidth) {
            x.set(-measuredWidth / 2);
          }
        } else {
          x.set(wrapOffset(x.get(), measuredWidth));
        }
      }
    };

    measure();
    let observer;
    if (typeof ResizeObserver !== 'undefined' && groupRef.current) {
      observer = new ResizeObserver(measure);
      observer.observe(groupRef.current);
    }
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [direction, x]);

  useAnimationFrame((_, delta) => {
    if (shouldReduceMotion || isHovered || isDragging || setWidth <= 0) return;

    const safeDelta = Math.min(delta, 50);
    const step = (speedPxPerSec * safeDelta) / 1000;
    const raw = direction === 'left' ? x.get() - step : x.get() + step;
    x.set(wrapOffset(raw, setWidth));
  });

  if (shouldReduceMotion) {
    return (
      <div
        aria-label={ariaLabel}
        className="w-full overflow-x-auto border-y border-[#E5EDF1]/75 bg-white/70"
      >
        <div className="flex items-center">
          {items.map((item) => (
            <HospitalIdentityItem key={item.id} item={item} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label={ariaLabel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsDragging(false);
      }}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      className="relative w-full overflow-hidden border-y border-[#E5EDF1]/75 bg-white/60 py-1.5 cursor-grab active:cursor-grabbing touch-pan-y"
    >
      {/* Subtle Horizontal Edge Fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-white to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-white to-transparent z-10"
      />

      <motion.div
        style={{ x, willChange: 'transform' }}
        onPanStart={() => setIsDragging(true)}
        onPan={(_, info) => {
          if (setWidth <= 0) return;
          x.set(wrapOffset(x.get() + info.delta.x, setWidth));
        }}
        onPanEnd={() => setIsDragging(false)}
        className="flex w-max items-center select-none"
      >
        <div ref={groupRef} className="flex shrink-0 items-center">
          {items.map((item) => (
            <HospitalIdentityItem key={`set1-${item.id}`} item={item} />
          ))}
        </div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {items.map((item) => (
            <HospitalIdentityItem key={`set2-${item.id}`} item={item} isClone />
          ))}
        </div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {items.map((item) => (
            <HospitalIdentityItem key={`set3-${item.id}`} item={item} isClone />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function TrustedHealthcareCarousel() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Healthcare Network Showcase"
      className="bg-white border-b border-[#E5EDF1] py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 mb-10 sm:mb-12">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end"
        >
          <div className="lg:col-span-8">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3">
              HEALTHCARE NETWORK
            </p>
            <h2 className="text-[30px] sm:text-[38px] lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.1] text-[#172B3A]">
              Connected Healthcare. Stronger Together.
            </h2>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <p className="text-[14.5px] leading-[1.6] text-[#526577]">
              Bringing healthcare institutions together through a unified hospital
              management ecosystem.
            </p>
            <p className="text-[11.5px] font-medium text-[#64748B] mt-2">
              Demonstration hospital network &middot; Hover to pause or drag
            </p>
          </div>
        </motion.div>
      </div>

      {/* Dual Independent Counter-Scrolling Interactive Hospital Marquee Rows */}
      <div className="space-y-3.5">
        <InfiniteHospitalRow
          items={ROW_ONE_HOSPITALS}
          direction="left"
          speedPxPerSec={34}
          ariaLabel="Hospital network showcase row one scrolling continuously"
        />
        <InfiniteHospitalRow
          items={ROW_TWO_HOSPITALS}
          direction="right"
          speedPxPerSec={30}
          ariaLabel="Hospital network showcase row two scrolling continuously"
        />
      </div>
    </section>
  );
}
