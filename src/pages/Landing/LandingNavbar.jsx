import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Users,
  Bed,
  ReceiptIndianRupee,
  BarChart3,
  FlaskConical,
  Activity,
  ShieldCheck,
} from 'lucide-react';

import mednexusLogo from '../../assets/mednexus-logo.png';

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'solutions', label: 'Solutions', href: '#solutions', hasDropdown: true },
  { id: 'modules', label: 'Modules', href: '#modules' },
  { id: 'features', label: 'Features', href: '#features' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

const SOLUTION_ITEMS = [
  {
    title: 'Clinical & Patient Care',
    desc: 'Unified patient records and doctor management.',
    route: '/patients',
    icon: Users,
    color: 'bg-teal-50 text-teal-700',
  },
  {
    title: 'Ward & Bed Management',
    desc: 'Monitor beds, wards and hospital capacity.',
    route: '/bed-management',
    icon: Bed,
    color: 'bg-blue-50 text-blue-700',
  },
  {
    title: 'Diagnostics & Pharmacy',
    desc: 'Manage laboratory and pharmacy operations.',
    route: '/laboratory',
    icon: FlaskConical,
    color: 'bg-violet-50 text-violet-700',
  },
  {
    title: 'Revenue & Analytics',
    desc: 'Billing, financial insights and reports.',
    route: '/billing',
    icon: ReceiptIndianRupee,
    color: 'bg-amber-50 text-amber-700',
  },
];

export default function LandingNavbar() {
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dropdownRef = useRef(null);
  const mobileRef = useRef(null);

  // Scroll detection and active section tracking
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 30);

          const sections = NAV_LINKS.map((link) => link.id);
          const scrollPosition = window.scrollY + 180;

          let currentSection = 'home';

          sections.forEach((id) => {
            const section = document.getElementById(id);

            if (section && section.offsetTop <= scrollPosition) {
              currentSection = id;
            }
          });

          setActiveSection(currentSection);
          ticking = false;
        });

        ticking = true;
      }
    };

    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setSolutionsOpen(false);
      }

      if (
        mobileRef.current &&
        !mobileRef.current.contains(event.target)
      ) {
        setMobileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSolutionsOpen(false);
        setMobileOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Smooth section navigation
  const handleAnchorClick = (event, id) => {
    event.preventDefault();

    setSolutionsOpen(false);
    setMobileOpen(false);

    const section = document.getElementById(id);

    if (section) {
      section.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const handleSolutionNavigation = (route) => {
    setSolutionsOpen(false);
    setMobileOpen(false);
    navigate(route);
  };

  return (
    <>
      {/* NAVBAR */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5 pt-3">

        <div
          className={`
            relative mx-auto max-w-[1380px]
            rounded-2xl border
            transition-all duration-500 ease-out
            ${
              scrolled
                ? 'bg-white/90 border-slate-200/80 shadow-[0_12px_40px_rgba(15,23,42,0.09)] backdrop-blur-2xl'
                : 'bg-white/75 border-white/70 shadow-[0_4px_25px_rgba(15,23,42,0.035)] backdrop-blur-xl'
            }
          `}
        >
          <div className="h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-5">

            {/* BRAND */}
            <a
              href="#home"
              onClick={(e) => handleAnchorClick(e, 'home')}
              className="flex items-center gap-3 shrink-0 group"
            >
              <div className="relative">
                <img
                  src={mednexusLogo}
                  alt="MedNexus"
                  className="
                    w-10 h-10 object-cover rounded-xl
                    transition-transform duration-300
                    group-hover:scale-105
                  "
                />

              </div>

              <div className="leading-none">
                <span className="
                  block text-[19px] font-extrabold tracking-[-0.8px]
                  text-slate-950
                  group-hover:text-teal-700 transition-colors
                ">
                  MedNexus
                </span>

                <span className="
                  block text-[9px] font-semibold
                  tracking-[1.5px] uppercase
                  text-slate-400 mt-1.5
                ">
                  Healthcare Intelligence
                </span>
              </div>
            </a>

            {/* DESKTOP NAVIGATION */}
            <nav
              ref={dropdownRef}
              className="hidden lg:flex items-center gap-1"
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;

                if (link.hasDropdown) {
                  return (
                    <div key={link.id} className="relative">

                      <button
                        type="button"
                        onClick={() => setSolutionsOpen((prev) => !prev)}
                        aria-expanded={solutionsOpen}
                        className={`
                          relative inline-flex items-center gap-1.5
                          px-3.5 py-2.5 rounded-xl
                          text-[13px] font-semibold
                          transition-all duration-300
                          ${
                            isActive || solutionsOpen
                              ? 'text-teal-700 bg-teal-50'
                              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80'
                          }
                        `}
                      >
                        Solutions

                        <ChevronDown
                          size={14}
                          className={`
                            transition-transform duration-300
                            ${solutionsOpen ? 'rotate-180' : ''}
                          `}
                        />
                      </button>

                      {/* SOLUTIONS DROPDOWN */}
                      <div
                        className={`
                          absolute top-full left-1/2 -translate-x-1/2
                          pt-4 w-[440px]
                          transition-all duration-300 origin-top
                          ${
                            solutionsOpen
                              ? 'opacity-100 translate-y-0 visible scale-100'
                              : 'opacity-0 -translate-y-2 invisible scale-[0.98]'
                          }
                        `}
                      >
                        <div className="
                          bg-white/95 backdrop-blur-2xl
                          rounded-[22px]
                          border border-slate-200/80
                          shadow-[0_24px_70px_rgba(15,23,42,0.14)]
                          p-3
                        ">

                          <div className="px-3 pt-2 pb-3">
                            <p className="
                              text-[10px] font-bold uppercase
                              tracking-[1.8px] text-slate-400
                            ">
                              Explore Solutions
                            </p>

                            <p className="
                              text-[13px] text-slate-600 mt-1
                            ">
                              Everything your hospital needs, connected.
                            </p>
                          </div>

                          <div className="space-y-1">
                            {SOLUTION_ITEMS.map((item) => {
                              const Icon = item.icon;

                              return (
                                <button
                                  key={item.title}
                                  type="button"
                                  onClick={() =>
                                    handleSolutionNavigation(item.route)
                                  }
                                  className="
                                    w-full flex items-center gap-3
                                    p-3 rounded-2xl text-left
                                    hover:bg-slate-50
                                    transition-all duration-200
                                    group
                                  "
                                >
                                  <div className={`
                                    w-11 h-11 rounded-xl
                                    flex items-center justify-center
                                    shrink-0 transition-transform duration-300
                                    group-hover:scale-105
                                    ${item.color}
                                  `}>
                                    <Icon size={19} />
                                  </div>

                                  <div className="flex-1 min-w-0">
                                    <p className="
                                      text-[13px] font-bold
                                      text-slate-900
                                      group-hover:text-teal-700
                                      transition-colors
                                    ">
                                      {item.title}
                                    </p>

                                    <p className="
                                      text-[11px] text-slate-500
                                      mt-1 leading-relaxed
                                    ">
                                      {item.desc}
                                    </p>
                                  </div>

                                  <ArrowRight
                                    size={15}
                                    className="
                                      text-slate-300
                                      group-hover:text-teal-600
                                      group-hover:translate-x-1
                                      transition-all duration-200
                                    "
                                  />
                                </button>
                              );
                            })}
                          </div>

                          <div className="
                            mt-2 pt-3 px-3 pb-1
                            border-t border-slate-100
                            flex items-center justify-between
                          ">
                            <a
                              href="#solutions"
                              onClick={(e) =>
                                handleAnchorClick(e, 'solutions')
                              }
                              className="
                                text-[11px] font-bold text-teal-700
                                hover:text-teal-800 transition-colors
                              "
                            >
                              View all solutions →
                            </a>

                            <Link
                              to="/analytics"
                              onClick={() => setSolutionsOpen(false)}
                              className="
                                flex items-center gap-1.5
                                text-[11px] font-semibold
                                text-slate-500 hover:text-slate-900
                                transition-colors
                              "
                            >
                              <BarChart3 size={13} />
                              Analytics
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) =>
                      handleAnchorClick(e, link.id)
                    }
                    className={`
                      relative px-3.5 py-2.5 rounded-xl
                      text-[13px] font-semibold
                      transition-all duration-300
                      ${
                        isActive
                          ? 'text-teal-700 bg-teal-50'
                          : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80'
                      }
                    `}
                  >
                    {link.label}

                    {isActive && (
                      <span className="
                        absolute bottom-0.5 left-1/2
                        -translate-x-1/2
                        w-1 h-1 rounded-full bg-teal-600
                      " />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* DESKTOP ACTIONS */}
            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <Link
                to="/login"
                className="
                  inline-flex items-center justify-center
                  px-4 py-2.5 rounded-xl
                  text-[12.5px] font-bold text-[#147F80]
                  border border-[#147F80]/25 bg-[#F0FDFA]/70
                  hover:bg-[#147F80] hover:text-white hover:border-[#147F80]
                  transition-all duration-300
                "
              >
                Login
              </Link>

              <Link
                to="/dashboard"
                className="
                  group inline-flex items-center gap-2
                  bg-slate-950 text-white
                  px-5 py-3 rounded-xl
                  text-[12px] font-bold
                  shadow-[0_5px_15px_rgba(15,23,42,0.14)]
                  hover:bg-teal-700
                  hover:shadow-[0_8px_24px_rgba(13,148,136,0.22)]
                  transition-all duration-300
                "
              >
                Explore Platform

                <ArrowRight
                  size={14}
                  className="
                    transition-transform duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>
            </div>

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              className="
                lg:hidden w-10 h-10
                flex items-center justify-center
                rounded-xl border border-slate-200
                text-slate-800 bg-white
                hover:bg-slate-50
                transition-all duration-200
              "
            >
              {mobileOpen ? (
                <X size={20} />
              ) : (
                <Menu size={20} />
              )}
            </button>
          </div>

          {/* MOBILE NAVIGATION */}
          <div
            ref={mobileRef}
            className={`
              lg:hidden overflow-hidden
              transition-all duration-500 ease-in-out
              ${
                mobileOpen
                  ? 'max-h-[750px] opacity-100'
                  : 'max-h-0 opacity-0 pointer-events-none'
              }
            `}
          >
            <div className="
              border-t border-slate-100
              px-4 sm:px-6 py-5
              bg-white/95 rounded-b-2xl
            ">

              <div className="space-y-1">
                {NAV_LINKS.map((link) => {
                  if (link.hasDropdown) {
                    return (
                      <div key={link.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setSolutionsOpen((prev) => !prev)
                          }
                          className="
                            w-full flex items-center justify-between
                            px-4 py-3 rounded-xl
                            text-[13px] font-semibold
                            text-slate-700 hover:bg-slate-50
                          "
                        >
                          Solutions

                          <ChevronDown
                            size={16}
                            className={`
                              transition-transform duration-300
                              ${solutionsOpen ? 'rotate-180' : ''}
                            `}
                          />
                        </button>

                        <div
                          className={`
                            overflow-hidden transition-all duration-300
                            ${
                              solutionsOpen
                                ? 'max-h-[350px] opacity-100'
                                : 'max-h-0 opacity-0'
                            }
                          `}
                        >
                          <div className="ml-3 pl-3 border-l border-slate-200 space-y-1 py-1">
                            {SOLUTION_ITEMS.map((item) => {
                              const Icon = item.icon;

                              return (
                                <button
                                  key={item.title}
                                  type="button"
                                  onClick={() =>
                                    handleSolutionNavigation(item.route)
                                  }
                                  className="
                                    w-full flex items-center gap-3
                                    px-3 py-2.5 rounded-xl
                                    text-left hover:bg-slate-50
                                  "
                                >
                                  <Icon
                                    size={16}
                                    className="text-teal-700"
                                  />

                                  <span className="
                                    text-[12px] font-medium text-slate-700
                                  ">
                                    {item.title}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={(e) =>
                        handleAnchorClick(e, link.id)
                      }
                      className={`
                        block px-4 py-3 rounded-xl
                        text-[13px] font-semibold
                        transition-colors duration-200
                        ${
                          activeSection === link.id
                            ? 'bg-teal-50 text-teal-700'
                            : 'text-slate-700 hover:bg-slate-50'
                        }
                      `}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </div>

              <div className="
                grid grid-cols-2 gap-3
                mt-5 pt-5 border-t border-slate-100
              ">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="
  flex items-center justify-center
  py-3 px-4 rounded-xl
  bg-[#0F766E] border border-[#0F766E]
  text-[12px] font-semibold text-white
  shadow-sm shadow-[#0F766E]/10
  hover:bg-[#115E59] hover:border-[#115E59]
  hover:shadow-md hover:shadow-[#0F766E]/15
  active:scale-[0.98]
  transition-all duration-200 ease-out
"
                >
                  Login
                </Link>

                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="
                    flex items-center justify-center gap-2
                    py-3 rounded-xl
                    bg-slate-950 text-white
                    text-[12px] font-bold
                    hover:bg-teal-700 transition-colors
                  "
                >
                  Explore Platform
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="
                flex items-center justify-center gap-2
                mt-5 text-[10px] font-medium text-slate-400
              ">
                <ShieldCheck size={13} className="text-teal-600" />
                <span>Connected healthcare operations</span>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}