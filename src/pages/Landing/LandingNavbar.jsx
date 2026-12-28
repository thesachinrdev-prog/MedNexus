import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Menu,
  X,
  Users,
  Stethoscope,
  CalendarClock,
  Building2,
} from 'lucide-react';
import mednexusLogo from '../../assets/mednexus-logo.png';
import { EASE_OUT } from '../../utils/motion';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'solutions', label: 'Solutions', hasDropdown: true },
  { id: 'modules', label: 'Modules' },
  { id: 'features', label: 'Features' },
  { id: 'contact', label: 'Contact' },
];

export const SOLUTION_ITEMS = [
  {
    id: 'patient-management',
    number: '01',
    title: 'Patient Management',
    description: 'Manage registration, patient profiles, and medical records.',
    targetId: 'solutions',
    icon: Users,
  },
  {
    id: 'clinical-management',
    number: '02',
    title: 'Clinical Management',
    description: 'Coordinate doctors, appointments, consultations, and patient information.',
    targetId: 'solutions',
    icon: Stethoscope,
  },
  {
    id: 'hospital-operations',
    number: '03',
    title: 'Hospital Operations',
    description: 'Manage OP, IP, admissions, beds, and wards.',
    targetId: 'solutions',
    icon: CalendarClock,
  },
  {
    id: 'administration',
    number: '04',
    title: 'Administration',
    description: 'Manage billing, pharmacy, laboratory, and reporting activities.',
    targetId: 'solutions',
    icon: Building2,
  },
];

export function scrollToLandingSection(sectionId) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(sectionId);
  if (!el) return;
  const headerOffset = 72;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

export default function LandingNavbar() {
  const shouldReduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const closeTimeoutRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      if (y < 240) {
        setActiveSection('home');
        return;
      }

      const sectionOrder = ['contact', 'features', 'modules', 'solutions', 'about'];
      const probeOffset = 180;
      for (const id of sectionOrder) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top;
          if (top <= probeOffset) {
            setActiveSection(id);
            return;
          }
        }
      }
      setActiveSection('home');
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSolutionsOpen(false);
        setMobileOpen(false);
      }
    };

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSolutionsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleNavAction = useCallback((sectionId) => {
    setActiveSection(sectionId);
    setSolutionsOpen(false);
    setMobileOpen(false);
    scrollToLandingSection(sectionId);
  }, []);

  const openDropdown = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setSolutionsOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setSolutionsOpen(false);
    }, 120);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-[#E5EDF1]'
            : 'bg-[#FAFBFC]/90 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="max-w-[1320px] h-[72px] mx-auto px-6 lg:px-10 flex items-center justify-between gap-6">
          {/* LEFT: BRAND IDENTITY */}
          <Link
            to="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavAction('home');
            }}
            className="flex items-center gap-3 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/40 rounded-md"
          >
            <img
              src={mednexusLogo}
              alt="MedNexus"
              className="w-8 h-8 rounded-md object-cover ring-1 ring-[#E5EDF1] shrink-0"
            />
            <div className="flex flex-col leading-none">
              <span className="text-[16.5px] font-semibold tracking-[-0.025em] text-[#172B3A] group-hover:text-[#147F80] transition-colors">
                MedNexus
              </span>
              <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#64748B] mt-1">
                Healthcare Intelligence
              </span>
            </div>
          </Link>

          {/* CENTER: EDITORIAL NAVIGATION */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.id}
                    ref={dropdownRef}
                    className="relative h-[72px] flex items-center"
                    onMouseEnter={openDropdown}
                    onMouseLeave={scheduleCloseDropdown}
                  >
                    <button
                      type="button"
                      aria-expanded={solutionsOpen}
                      aria-haspopup="true"
                      onClick={() => setSolutionsOpen((prev) => !prev)}
                      className={`relative h-full inline-flex items-center gap-1.5 text-[13.5px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/40 ${
                        isActive || solutionsOpen
                          ? 'text-[#172B3A]'
                          : 'text-[#64748B] hover:text-[#172B3A]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-150 ${
                          solutionsOpen ? 'rotate-180 text-[#147F80]' : ''
                        }`}
                      />
                      {isActive && (
                        <motion.span
                          layoutId={shouldReduceMotion ? undefined : 'navActiveBar'}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#147F80]"
                        />
                      )}
                    </button>

                    <AnimatePresence>
                      {solutionsOpen && (
                        <motion.div
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+4px)] w-[390px] rounded-xl bg-white border border-[#E5EDF1] shadow-[0_24px_48px_-18px_rgba(23,43,58,0.16)] p-2 z-50"
                        >
                          <div className="px-3 py-2 border-b border-[#F1F5F8] mb-1">
                            <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#64748B]">
                              Core Platform Solutions
                            </p>
                          </div>
                          <div className="divide-y divide-[#F4F7F9]">
                            {SOLUTION_ITEMS.map((solution) => {
                              const Icon = solution.icon;
                              return (
                                <button
                                  key={solution.id}
                                  type="button"
                                  onClick={() => handleNavAction(solution.targetId)}
                                  className="w-full text-left flex items-start gap-3 px-3 py-2.5 hover:bg-[#FAFBFC] transition-colors group rounded-lg"
                                >
                                  <span className="mt-0.5 text-[11px] font-semibold tracking-[0.08em] text-[#147F80] w-5 shrink-0">
                                    {solution.number}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className="text-[13.5px] font-semibold text-[#172B3A] group-hover:text-[#147F80] transition-colors">
                                        {solution.title}
                                      </p>
                                      <Icon className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#147F80] transition-colors" />
                                    </div>
                                    <p className="text-[12px] text-[#64748B] leading-snug mt-0.5">
                                      {solution.description}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavAction(item.id)}
                  className={`relative h-[72px] inline-flex items-center text-[13.5px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/40 ${
                    isActive
                      ? 'text-[#172B3A]'
                      : 'text-[#64748B] hover:text-[#172B3A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId={shouldReduceMotion ? undefined : 'navActiveBar'}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#147F80]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* RIGHT: AUTH & PORTAL */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <Link
              to="/login"
              className="text-[13.5px] font-medium text-[#172B3A] hover:text-[#147F80] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/40 rounded px-1 py-1"
            >
              Login
            </Link>

            <Link
              to="/portal"
              className="group inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#172B3A] hover:bg-[#147F80] text-[13.5px] font-medium text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/50"
            >
              <span>Explore Platform</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* MOBILE TRIGGER */}
          <div className="flex lg:hidden items-center gap-3">
            <Link
              to="/login"
              className="text-[13px] font-medium text-[#172B3A] hover:text-[#147F80]"
            >
              Login
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E5EDF1] bg-white text-[#172B3A] hover:border-[#147F80] transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#172B3A]/40 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={shouldReduceMotion ? { opacity: 1 } : { x: '100%' }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              aria-label="Mobile navigation"
              className="fixed top-0 right-0 bottom-0 w-full max-w-[340px] bg-white border-l border-[#E5EDF1] flex flex-col z-50"
            >
              <div className="h-[72px] px-6 border-b border-[#E5EDF1] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={mednexusLogo}
                    alt="MedNexus"
                    className="w-8 h-8 rounded-md object-cover ring-1 ring-[#E5EDF1]"
                  />
                  <div className="leading-none">
                    <p className="text-[15px] font-semibold text-[#172B3A]">MedNexus</p>
                    <p className="text-[9.5px] font-semibold tracking-[0.14em] uppercase text-[#64748B] mt-0.5">
                      Healthcare Intelligence
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-8 h-8 rounded-full border border-[#E5EDF1] flex items-center justify-center text-[#64748B] hover:text-[#172B3A]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-1">
                {NAV_LINKS.map((item) => {
                  if (item.hasDropdown) {
                    return (
                      <div key={item.id} className="border-b border-[#F1F5F8] pb-2 mb-1">
                        <button
                          type="button"
                          onClick={() => setMobileSolutionsOpen((prev) => !prev)}
                          className="w-full flex items-center justify-between px-2 py-3 text-[15px] font-medium text-[#172B3A]"
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#64748B] transition-transform ${
                              mobileSolutionsOpen ? 'rotate-180 text-[#147F80]' : ''
                            }`}
                          />
                        </button>
                        {mobileSolutionsOpen && (
                          <div className="pl-3 space-y-1 pb-2">
                            {SOLUTION_ITEMS.map((solution) => (
                              <button
                                key={solution.id}
                                type="button"
                                onClick={() => handleNavAction(solution.targetId)}
                                className="w-full text-left flex items-center gap-2.5 px-2 py-2 text-[13.5px] text-[#526577] hover:text-[#147F80]"
                              >
                                <span className="text-[11px] font-semibold text-[#147F80]">
                                  {solution.number}
                                </span>
                                <span>{solution.title}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavAction(item.id)}
                      className={`w-full text-left flex items-center justify-between px-2 py-3 border-b border-[#F1F5F8] text-[15px] font-medium transition-colors ${
                        isActive ? 'text-[#147F80]' : 'text-[#172B3A]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#147F80]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 border-t border-[#E5EDF1] bg-[#FAFBFC] space-y-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full h-10 inline-flex items-center justify-center rounded-full border border-[#DCE5EA] bg-white text-[13.5px] font-medium text-[#172B3A]"
                >
                  Login
                </Link>
                <Link
                  to="/portal"
                  onClick={() => setMobileOpen(false)}
                  className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-full bg-[#172B3A] hover:bg-[#147F80] text-[13.5px] font-medium text-white transition-colors"
                >
                  <span>Explore Platform</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
