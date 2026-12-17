import React from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { CalendarPlus, FileHeart, Droplets, Stethoscope } from 'lucide-react';
import Avatar from '../../../../components/common/Avatar';
import { formatDate } from '../../../../utils/formatters';

function getGreeting() {
  const hour = dayjs().hour();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function WelcomeHeader({
  patient,
  hospitalName = 'MedNexus Medical Centre',
  latestVitals = null,
  primaryPhysician = null,
}) {
  const firstName = patient.fullName?.split(' ').pop() || patient.fullName;

  return (
    <section
      aria-label="Patient Welcome"
      className="relative overflow-hidden bg-white border border-[#E5EDF1] rounded-[16px] p-5 sm:p-6 shadow-[0_2px_14px_rgba(23,43,58,0.03)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(20, 127, 128, 0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <Avatar name={patient.fullName} size="xl" />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#64748B]">
              <span>{dayjs().format('dddd, DD MMM YYYY')}</span>
              <span className="text-[#CBD5E1]">&middot;</span>
              <span className="font-mono font-semibold text-[#147F80]">{patient.id}</span>
              {patient.bloodGroup && (
                <>
                  <span className="text-[#CBD5E1]">&middot;</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#172B3A]">
                    <Droplets className="w-3 h-3 text-[#DC5555]" />
                    Blood Group {patient.bloodGroup}
                  </span>
                </>
              )}
              {latestVitals?.date && (
                <>
                  <span className="text-[#CBD5E1]">&middot;</span>
                  <span>Updated {formatDate(latestVitals.date, 'DD MMM YYYY')}</span>
                </>
              )}
            </div>

            <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.025em] text-[#172B3A] leading-tight mt-1.5 truncate">
              {getGreeting()}, {firstName}
            </h1>

            <p className="text-[13px] text-[#64748B] mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{hospitalName}</span>
              {primaryPhysician && (
                <>
                  <span className="text-[#CBD5E1]">&middot;</span>
                  <span className="inline-flex items-center gap-1.5 text-[#172B3A] font-medium">
                    <Stethoscope className="w-3.5 h-3.5 text-[#147F80]" />
                    Care Lead: {primaryPhysician.name} ({primaryPhysician.department})
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/patient/records"
            className="inline-flex items-center justify-center gap-2 h-9 px-3.5 rounded-[10px] bg-[#F7F9FB] border border-[#E5EDF1] hover:border-[#BFD6D6] hover:bg-white text-[12.5px] font-medium text-[#172B3A] transition-colors"
          >
            <FileHeart className="w-4 h-4 text-[#147F80]" />
            View Health Report
          </Link>

          <Link
            to="/patient/book"
            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] text-white text-[12.5px] font-semibold shadow-[0_1px_2px_rgba(20,127,128,0.2)] transition-colors"
          >
            <CalendarPlus className="w-4 h-4" />
            Book Appointment
          </Link>
        </div>
      </div>
    </section>
  );
}
