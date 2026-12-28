import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import mednexusLogo from '../../assets/mednexus-logo.png';
import Modal from '../../components/common/Modal';
import { scrollToLandingSection } from './LandingNavbar';
import { EASE_OUT } from '../../utils/motion';

const SUPPORT_MODALS = {
  help: {
    title: 'Workspace Access & Support Guide',
    sections: [
      {
        heading: 'Getting Started With Roles',
        body: 'Click Explore Platform to select a role from the Workspace Selector (/portal), or choose Administrator, Doctor, Receptionist, or Patient directly under Workspaces.',
      },
      {
        heading: 'Guided In-Browser Environment',
        body: 'All hospital records, laboratory orders, beds, and billing invoices synchronize inside the active session without external backend dependencies.',
      },
    ],
  },
  documentation: {
    title: 'MedNexus Platform Documentation Overview',
    sections: [
      {
        heading: 'Connected Module Architecture',
        body: 'Ten integrated modules cover Patient Management, Doctor Management, Appointment Management, OP & IP Workflows, Bed & Ward Capacity, Laboratory, Pharmacy, Billing & Finance, and Analytics & Reports.',
      },
      {
        heading: 'Consistent Accounting & Clinical Rules',
        body: 'Outpatient queues, inpatient ward transfers, diagnostic verification, and financial ledger entries read from shared centralized context stores.',
      },
    ],
  },
  privacy: {
    title: 'Data Privacy & Role Governance',
    sections: [
      {
        heading: 'Role-Scoped Access Boundaries',
        body: 'Administrator, Doctor, Receptionist, and Patient workspaces scope navigation and patient records strictly to each role’s operational workflows.',
      },
      {
        heading: 'Demonstration Disclaimer',
        body: 'Hospital network institutions and specialist directory profiles showcased on the public page are illustrative demonstration examples.',
      },
    ],
  },
  terms: {
    title: 'Platform Terms of Demonstration',
    sections: [
      {
        heading: 'Evaluation Scope',
        body: 'Designed to present connected hospital operations, scheduling continuity, ward occupancy monitoring, and enterprise healthcare UI workflows.',
      },
    ],
  },
};

export default function LandingFooter() {
  const shouldReduceMotion = useReducedMotion();
  const { settings } = useHospital();
  const [modalKey, setModalKey] = useState(null);

  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';
  const email = settings?.email || 'care@mednexushospital.in';
  const phone = settings?.phone || '+91 452 412 8800';
  const address =
    settings?.address || '42, Anna Nagar East Main Road, Madurai, Tamil Nadu 625020';

  const activeModal = modalKey ? SUPPORT_MODALS[modalKey] : null;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#102630] text-white">
      {/* ================= 10. FINAL CALL TO ACTION ================= */}
      <div className="border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 sm:py-24 lg:py-28">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.48, ease: EASE_OUT }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end"
          >
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#5EEAD4] mb-4">
                GET STARTED WITH MEDNEXUS
              </p>
              <h2 className="text-[34px] sm:text-[46px] lg:text-[54px] font-semibold tracking-[-0.035em] leading-[1.06] text-white max-w-[720px]">
                Bring Your Hospital Operations Together.
              </h2>
              <p className="mt-5 text-[16.5px] sm:text-[18px] leading-[1.65] text-[#B7C9D1] max-w-[580px]">
                Experience a more connected approach to managing healthcare services,
                clinical workflows, and hospital administration.
              </p>
            </div>

            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/portal"
                  className="group inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#147F80] hover:bg-[#19999B] text-[14.5px] font-medium text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]/50"
                >
                  <span>Explore Platform</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center h-12 px-6 rounded-full border border-white/25 hover:border-white text-[14.5px] font-medium text-white transition-colors"
                >
                  Access Workspace
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ================= 11. STRUCTURED EDITORIAL FOOTER ================= */}
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* BRAND */}
          <div className="lg:col-span-4 lg:pr-8">
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                scrollToLandingSection('home');
              }}
              className="inline-flex items-center gap-3 group"
            >
              <img
                src={mednexusLogo}
                alt="MedNexus"
                className="w-8 h-8 rounded-md object-cover ring-1 ring-white/15 shrink-0"
              />
              <div className="leading-none">
                <span className="block text-[16px] font-semibold tracking-[-0.02em] text-white group-hover:text-[#5EEAD4] transition-colors">
                  MedNexus
                </span>
                <span className="block text-[9.5px] font-semibold tracking-[0.14em] uppercase text-[#94B0BA] mt-1">
                  Healthcare Intelligence
                </span>
              </div>
            </Link>

            <p className="mt-4 text-[13.5px] leading-[1.68] text-[#A8BFC8] max-w-[330px]">
              One unified hospital management system connecting patients,
              physicians, clinical departments, inpatient capacity, and financial operations.
            </p>

            <div className="mt-6 space-y-2 text-[12.5px] text-[#9FB8C3]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                  {email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" />
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors"
                >
                  {phone}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0 mt-0.5" />
                <span className="leading-snug">{address}</span>
              </div>
            </div>
          </div>

          {/* PLATFORM */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h3 className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[#5EEAD4] mb-4">
              PLATFORM
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#C5D6DC]">
              {[
                { label: 'About', target: 'about' },
                { label: 'Modules', target: 'modules' },
                { label: 'Features', target: 'features' },
                { label: 'Solutions', target: 'solutions' },
              ].map((item) => (
                <li key={item.target}>
                  <button
                    type="button"
                    onClick={() => scrollToLandingSection(item.target)}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* WORKSPACES */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[#5EEAD4] mb-4">
              WORKSPACES
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#C5D6DC]">
              <li>
                <Link to="/login?role=admin" className="hover:text-white transition-colors">
                  Administrator
                </Link>
              </li>
              <li>
                <Link to="/login?role=doctor" className="hover:text-white transition-colors">
                  Doctor
                </Link>
              </li>
              <li>
                <Link to="/login?role=receptionist" className="hover:text-white transition-colors">
                  Receptionist
                </Link>
              </li>
              <li>
                <Link to="/login?role=patient" className="hover:text-white transition-colors">
                  Patient
                </Link>
              </li>
            </ul>
          </div>

          {/* SUPPORT */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[#5EEAD4] mb-4">
              SUPPORT
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#C5D6DC]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToLandingSection('contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModalKey('help')}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>Help</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModalKey('documentation')}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>Documentation</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12.5px] text-[#8FA8B2]">
          <p>
            © {currentYear} {hospitalName} &middot; MedNexus Healthcare Intelligence. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setModalKey('privacy')}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Privacy Governance</span>
            </button>
            <button
              type="button"
              onClick={() => setModalKey('terms')}
              className="hover:text-white transition-colors"
            >
              Terms of Use
            </button>
          </div>
        </div>
      </div>

      {/* Info Modal */}
      <Modal
        isOpen={Boolean(activeModal)}
        onClose={() => setModalKey(null)}
        title={activeModal?.title || ''}
        size="md"
      >
        {activeModal && (
          <div className="space-y-4 py-1">
            {activeModal.sections.map((section) => (
              <div
                key={section.heading}
                className="rounded-xl bg-[#FAFBFC] border border-[#E5EDF1] p-4"
              >
                <h4 className="text-[14px] font-semibold text-[#172B3A]">
                  {section.heading}
                </h4>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#526577]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </footer>
  );
}
