import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  HelpCircle,
  Clock,
  ExternalLink,
} from 'lucide-react';

import { useHospital } from '../../context/HospitalContext';
import mednexusLogo from '../../assets/mednexus-logo.png';
import Modal from '../../components/common/Modal';

const FOOTER_FAQS = [
  {
    q: 'What does MedNexus manage across a hospital?',
    a: 'MedNexus unifies patient registration and EHR profiles, doctor schedules, appointment conflict prevention, outpatient tokens, inpatient admissions, 5-ward bed tracking, laboratory orders, pharmacy inventory, GST billing, and operational analytics in one shared workspace.',
  },
  {
    q: 'Which user roles are supported in the platform?',
    a: 'MedNexus provides dedicated role-scoped portals for Healthcare Administrators, Doctors, Receptionists (Front Desk Coordinators), and Patients, accessible from the Role Portal or Sign In page.',
  },
  {
    q: 'How are clinical and operational modules connected?',
    a: 'All modules read and write to a centralized HospitalContext state. Registering a patient, booking an appointment, completing a consultation, issuing a lab request, dispensing medicine, or discharging an inpatient updates related records and dashboards immediately.',
  },
  {
    q: 'How is data handled in this environment?',
    a: 'This web application runs as an interactive frontend demonstration using curated hospital mock datasets and browser-local state. Do not enter real protected health information.',
  },
];

const PLATFORM_LINKS = [
  { label: 'Overview', anchor: 'home' },
  { label: 'Patient Management', to: '/patients' },
  { label: 'Doctor Management', to: '/doctors' },
  { label: 'Appointments', to: '/appointments' },
  { label: 'Hospital Operations', to: '/bed-management' },
  { label: 'Analytics & Reports', to: '/analytics' },
];

const SOLUTIONS_LINKS = [
  { label: 'For Hospitals', anchor: 'solutions' },
  { label: 'For Doctors', to: '/doctor/dashboard' },
  { label: 'For Receptionists', to: '/receptionist/dashboard' },
  { label: 'For Healthcare Administrators', to: '/admin/dashboard' },
];

function FooterNavItem({ item, onAnchor }) {
  const baseClass =
    'group inline-flex items-center gap-1.5 py-1 text-[13px] font-medium text-[#94A3B8] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:text-[#2DD4BF] focus-visible:underline';

  if (item.to) {
    return (
      <Link to={item.to} className={baseClass}>
        <span className="transition-transform duration-200 group-hover:translate-x-0.5">
          {item.label}
        </span>
      </Link>
    );
  }

  if (item.anchor) {
    return (
      <a
        href={`#${item.anchor}`}
        onClick={(e) => {
          e.preventDefault();
          onAnchor(item.anchor);
        }}
        className={baseClass}
      >
        <span className="transition-transform duration-200 group-hover:translate-x-0.5">
          {item.label}
        </span>
      </a>
    );
  }

  return (
    <button type="button" onClick={item.onClick} className={baseClass}>
      <span className="transition-transform duration-200 group-hover:translate-x-0.5">
        {item.label}
      </span>
    </button>
  );
}

function FooterColumn({ id, title, openSection, onToggle, children }) {
  const isOpen = openSection === id;

  return (
    <div className="border-b border-white/[0.08] md:border-b-0">
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={isOpen}
        aria-controls={`footer-col-${id}`}
        className="flex w-full items-center justify-between py-3.5 text-left md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80] rounded-lg"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
          {title}
        </span>
        <ChevronDown
          size={15}
          className={`text-[#94A3B8] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#2DD4BF]' : ''
          }`}
        />
      </button>

      <h3 className="hidden md:block text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
        {title}
      </h3>

      <div
        id={`footer-col-${id}`}
        className={`${isOpen ? 'block pb-4' : 'hidden'} md:block md:mt-4 md:pb-0`}
      >
        {children}
      </div>
    </div>
  );
}

export default function LandingFooter() {
  const { settings } = useHospital();
  const reduceMotion = useReducedMotion();

  const [openMobileCol, setOpenMobileCol] = useState('platform');
  const [activeModal, setActiveModal] = useState(null);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const toggleMobileCol = (key) => {
    setOpenMobileCol((prev) => (prev === key ? null : key));
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const resourceLinks = [
    { label: 'About MedNexus', anchor: 'about' },
    { label: 'Contact Us', anchor: 'contact' },
    { label: 'Help & Support', onClick: () => setActiveModal('support') },
    { label: 'FAQs', onClick: () => setActiveModal('faq') },
  ];

  const currentYear = Math.max(2026, new Date().getFullYear());
  const telHref = `tel:${(settings.phone || '').replace(/\s+/g, '')}`;

  return (
    <>
      {/* =====================================================
          PRE-FOOTER ENTERPRISE CTA
      ===================================================== */}
      <section className="bg-white px-4 sm:px-6 lg:px-8 pt-4 pb-16 sm:pb-20">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-[#163A3E] bg-[#0B2427] px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-[#147F80]/70" />

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5EEAD4]">
                <ShieldCheck size={14} className="text-[#2DD4BF]" />
                <span>Unified Hospital Operations</span>
              </div>

              <h2 className="mt-3.5 text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.03em] leading-[1.18] text-white">
                Ready to Transform Your Hospital Operations?
              </h2>

              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#CBD5E1]">
                Bring your hospital workflows, patient care, and administration
                together with MedNexus.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/portal"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#147F80] px-6 py-3.5 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-[#189495] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2427]"
              >
                Get Started
                <ArrowRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>

              <button
                type="button"
                onClick={() => scrollToSection('modules')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-[13px] font-semibold text-white transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2427]"
              >
                Explore MedNexus
                <ArrowUpRight size={15} className="text-[#5EEAD4]" />
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* =====================================================
          ENTERPRISE FOOTER
      ===================================================== */}
      <footer
        aria-label="Site footer"
        className="border-t border-[#1E293B] bg-[#08131D] text-[#94A3B8]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-8 sm:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 pb-12 border-b border-white/[0.08]">
            {/* Brand Identity */}
            <div className="lg:col-span-4">
              <Link
                to="/"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('home');
                }}
                className="inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80] rounded-xl"
              >
                <img
                  src={mednexusLogo}
                  alt="MedNexus"
                  className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-[1.03]"
                />
                <div className="leading-none">
                  <span className="block text-[18px] font-bold tracking-[-0.03em] text-white">
                    MedNexus
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Healthcare Intelligence
                  </span>
                </div>
              </Link>

              <p className="mt-5 text-[14px] font-semibold tracking-[-0.01em] text-white">
                Connecting Healthcare. Simplifying Every Journey.
              </p>

              <p className="mt-2.5 max-w-sm text-[13px] leading-6 text-[#94A3B8]">
                An integrated hospital management platform connecting patient
                records, clinical scheduling, inpatient wards, diagnostics,
                pharmacy, and billing across one reliable system.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#147F80] hover:bg-[#147F80]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]"
                >
                  Workspace Sign In
                  <ArrowRight size={13} className="text-[#5EEAD4]" />
                </Link>

                <Link
                  to="/portal"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-medium text-[#5EEAD4] transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
                >
                  Role Portal
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>

            {/* Navigation & Contact Columns */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-4 gap-0 md:gap-7">
              <FooterColumn
                id="platform"
                title="Platform"
                openSection={openMobileCol}
                onToggle={toggleMobileCol}
              >
                <ul className="space-y-2">
                  {PLATFORM_LINKS.map((item) => (
                    <li key={item.label}>
                      <FooterNavItem item={item} onAnchor={scrollToSection} />
                    </li>
                  ))}
                </ul>
              </FooterColumn>

              <FooterColumn
                id="solutions"
                title="Solutions"
                openSection={openMobileCol}
                onToggle={toggleMobileCol}
              >
                <ul className="space-y-2">
                  {SOLUTIONS_LINKS.map((item) => (
                    <li key={item.label}>
                      <FooterNavItem item={item} onAnchor={scrollToSection} />
                    </li>
                  ))}
                </ul>
              </FooterColumn>

              <FooterColumn
                id="resources"
                title="Resources"
                openSection={openMobileCol}
                onToggle={toggleMobileCol}
              >
                <ul className="space-y-2">
                  {resourceLinks.map((item) => (
                    <li key={item.label}>
                      <FooterNavItem item={item} onAnchor={scrollToSection} />
                    </li>
                  ))}
                </ul>
              </FooterColumn>

              <FooterColumn
                id="contact"
                title="Get in Touch"
                openSection={openMobileCol}
                onToggle={toggleMobileCol}
              >
                <ul className="space-y-3 text-[13px]">
                  <li>
                    <a
                      href={`mailto:${settings.email}`}
                      className="group flex items-start gap-2.5 text-[#94A3B8] transition-colors hover:text-white focus-visible:outline-none focus-visible:text-[#2DD4BF]"
                    >
                      <Mail
                        size={14}
                        className="mt-0.5 shrink-0 text-[#2DD4BF]"
                      />
                      <span className="break-all leading-5">
                        {settings.email}
                      </span>
                    </a>
                  </li>

                  <li>
                    <a
                      href={telHref}
                      className="group flex items-start gap-2.5 text-[#94A3B8] transition-colors hover:text-white focus-visible:outline-none focus-visible:text-[#2DD4BF]"
                    >
                      <Phone
                        size={14}
                        className="mt-0.5 shrink-0 text-[#2DD4BF]"
                      />
                      <span className="leading-5">{settings.phone}</span>
                    </a>
                  </li>

                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('contact')}
                      className="flex items-start gap-2.5 text-left text-[#94A3B8] transition-colors hover:text-white focus-visible:outline-none focus-visible:text-[#2DD4BF]"
                    >
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-[#2DD4BF]"
                      />
                      <span className="leading-5">{settings.address}</span>
                    </button>
                  </li>
                </ul>
              </FooterColumn>
            </div>
          </div>

          {/* Bottom Legal & Status Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#64748B]">
              <span>Copyright © {currentYear} MedNexus. All rights reserved.</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16A37A]" />
                All Modules Operational
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#94A3B8]">
              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className="transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
              >
                Privacy Policy
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('terms')}
                className="transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* =====================================================
          FOOTER RESOURCE & LEGAL MODALS
      ===================================================== */}
      <Modal
        isOpen={activeModal === 'privacy' || activeModal === 'terms'}
        onClose={() => setActiveModal(null)}
        title={
          activeModal === 'privacy'
            ? 'Privacy Policy — MedNexus Demo'
            : 'Terms & Conditions — MedNexus Demo'
        }
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-lg bg-[#172B3A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#147F80] transition-colors"
          >
            Close
          </button>
        }
      >
        <div className="space-y-4 text-xs leading-6 text-[#64748B]">
          {activeModal === 'privacy' ? (
            <>
              <p>
                MedNexus is a frontend healthcare SaaS demonstration platform.
                All patient, doctor, clinical, laboratory, and billing records
                displayed in this application are fictional mock datasets
                created solely for evaluation and demonstration.
              </p>
              <p>
                No data is transmitted to external servers, databases, or
                third-party APIs. Session edits remain within browser-local
                storage/memory and must never be used for real protected health
                information.
              </p>
            </>
          ) : (
            <>
              <p>
                This MedNexus web application demonstrates integrated hospital
                operations workflows including outpatient registration,
                inpatient admissions, ward bed allocation, pharmacy inventory,
                laboratory reporting, and billing.
              </p>
              <p>
                It is intended exclusively for UI/UX evaluation and software
                architecture demonstration, and is not certified for live
                clinical decision-making or patient care delivery.
              </p>
            </>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={activeModal === 'faq'}
        onClose={() => setActiveModal(null)}
        title="Frequently Asked Questions"
        subtitle="Platform capabilities, user roles, and interactive workflows"
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-lg bg-[#172B3A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#147F80] transition-colors"
          >
            Done
          </button>
        }
      >
        <div className="divide-y divide-[#E5EDF1] border border-[#E5EDF1] rounded-xl overflow-hidden">
          {FOOTER_FAQS.map((item, idx) => {
            const open = openFaqIdx === idx;
            return (
              <div key={item.q} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(open ? -1 : idx)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-xs font-semibold text-[#172B3A] hover:bg-[#FAFBFC] transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={15}
                    className={`shrink-0 text-[#64748B] transition-transform duration-200 ${
                      open ? 'rotate-180 text-[#147F80]' : ''
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-4 pb-4 text-xs leading-6 text-[#64748B]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Modal>

      <Modal
        isOpen={activeModal === 'support'}
        onClose={() => setActiveModal(null)}
        title="Help & Support"
        subtitle="Guided access for evaluators and hospital administrators"
        size="md"
        footer={
          <div className="flex items-center gap-2">
            <Link
              to="/portal"
              onClick={() => setActiveModal(null)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#147F80] px-4 py-2 text-xs font-semibold text-white hover:bg-[#116B6C] transition-colors"
            >
              Open Role Portal
              <ArrowRight size={13} />
            </Link>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="rounded-lg border border-[#E5EDF1] bg-white px-4 py-2 text-xs font-semibold text-[#172B3A] hover:bg-[#F8FAFC] transition-colors"
            >
              Close
            </button>
          </div>
        }
      >
        <div className="space-y-4 text-xs text-[#64748B]">
          <div className="rounded-xl border border-[#E5EDF1] bg-[#FAFBFC] p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#172B3A]">
              <HelpCircle size={15} className="text-[#147F80]" />
              <span>Quick Start Walkthrough</span>
            </div>
            <p className="leading-6">
              Select any workspace role from the Role Portal or use the
              quick-select demo credentials on the Sign In screen to explore
              Administrator, Doctor, Receptionist, and Patient workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E5EDF1] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Email Support
              </p>
              <a
                href={`mailto:${settings.email}`}
                className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#172B3A] hover:text-[#147F80]"
              >
                <Mail size={13} className="text-[#147F80]" />
                {settings.email}
              </a>
            </div>

            <div className="rounded-xl border border-[#E5EDF1] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Front Desk Phone
              </p>
              <a
                href={telHref}
                className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#172B3A] hover:text-[#147F80]"
              >
                <Phone size={13} className="text-[#147F80]" />
                {settings.phone}
              </a>
            </div>
          </div>

          {settings.workingHours?.weekdayHours && (
            <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
              <Clock size={13} className="text-[#147F80]" />
              <span>
                Hospital Desk Hours: {settings.workingHours.weekdayHours}
              </span>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
