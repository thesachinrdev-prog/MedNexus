import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Layers,
  Users,
  CalendarClock,
  FileText,
  BedDouble,
  ReceiptIndianRupee,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import frontDeskImg from '../../assets/landing/mednexusimg.png';
import LandingFooter from './LandingFooter';
import { EASE_OUT } from '../../utils/motion';

const EDITORIAL_CAPABILITIES = [
  {
    code: '01',
    title: 'Unified Hospital Operations',
    icon: Layers,
    description:
      'Connect outpatient queues, inpatient admissions, diagnostic orders, and discharge workflows without switching disconnected systems.',
  },
  {
    code: '02',
    title: 'Centralized Patient Information',
    icon: Users,
    description:
      'Maintain standardized registration records, emergency contacts, allergies, and encounter timelines under one permanent Patient ID.',
  },
  {
    code: '03',
    title: 'Appointment Coordination',
    icon: CalendarClock,
    description:
      'Synchronize doctor availability windows, clinic bookings, rescheduling, and daily check-in status across desks.',
  },
  {
    code: '04',
    title: 'Medical Record Management',
    icon: FileText,
    description:
      'Keep clinical consultation notes, prescriptions, and laboratory test outcomes legible and accessible across authorized teams.',
  },
  {
    code: '05',
    title: 'Bed Availability Monitoring',
    icon: BedDouble,
    description:
      'Track available, occupied, housekeeping, and maintenance ward beds live to coordinate admissions and patient transfers cleanly.',
  },
  {
    code: '06',
    title: 'Financial Management',
    icon: ReceiptIndianRupee,
    description:
      'Generate itemized patient invoices, reconcile verified payments, manage insurance claims and refunds, and audit operating expenses.',
  },
  {
    code: '07',
    title: 'Operational Reporting',
    icon: BarChart3,
    description:
      'Monitor appointment volume, bed utilization, department revenue mix, and cashflow metrics derived directly from live activity.',
  },
  {
    code: '08',
    title: 'Role-Based Workspaces',
    icon: ShieldCheck,
    description:
      'Route Administrators, Doctors, Receptionists, and Patients into dedicated portals scoped strictly to their clinical or operational tasks.',
  },
];

export default function HighlightsAndFooterSection() {
  const shouldReduceMotion = useReducedMotion();
  const {
    patients = [],
    doctors = [],
    appointments = [],
    departments = [],
    beds = [],
    settings,
    addToast,
  } = useHospital();

  const [formState, setFormState] = useState({
    name: '',
    organization: '',
    email: '',
    topic: 'Platform Walkthrough',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const hospitalName = settings?.hospitalName || 'MedNexus Medical Centre';
  const email = settings?.email || 'care@mednexushospital.in';
  const phone = settings?.phone || '+91 452 412 8800';
  const address =
    settings?.address || '42, Anna Nagar East Main Road, Madurai, Tamil Nadu 625020';
  const weekdayHours =
    settings?.workingHours?.weekdayHours || '08:00 AM – 08:00 PM';

  const platformMetrics = [
    {
      label: 'Registered Patient Records',
      value: patients.length,
      detail: 'Active demonstration patient registry',
    },
    {
      label: 'Available Hospital Modules',
      value: 10,
      detail: 'Patient, clinical, bed, service & finance suites',
    },
    {
      label: 'Managed Doctor Profiles',
      value: doctors.length,
      detail: `Spanning ${departments.length} medical departments`,
    },
    {
      label: 'Active Appointment Records',
      value: appointments.length,
      detail: 'Coordinated clinic consultations & visits',
    },
    {
      label: 'Configured Ward Beds',
      value: beds.length,
      detail: 'Tracked across inpatient units & ICU',
    },
  ];

  const reveal = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.14 },
          transition: { duration: 0.44, delay, ease: EASE_OUT },
        };

  const handleFieldChange = (field) => (e) => {
    setFormError('');
    setFormState((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = formState.name.trim();
    const trimmedEmail = formState.email.trim();
    const trimmedMessage = formState.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFormError('Please provide your name, email address, and message.');
      return;
    }

    setSubmitted(true);
    addToast?.(
      'Inquiry recorded',
      `Thank you, ${trimmedName}. Your inquiry for ${hospitalName} has been logged.`,
      'success'
    );
  };

  return (
    <>
      {/* ================= 8. FEATURES & CAPABILITIES (#features) ================= */}
      <section
        id="features"
        className="bg-white border-b border-[#E5EDF1] py-20 sm:py-24 lg:py-32 scroll-mt-16"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-16">
            <motion.div {...reveal(0)} className="lg:col-span-6">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3.5">
                FEATURES AND CAPABILITIES
              </p>
              <h2 className="text-[32px] sm:text-[42px] lg:text-[48px] font-semibold tracking-[-0.032em] leading-[1.08] text-[#172B3A]">
                Engineered for Practical Hospital Execution.
              </h2>
              <p className="mt-5 text-[16px] leading-[1.68] text-[#526577] max-w-[500px]">
                Every capability addresses concrete clinical and operational
                coordination tasks—replacing fragmented ledgers with clear shared state.
              </p>
            </motion.div>

            <motion.div {...reveal(0.08)} className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl bg-[#EEF3F6]">
                <img
                  src={frontDeskImg}
                  alt="Modern hospital reception desk and outpatient lobby environment"
                  loading="lazy"
                  className="w-full aspect-[16/9] object-cover object-right block"
                />
              </div>
            </motion.div>
          </div>

          {/* 8 Open Hairline-Divided Capabilities (4x2 on Desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-9 gap-y-10">
            {EDITORIAL_CAPABILITIES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.code}
                  {...reveal((idx % 4) * 0.05)}
                  className="border-t border-[#E5EDF1] pt-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-semibold tracking-[0.14em] text-[#147F80] tabular-nums">
                      {feat.code}
                    </span>
                    <Icon className="w-4 h-4 text-[#64748B]" />
                  </div>
                  <h3 className="mt-3 text-[17.5px] font-semibold tracking-[-0.015em] text-[#172B3A]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.65] text-[#526577]">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 9. TRUST & PLATFORM HIGHLIGHTS (#highlights) ================= */}
      <section
        id="highlights"
        aria-label="Platform Demonstration Statistics"
        className="bg-[#FAFBFC] border-b border-[#E5EDF1] py-16 sm:py-20 lg:py-24"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <motion.div
            {...reveal(0)}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[#E5EDF1]"
          >
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-2.5">
                PLATFORM HIGHLIGHTS
              </p>
              <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.028em] leading-[1.12] text-[#172B3A]">
                Structured Around Live Application Records.
              </h2>
            </div>

            <p className="text-[12.5px] text-[#64748B] max-w-[380px] md:text-right">
              Platform demonstration statistics computed directly from the active
              MedNexus in-browser workspace dataset.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-b border-[#E5EDF1] divide-y sm:divide-y-0 lg:divide-x divide-[#E5EDF1]">
            {platformMetrics.map((metric, idx) => (
              <motion.div
                key={metric.label}
                {...reveal(idx * 0.05)}
                className="py-8 sm:py-10 sm:px-6 first:sm:pl-0 last:sm:pr-0"
              >
                <p className="text-[36px] sm:text-[44px] font-semibold tracking-[-0.04em] leading-none text-[#172B3A] tabular-nums">
                  <AnimatedCounter value={metric.value} duration={0.8} />
                </p>
                <p className="mt-3 text-[13.5px] font-semibold text-[#172B3A] leading-snug">
                  {metric.label}
                </p>
                <p className="mt-1 text-[12px] text-[#64748B] leading-relaxed">
                  {metric.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONTACT – CLEAN EDITORIAL SPREAD (#contact) ================= */}
      <section
        id="contact"
        className="bg-white border-b border-[#E5EDF1] py-20 sm:py-24 lg:py-28 scroll-mt-16"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Dynamic Contact Details */}
            <motion.div {...reveal(0)} className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-3.5">
                CONTACT ADMINISTRATION
              </p>
              <h2 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.1] text-[#172B3A]">
                {hospitalName}
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.68] text-[#526577]">
                Connect with hospital administration for system walkthroughs,
                workspace questions, or departmental onboarding information.
              </p>

              <div className="mt-10 border-t border-[#E5EDF1] divide-y divide-[#E5EDF1]">
                <div className="py-4 flex items-start gap-3.5">
                  <Mail className="w-4 h-4 text-[#147F80] shrink-0 mt-1" />
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#64748B]">
                      Email
                    </p>
                    <a
                      href={`mailto:${email}`}
                      className="text-[14.5px] font-medium text-[#172B3A] hover:text-[#147F80] transition-colors break-all"
                    >
                      {email}
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-[#147F80] shrink-0 mt-1" />
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#64748B]">
                      Telephone
                    </p>
                    <a
                      href={`tel:${phone.replace(/\s+/g, '')}`}
                      className="text-[14.5px] font-medium text-[#172B3A] hover:text-[#147F80] transition-colors"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <MapPin className="w-4 h-4 text-[#147F80] shrink-0 mt-1" />
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#64748B]">
                      Campus Address
                    </p>
                    <p className="text-[14.5px] font-medium text-[#172B3A] leading-snug">
                      {address}
                    </p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <Clock className="w-4 h-4 text-[#147F80] shrink-0 mt-1" />
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#64748B]">
                      Weekday Hours
                    </p>
                    <p className="text-[14.5px] font-medium text-[#172B3A]">
                      {weekdayHours}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Minimal Inquiry Form */}
            <motion.div {...reveal(0.08)} className="lg:col-span-7">
              {submitted ? (
                <div className="border-t border-[#147F80] pt-10 pb-8">
                  <div className="inline-flex items-center gap-2 text-[#16A37A] mb-3">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-[12px] font-semibold tracking-[0.14em] uppercase">
                      Inquiry Logged
                    </span>
                  </div>
                  <h3 className="text-[24px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                    Thank you, {formState.name}.
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.65] text-[#526577] max-w-[480px]">
                    Your inquiry regarding{' '}
                    <span className="font-medium text-[#172B3A]">{formState.topic}</span>{' '}
                    for {hospitalName} has been recorded.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormState({
                          name: '',
                          organization: '',
                          email: '',
                          topic: 'Platform Walkthrough',
                          message: '',
                        });
                      }}
                      className="h-10 px-5 rounded-full border border-[#DCE5EA] bg-white hover:border-[#147F80] text-[13.5px] font-medium text-[#172B3A] transition-colors"
                    >
                      Send Another Inquiry
                    </button>
                    <Link
                      to="/portal"
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#172B3A] hover:bg-[#147F80] text-[13.5px] font-medium text-white transition-colors"
                    >
                      <span>Open Workspace Portal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="border-t border-[#E5EDF1] pt-8 space-y-6"
                >
                  <div>
                    <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#172B3A]">
                      Send an Inquiry
                    </h3>
                    <p className="text-[14px] text-[#64748B] mt-1">
                      Share your operational focus or explore any workspace directly.
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 text-[13px] text-[#B91C1C]"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="landing-contact-name"
                        className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#526577] mb-2"
                      >
                        Full Name <span className="text-[#DC5353]">*</span>
                      </label>
                      <input
                        id="landing-contact-name"
                        type="text"
                        value={formState.name}
                        onChange={handleFieldChange('name')}
                        placeholder="Dr. Rajeshwari Sundaram"
                        className="w-full h-11 px-3.5 rounded-lg border border-[#DCE5EA] bg-white text-[14px] text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-contact-org"
                        className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#526577] mb-2"
                      >
                        Role / Department
                      </label>
                      <input
                        id="landing-contact-org"
                        type="text"
                        value={formState.organization}
                        onChange={handleFieldChange('organization')}
                        placeholder="Hospital Administration"
                        className="w-full h-11 px-3.5 rounded-lg border border-[#DCE5EA] bg-white text-[14px] text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="landing-contact-email"
                        className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#526577] mb-2"
                      >
                        Work Email <span className="text-[#DC5353]">*</span>
                      </label>
                      <input
                        id="landing-contact-email"
                        type="email"
                        value={formState.email}
                        onChange={handleFieldChange('email')}
                        placeholder="name@hospital.org"
                        className="w-full h-11 px-3.5 rounded-lg border border-[#DCE5EA] bg-white text-[14px] text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-contact-topic"
                        className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#526577] mb-2"
                      >
                        Topic
                      </label>
                      <select
                        id="landing-contact-topic"
                        value={formState.topic}
                        onChange={handleFieldChange('topic')}
                        className="w-full h-11 px-3 rounded-lg border border-[#DCE5EA] bg-white text-[14px] text-[#172B3A] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-all"
                      >
                        <option value="Platform Walkthrough">Platform Walkthrough</option>
                        <option value="Clinical & OP/IP Workflows">
                          Clinical &amp; OP/IP Workflows
                        </option>
                        <option value="Bed & Ward Allocation">Bed &amp; Ward Allocation</option>
                        <option value="Laboratory & Pharmacy">Laboratory &amp; Pharmacy</option>
                        <option value="Role-Based Access">Role-Based Access</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="landing-contact-message"
                      className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#526577] mb-2"
                    >
                      Message <span className="text-[#DC5353]">*</span>
                    </label>
                    <textarea
                      id="landing-contact-message"
                      rows={4}
                      value={formState.message}
                      onChange={handleFieldChange('message')}
                      placeholder="Describe the hospital departments or workflows you are exploring..."
                      className="w-full p-3.5 rounded-lg border border-[#DCE5EA] bg-white text-[14px] text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-all resize-y"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <Link
                      to="/portal"
                      className="text-[13.5px] font-medium text-[#147F80] hover:text-[#172B3A] transition-colors"
                    >
                      Or launch a workspace portal immediately →
                    </Link>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#172B3A] hover:bg-[#147F80] text-[14px] font-medium text-white transition-colors shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Inquiry</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA & FOOTER ================= */}
      <LandingFooter />
    </>
  );
}
