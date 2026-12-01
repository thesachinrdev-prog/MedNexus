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
  Stethoscope,
  FlaskConical,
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
    desc: 'Unified EHR, OP/IP flows & doctor schedules',
    href: '#modules',
    route: '/patients',
    icon: Users,
  },
  {
    title: 'Ward & Bed Telemetry',
    desc: 'Real-time ICU, general & private ward capacity',
    href: '#features',
    route: '/bed-management',
    icon: Bed,
  },
  {
    title: 'Diagnostics & Pharmacy',
    desc: 'Lab specimen tracking & batch inventory control',
    href: '#modules',
    route: '/laboratory',
    icon: FlaskConical,
  },
  {
    title: 'Revenue & Analytics',
    desc: 'Itemized GST billing & executive BI dashboards',
    href: '#features',
    route: '/billing',
    icon: ReceiptIndianRupee,
  },
];

export default function LandingNavbar() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const sections = ['home', 'about', 'solutions', 'modules', 'features', 'contact'];
      const scrollPos = window.scrollY + 120;
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSolutionsOpen(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mousedown', onOutsideClick);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', onOutsideClick);
    };
  }, []);

  const handleAnchorClick = (e, id) => {
    e.preventDefault();
    setSolutionsOpen(false);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(16,28,44,0.06)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Logo + Brand + Descriptor */}
        <a
          href="#home"
          onClick={(e) => handleAnchorClick(e, 'home')}
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <img
            src={mednexusLogo}
            alt="MedNexus Logo"
            className="w-9 h-9 rounded-xl object-cover shadow-sm ring-1 ring-slate-200/80"
          />
          <div className="leading-none">
            <span className="text-[16px] font-bold tracking-tight text-navy-900 group-hover:text-teal-700 transition-colors">
              MedNexus
            </span>
            <p className="text-[10px] font-medium text-slate-500 mt-0.5">
              Healthcare Operations Platform
            </p>
          </div>
        </a>

        {/* Center: Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1" ref={dropdownRef}>
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            if (link.hasDropdown) {
              return (
                <div key={link.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setSolutionsOpen((o) => !o)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'text-teal-700 bg-teal-50/70'
                        : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100/70'
                    }`}
                  >
                    {link.label}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        solutionsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {solutionsOpen && (
                    <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-[420px] bg-white rounded-2xl border border-slate-200/90 shadow-xl p-3 grid grid-cols-1 gap-1 z-50">
                      {SOLUTION_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.title}
                            type="button"
                            onClick={() => {
                              setSolutionsOpen(false);
                              navigate(item.route);
                            }}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 text-left transition-colors group"
                          >
                            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-ink-primary">{item.title}</p>
                              <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-teal-600 mt-1 transition-colors" />
                          </button>
                        );
                      })}
                      <div className="mt-1 pt-2 border-t border-slate-100 flex items-center justify-between px-2">
                        <a
                          href="#solutions"
                          onClick={(e) => handleAnchorClick(e, 'solutions')}
                          className="text-[11px] font-semibold text-teal-700 hover:underline"
                        >
                          View all solution pillars →
                        </a>
                        <Link
                          to="/analytics"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-navy-900"
                        >
                          <BarChart3 className="w-3 h-3" /> Live Analytics
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.id)}
                className={`px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'text-teal-700 bg-teal-50/70'
                    : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100/70'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Login & Primary CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link
            to="/dashboard"
            className="px-3.5 py-2 rounded-lg text-[13px] font-semibold text-navy-900 hover:bg-slate-100/80 transition-colors"
          >
            Login
          </Link>
          <a
            href="#modules"
            onClick={(e) => handleAnchorClick(e, 'modules')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-navy-900 text-white hover:bg-navy-800 shadow-sm transition-all"
          >
            Explore Platform
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden p-2 rounded-lg text-navy-900 hover:bg-slate-100 transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 shadow-lg px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold ${
                  activeSection === link.id
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center gap-2.5">
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="flex-1 py-2.5 text-center rounded-lg border border-slate-200 text-xs font-semibold text-navy-900"
            >
              Login to Dashboard
            </Link>
            <a
              href="#modules"
              onClick={(e) => handleAnchorClick(e, 'modules')}
              className="flex-1 py-2.5 text-center rounded-lg bg-teal-600 text-white text-xs font-semibold"
            >
              Explore Platform
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
