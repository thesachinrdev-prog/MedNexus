import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import heroImage from '../../assets/landing/Mednexus_LandingPage.png';

import {
  ArrowRight,
  ArrowUpRight,
  Activity,
  Bed,
  Users,
  Stethoscope,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  HeartPulse,
} from 'lucide-react';

import { useHospital } from '../../context/HospitalContext';
import { formatINR } from '../../utils/formatters';



const fadeUp = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

export default function HeroSection() {
  const {
    patients,
    doctors,
    beds,
    appointments,
    invoices,
  } = useHospital();

  const stats = useMemo(() => {
    const availableBeds = beds.filter(
      (bed) => bed.status === 'Available'
    ).length;

    const completedAppointments = appointments.filter(
      (appointment) => appointment.status === 'Completed'
    ).length;

    const upcomingAppointments = appointments.filter(
      (appointment) => appointment.status === 'Upcoming'
    ).length;

    const revenue = invoices.reduce(
      (sum, invoice) =>
        sum + (Number(invoice.paidAmount) || 0),
      0
    );

    const doctorsOnDuty = doctors.filter(
      (doctor) => doctor.status !== 'On Leave'
    ).length;

    return {
      availableBeds,
      completedAppointments,
      upcomingAppointments,
      doctorsOnDuty,
      revenue,
    };
  }, [beds, appointments, doctors, invoices]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#FAFCFB] pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28"
    >
      {/* Subtle background atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-teal-100/40 blur-[140px]" />
        <div className="absolute bottom-0 left-0 h-[350px] w-[350px] rounded-full bg-emerald-50/60 blur-[120px]" />
      </div>

      <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16 lg:px-12 xl:px-16">

        {/* LEFT: CONTENT */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="relative z-10 max-w-[570px]"
        >
          {/* Eyebrow */}
          <motion.div
            variants={fadeUp}
            className="mb-7 inline-flex items-center gap-2.5"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-50">
              <HeartPulse
                size={15}
                className="text-teal-700"
              />
            </span>

            <span className="text-[10px] font-bold uppercase tracking-[0.19em] text-teal-800 sm:text-[11px]">
              Healthcare Intelligence
            </span>

            <span className="h-px w-8 bg-teal-200" />
          </motion.div>

          {/* Main heading */}
          <motion.div variants={fadeUp}>
            <h1 className="text-[2.9rem] font-semibold leading-[1.06] tracking-[-0.065em] text-[#101B2B] sm:text-6xl lg:text-[4.3rem] xl:text-[4.75rem]">
              Better care
              <br />
              begins with
              <br />

              <span className="relative inline-block text-teal-700">
                better
                <span className="absolute -bottom-1 left-0 h-[3px] w-[72%] rounded-full bg-teal-500/40" />
              </span>{' '}
              connections.
            </h1>
          </motion.div>

          {/* Description */}
          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-[470px] text-sm leading-7 text-slate-600 sm:text-[15px] sm:leading-8"
          >
            A connected hospital management platform that
            brings patient records, medical teams, appointments,
            inpatient workflows and hospital operations into
            one seamless experience.
          </motion.p>

          {/* Actions */}
          <motion.div
            variants={fadeUp}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              to="/dashboard"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#101B2B] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition-all duration-300 hover:-translate-y-1 hover:bg-teal-700 hover:shadow-xl hover:shadow-teal-900/15"
            >
              Explore Dashboard

              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <button
              type="button"
              onClick={() => scrollTo('modules')}
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition-all duration-300 hover:border-teal-200 hover:text-teal-700"
            >
              Discover Modules

              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>
          </motion.div>

          {/* Trust statement */}
          <motion.div
            variants={fadeUp}
            className="mt-7 flex items-center gap-3"
          >
            <div className="flex -space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAFCFB] bg-teal-100">
                <Stethoscope size={13} className="text-teal-700" />
              </div>

              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAFCFB] bg-slate-200">
                <Users size={13} className="text-slate-700" />
              </div>

              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAFCFB] bg-emerald-100">
                <HeartPulse size={13} className="text-emerald-700" />
              </div>
            </div>

            <p className="text-[11px] leading-5 text-slate-500">
              Designed around people.
              <br />
              Built for better hospital operations.
            </p>
          </motion.div>

          {/* Divider */}
          <motion.div
            variants={fadeUp}
            className="my-9 h-px w-full max-w-md bg-slate-200"
          />

          {/* Dynamic highlights */}
          <motion.div
            variants={fadeUp}
            className="grid max-w-md grid-cols-3 gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <Users size={16} className="text-teal-700" />

                <span className="text-xl font-bold tracking-tight text-slate-900">
                  {patients.length}
                </span>
              </div>

              <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                Patients
              </p>
            </div>

            <div className="border-l border-slate-200 pl-4">
              <div className="flex items-center gap-2">
                <Bed size={16} className="text-teal-700" />

                <span className="text-xl font-bold tracking-tight text-slate-900">
                  {beds.length}
                </span>
              </div>

              <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                Hospital Beds
              </p>
            </div>

            <div className="border-l border-slate-200 pl-4">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-teal-700" />

                <span className="text-xl font-bold tracking-tight text-slate-900">
                  {doctors.length}
                </span>
              </div>

              <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                Medical Staff
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* RIGHT: REAL HEALTHCARE PHOTOGRAPH */}
        <motion.div
          initial={{
            opacity: 0,
            y: 28,
            scale: 0.985,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          transition={{
            duration: 0.9,
            delay: 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative mx-auto w-full max-w-[700px] lg:ml-auto"
        >
          {/* Image container */}
          <div className="group relative aspect-[1.08/1] overflow-hidden rounded-[26px] bg-slate-200 shadow-[0_30px_80px_-35px_rgba(15,23,42,0.32)] sm:aspect-[1.15/1] lg:aspect-[0.98/1]">
            <img
              src={heroImage}
              alt="Doctor consulting with a patient in a modern healthcare setting"
              fetchpriority="high"
              className="h-full w-full object-cover object-center transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
            />

            {/* Natural photographic contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B24]/65 via-transparent to-transparent" />

            <div className="absolute inset-0 rounded-[26px] ring-1 ring-inset ring-black/[0.04]" />

            {/* Image caption */}
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              <div className="max-w-[390px]">
                

                <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                  Technology that
                  supports human care.
                </h2>

                <p className="mt-2 max-w-xs text-xs leading-6 text-white/75">
                  Bringing people, information and hospital
                  operations closer together.
                </p>
              </div>
            </div>
          </div>

          {/* Floating operations card */}
          

          
        </motion.div>
      </div>
    </section>
  );
}
