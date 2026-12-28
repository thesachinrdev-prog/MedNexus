import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import heroConsultationImg from '../../assets/landing/doctor-consultation.jpg';
import { scrollToLandingSection } from './LandingNavbar';
import { EASE_OUT } from '../../utils/motion';

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  const textEntrance = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.48, delay, ease: EASE_OUT },
        };

  const imageEntrance = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, scale: 0.985 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.65, delay: 0.1, ease: EASE_OUT },
      };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative overflow-hidden bg-[#FAFBFC] border-b border-[#E5EDF1]"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* LEFT EDITORIAL NARRATIVE */}
          <div className="lg:col-span-6">
            <motion.p
              {...textEntrance(0)}
              className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#147F80] mb-6"
            >
              CONNECTED HEALTHCARE INTELLIGENCE
            </motion.p>

            <motion.h1
              {...textEntrance(0.06)}
              className="text-[40px] sm:text-[52px] lg:text-[60px] font-semibold tracking-[-0.038em] leading-[1.05] text-[#172B3A]"
            >
              Better Healthcare Begins With{' '}
              <span className="text-[#147F80]">Better Connections.</span>
            </motion.h1>

            <motion.p
              {...textEntrance(0.12)}
              className="mt-7 text-[16.5px] sm:text-[18px] leading-[1.68] text-[#526577] max-w-[530px]"
            >
              One connected hospital management platform bringing patients,
              doctors, appointments, medical records, and hospital operations
              together through a unified digital experience.
            </motion.p>

            <motion.div
              {...textEntrance(0.18)}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              <Link
                to="/portal"
                className="group inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#172B3A] hover:bg-[#147F80] text-[14.5px] font-medium text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/50"
              >
                <span>Explore Platform</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>

              <button
                type="button"
                onClick={() => scrollToLandingSection('modules')}
                className="group inline-flex items-center gap-2 py-2 text-[14.5px] font-medium text-[#172B3A] hover:text-[#147F80] border-b border-[#DCE5EA] hover:border-[#147F80] transition-colors focus:outline-none"
              >
                <span>Discover Modules</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-70 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </motion.div>

            {/* Minimal Unboxed Role Attribution Strip */}
            <motion.div
              {...textEntrance(0.24)}
              className="mt-14 pt-6 border-t border-[#E5EDF1] flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-[#64748B]"
            >
              <span className="uppercase tracking-[0.12em] text-[11px] font-semibold text-[#172B3A]">
                Workspaces
              </span>
              <Link to="/login?role=admin" className="hover:text-[#147F80] transition-colors">
                Administrators
              </Link>
              <span className="text-[#CBD5E1]" aria-hidden="true">/</span>
              <Link to="/login?role=doctor" className="hover:text-[#147F80] transition-colors">
                Doctors
              </Link>
              <span className="text-[#CBD5E1]" aria-hidden="true">/</span>
              <Link to="/login?role=receptionist" className="hover:text-[#147F80] transition-colors">
                Receptionists
              </Link>
              <span className="text-[#CBD5E1]" aria-hidden="true">/</span>
              <Link to="/login?role=patient" className="hover:text-[#147F80] transition-colors">
                Patients
              </Link>
            </motion.div>
          </div>

          {/* RIGHT FULL-SCALE EDITORIAL PHOTOGRAPHY */}
          <motion.div
            {...imageEntrance}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl bg-[#EAEFF2]">
              <motion.img
                src={heroConsultationImg}
                alt="Physician reviewing digital patient records on a clinical tablet with a patient during consultation"
                style={shouldReduceMotion ? undefined : { y: imageY }}
                className="w-full aspect-[4/3] lg:aspect-[13/11] object-cover object-center scale-[1.03] block"
              />
            </div>
            <div className="mt-3.5 flex items-center justify-between text-[12px] text-[#64748B]">
              <span>Clinical consultation &amp; coordinated outpatient care</span>
              <span className="font-medium text-[#172B3A]">MedNexus Healthcare Intelligence</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
