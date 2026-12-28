import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, Stethoscope } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import doctorMeenakshiImg from '../../assets/patient/doctors/doctor-meenakshi.jpg';
import doctorAravindImg from '../../assets/patient/doctors/doctor-aravind.jpg';
import doctorSaravananImg from '../../assets/patient/doctors/doctor-saravanan.jpg';
import doctorPediatricsImg from '../../assets/landing/Mednexus_LandingPage.png';
import doctorPriyaImg from '../../assets/patient/doctors/doctor-unsplash-female-gyn.jpg';
import doctorKarthikeyanImg from '../../assets/patient/doctors/doctor-karthikeyan.jpg';
import doctorSiddharthImg from '../../assets/patient/doctors/doctor-siddharth.jpg';
import doctorKavithaImg from '../../assets/patient/hospital/diagnostic-imaging-consult.jpg';
import { EASE_OUT } from '../../utils/motion';

const SPECIALIST_DISPLAY_ROSTER = [
  {
    id: 'DOC-201',
    fallbackName: 'Dr. R. Meenakshi',
    designation: 'Senior Consultant',
    specialty: 'Interventional Cardiology',
    department: 'Cardiology',
    fallbackExperience: 16,
    fallbackAvailability: 'Mon–Sat · 09:30 AM – 04:00 PM',
    image: doctorMeenakshiImg,
    imageAlt: 'Portrait of Cardiologist Dr. R. Meenakshi',
  },
  {
    id: 'DOC-202',
    fallbackName: 'Dr. K. Aravind',
    designation: 'Lead Neurologist',
    specialty: 'Stroke & Migraine Care',
    department: 'Neurology',
    fallbackExperience: 14,
    fallbackAvailability: 'Mon–Fri · 10:00 AM – 05:00 PM',
    image: doctorAravindImg,
    imageAlt: 'Portrait of Neurologist Dr. K. Aravind',
  },
  {
    id: 'DOC-203',
    fallbackName: 'Dr. M. Saravanan',
    designation: 'Senior Specialist',
    specialty: 'Joint & Spine Orthopedics',
    department: 'Orthopedics',
    fallbackExperience: 18,
    fallbackAvailability: 'Mon–Sat · 09:00 AM – 03:30 PM',
    image: doctorSaravananImg,
    imageAlt: 'Portrait of Orthopaedic Specialist Dr. M. Saravanan',
  },
  {
    id: 'DOC-204',
    fallbackName: 'Dr. V. Anitha',
    designation: 'Consultant Pediatrician',
    specialty: 'Child & Neonatal Care',
    department: 'Pediatrics',
    fallbackExperience: 11,
    fallbackAvailability: 'Mon–Sat · 09:00 AM – 04:30 PM',
    image: doctorPediatricsImg,
    imageAlt: 'Pediatrician caring for young patient in outpatient consultation room',
  },
  {
    id: 'DOC-206',
    fallbackName: 'Dr. P. Priya',
    designation: 'Consultant Dermatologist',
    specialty: 'Clinical Dermatology',
    department: 'Dermatology',
    fallbackExperience: 9,
    fallbackAvailability: 'Tue–Sat · 10:30 AM – 05:30 PM',
    image: doctorPriyaImg,
    imageAlt: 'Portrait of Dermatologist Dr. P. Priya',
  },
  {
    id: 'DOC-205',
    fallbackName: 'Dr. S. Karthikeyan',
    designation: 'Senior Physician',
    specialty: 'General & Preventive Medicine',
    department: 'General Medicine',
    fallbackExperience: 20,
    fallbackAvailability: 'Mon–Sat · 08:30 AM – 05:00 PM',
    image: doctorKarthikeyanImg,
    imageAlt: 'Portrait of General Physician Dr. S. Karthikeyan',
  },
  {
    id: 'DOC-209',
    fallbackName: 'Dr. R. Kavitha',
    designation: 'Consultant Gynecologist',
    specialty: 'Women & Maternal Care',
    department: 'Gynaecology',
    fallbackExperience: 13,
    fallbackAvailability: 'Mon–Sat · 10:30 AM – 05:30 PM',
    image: doctorKavithaImg,
    imageAlt: 'Specialist reviewing clinical scan with patient care team',
  },
  {
    id: 'DOC-207',
    fallbackName: 'Dr. R. Siddharth',
    designation: 'Consultant Specialist',
    specialty: 'ENT & Head-Neck Care',
    department: 'ENT',
    fallbackExperience: 12,
    fallbackAvailability: 'Mon–Fri · 09:30 AM – 04:00 PM',
    image: doctorSiddharthImg,
    imageAlt: 'Portrait of ENT Specialist Dr. R. Siddharth',
  },
];

function wrapOffset(val, width) {
  if (width <= 0) return 0;
  let next = val % width;
  if (next > 0) next -= width;
  if (next <= -width) next += width;
  return next;
}

function DoctorPortraitCard({ profile, widthPx, isClone = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  const isAvailable = profile.status === 'Available';
  const dotColor = isAvailable ? 'bg-[#16A37A]' : 'bg-[#E5A329]';

  return (
    <article
      aria-hidden={isClone ? 'true' : undefined}
      style={{ width: `${widthPx}px` }}
      className="group shrink-0 select-none"
    >
      {/* Clean Editorial Portrait — No Heavy Box Container */}
      <div className="relative w-full aspect-[4/5] overflow-hidden rounded-2xl bg-[#EAEFF3]">
        {imgFailed ? (
          <div className="w-full h-full flex items-center justify-center text-[#147F80]">
            <Stethoscope className="w-10 h-10" aria-hidden="true" />
          </div>
        ) : (
          <img
            src={profile.image}
            alt={profile.imageAlt}
            loading="lazy"
            draggable={false}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[center_18%] transition-transform duration-500 ease-out group-hover:scale-[1.04] pointer-events-none"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#172B3A]/20 to-transparent"
        />
      </div>

      {/* Editorial Typographic Profile Block */}
      <div className="pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#147F80] truncate">
            {profile.department}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#172B3A] shrink-0">
            <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
            <span>{profile.status}</span>
          </span>
        </div>

        <h3 className="mt-1.5 text-[19.5px] sm:text-[21px] font-semibold tracking-[-0.022em] text-[#172B3A] group-hover:text-[#147F80] transition-colors leading-snug">
          {profile.name}
        </h3>

        <p className="mt-0.5 text-[13.5px] font-medium text-[#334758] leading-snug">
          {profile.designation}
          <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
          <span className="text-[#526577] font-normal">{profile.specialty}</span>
        </p>

        <div className="mt-3 pt-2.5 border-t border-[#E5EDF1] flex items-center justify-between gap-2 text-[12px] text-[#64748B]">
          <span className="font-medium text-[#172B3A] tabular-nums">
            {profile.experienceYears} Yrs Experience
          </span>
          <span className="truncate">{profile.availability}</span>
        </div>
      </div>
    </article>
  );
}

export default function DoctorsInfiniteCarousel() {
  const shouldReduceMotion = useReducedMotion();
  const { doctors = [] } = useHospital();

  const profiles = useMemo(() => {
    return SPECIALIST_DISPLAY_ROSTER.map((item) => {
      const liveMatch = doctors.find((d) => d.id === item.id);
      return {
        ...item,
        name: liveMatch?.name || item.fallbackName,
        department: liveMatch?.department || item.department,
        experienceYears: liveMatch?.experience || item.fallbackExperience,
        availability: liveMatch?.availability || item.fallbackAvailability,
        status: liveMatch?.status || 'Available',
      };
    });
  }, [doctors]);

  const viewportRef = useRef(null);
  const setRef = useRef(null);
  const x = useMotionValue(0);

  const [viewportWidth, setViewportWidth] = useState(1180);
  const [setWidth, setSetWidth] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const nudgeAnimRef = useRef(null);

  const layout = useMemo(() => {
    let gap = 28;
    let visibleCount = 3.35;

    if (viewportWidth < 640) {
      gap = 16;
      visibleCount = 1.15;
    } else if (viewportWidth < 1024) {
      gap = 22;
      visibleCount = 2.25;
    }

    const totalVisibleGaps = Math.max(0, Math.floor(visibleCount)) * gap;
    const cardWidth = Math.round(
      Math.max(245, Math.min(340, (viewportWidth - totalVisibleGaps) / visibleCount))
    );
    const stride = cardWidth + gap;
    return { gap, cardWidth, stride };
  }, [viewportWidth]);

  useEffect(() => {
    const measure = () => {
      if (viewportRef.current) {
        const vw = viewportRef.current.getBoundingClientRect().width;
        if (vw > 0) setViewportWidth(vw);
      }
      if (setRef.current) {
        const sw = setRef.current.getBoundingClientRect().width;
        if (sw > 0) {
          setSetWidth(sw);
          x.set(wrapOffset(x.get(), sw));
        }
      }
    };

    measure();
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      if (viewportRef.current) observer.observe(viewportRef.current);
      if (setRef.current) observer.observe(setRef.current);
    }
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [layout.cardWidth, x]);

  // Continuous seamless auto-scroll running independently from the Hospital Carousel
  useAnimationFrame((_, delta) => {
    if (shouldReduceMotion || isHovered || isDragging || setWidth <= 0) return;

    const safeDelta = Math.min(delta, 50);
    const step = (26 * safeDelta) / 1000;
    x.set(wrapOffset(x.get() - step, setWidth));
  });

  const handleManualNudge = (direction) => {
    if (setWidth <= 0) return;
    nudgeAnimRef.current?.stop();
    const deltaX = direction === 'prev' ? layout.stride : -layout.stride;
    const startVal = x.get();
    const targetVal = startVal + deltaX;

    if (shouldReduceMotion) {
      x.set(wrapOffset(targetVal, setWidth));
      return;
    }

    nudgeAnimRef.current = animate(startVal, targetVal, {
      duration: 0.45,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        x.set(wrapOffset(latest, setWidth));
      },
    });
  };

  return (
    <section
      aria-label="Doctor Spotlight Carousel"
      className="bg-[#FAFBFC] border-b border-[#E5EDF1] py-20 sm:py-24 lg:py-28 overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Editorial Heading & Independent Controls */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14"
        >
          <div className="max-w-[650px]">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3">
              DOCTOR SPOTLIGHT
            </p>
            <h2 className="text-[32px] sm:text-[40px] lg:text-[46px] font-semibold tracking-[-0.032em] leading-[1.08] text-[#172B3A]">
              Meet the People Behind Better Care.
            </h2>
            <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#526577]">
              Discover experienced healthcare professionals across different medical specialties.
            </p>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
            <span className="text-[12px] text-[#64748B] hidden sm:inline">
              Demonstration specialist directory &middot; Hover or drag
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleManualNudge('prev')}
                aria-label="Scroll doctor profiles backward"
                className="w-11 h-11 rounded-full border border-[#DCE5EA] bg-white hover:border-[#147F80] hover:text-[#147F80] flex items-center justify-center text-[#172B3A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/40"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleManualNudge('next')}
                aria-label="Scroll doctor profiles forward"
                className="w-11 h-11 rounded-full border border-[#DCE5EA] bg-white hover:border-[#147F80] hover:text-[#147F80] flex items-center justify-center text-[#172B3A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/40"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Full-Width Continuous Seamless Infinite Doctor Track */}
      <div
        ref={viewportRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsDragging(false);
        }}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        className="relative max-w-[1320px] mx-auto px-6 lg:px-10"
      >
        {shouldReduceMotion ? (
          <div className="overflow-x-auto pb-4">
            <div className="flex w-max items-stretch" style={{ gap: `${layout.gap}px` }}>
              {profiles.map((profile) => (
                <DoctorPortraitCard
                  key={profile.id}
                  profile={profile}
                  widthPx={layout.cardWidth}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y">
            {/* Soft Left/Right Vignettes on Desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#FAFBFC] to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#FAFBFC] to-transparent z-10"
            />

            <motion.div
              style={{ x, willChange: 'transform' }}
              onPanStart={() => {
                nudgeAnimRef.current?.stop();
                setIsDragging(true);
              }}
              onPan={(_, info) => {
                if (setWidth <= 0) return;
                x.set(wrapOffset(x.get() + info.delta.x, setWidth));
              }}
              onPanEnd={() => setIsDragging(false)}
              className="flex w-max items-stretch"
            >
              {/* Primary Track */}
              <div
                ref={setRef}
                className="flex shrink-0 items-stretch"
                style={{ gap: `${layout.gap}px`, paddingRight: `${layout.gap}px` }}
              >
                {profiles.map((profile) => (
                  <DoctorPortraitCard
                    key={`doc-set1-${profile.id}`}
                    profile={profile}
                    widthPx={layout.cardWidth}
                  />
                ))}
              </div>

              {/* Seamless Loop Duplicate Set 2 */}
              <div
                aria-hidden="true"
                className="flex shrink-0 items-stretch"
                style={{ gap: `${layout.gap}px`, paddingRight: `${layout.gap}px` }}
              >
                {profiles.map((profile) => (
                  <DoctorPortraitCard
                    key={`doc-set2-${profile.id}`}
                    profile={profile}
                    widthPx={layout.cardWidth}
                    isClone
                  />
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
