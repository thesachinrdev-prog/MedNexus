import React, { useState } from 'react';
import { Stethoscope } from 'lucide-react';
import doctorConsultationImg from '../../assets/landing/doctor-consultation.jpg';
import doctorAravindImg from '../../assets/patient/doctors/doctor-aravind.jpg';
import doctorFemaleDermImg from '../../assets/patient/doctors/doctor-unsplash-female-gyn.jpg';
import doctorMeenakshiImg from '../../assets/patient/doctors/doctor-meenakshi.jpg';
import doctorOrthoXrayImg from '../../assets/patient/doctors/doctor-wiki-xray.jpg';

import doctorKarthikeyanImg from '../../assets/patient/doctors/doctor-karthikeyan.jpg';
import doctorDiagnosticGynImg from '../../assets/patient/hospital/diagnostic-imaging-consult.jpg';
import doctorDentistImg from '../../assets/patient/doctors/doctor-pexels-dentist.jpg';
import doctorOphthalmologyImg from '../../assets/patient/doctors/doctor-wiki-ophthalmology.jpg';
import doctorSiddharthImg from '../../assets/patient/doctors/doctor-siddharth.jpg';
import './DoctorsInfiniteCarousel.css';

// Illustrative sample specialist profiles showcasing key medical departments across two independent marquee rows.
const ROW_ONE_SPECIALISTS = [
  {
    id: 'spec-cardiology',
    name: 'Dr. Priya Raman',
    specialization: 'Cardiologist',
    experience: '12+ Years Experience',
    qualification: 'MBBS, MD, DM (Cardiology)',
    specialtySummary: 'Heart & Cardiovascular Care',
    availability: 'Available for Consultation',
    image: doctorConsultationImg,
    imageAlt: 'Indian female cardiologist in white coat consulting with tablet and stethoscope',
  },
  {
    id: 'spec-neurology',
    name: 'Dr. Aravind Subramanian',
    specialization: 'Neurologist',
    experience: '14+ Years Experience',
    qualification: 'MBBS, MD, DM (Neurology)',
    specialtySummary: 'Brain & Nervous System',
    availability: 'OPD Slots Open',
    image: doctorAravindImg,
    imageAlt: 'Indian male neurologist wearing glasses, white lab coat, and stethoscope',
  },
  {
    id: 'spec-dermatology',
    name: 'Dr. Kavitha Sundaram',
    specialization: 'Dermatologist',
    experience: '9+ Years Experience',
    qualification: 'MBBS, MD (DVL)',
    specialtySummary: 'Skin & Hair Care',
    availability: 'Available for Consultation',
    image: doctorFemaleDermImg,
    imageAlt: 'Female dermatologist smiling in clinical white lab coat',
  },
  {
    id: 'spec-pediatrics',
    name: 'Dr. Meenakshi Narayanan',
    specialization: 'Pediatrician',
    experience: '11+ Years Experience',
    qualification: 'MBBS, MD (Pediatrics)',
    specialtySummary: 'Child & Infant Healthcare',
    availability: 'Morning & Evening OPD',
    image: doctorMeenakshiImg,
    imageAlt: 'Female pediatrician with stethoscope seated at consultation desk',
  },
  {
    id: 'spec-orthopedics',
    name: 'Dr. Divya Raghavan',
    specialization: 'Orthopedic Surgeon',
    experience: '13+ Years Experience',
    qualification: 'MBBS, MS (Orthopedics)',
    specialtySummary: 'Bone & Joint Care',
    availability: 'Available for Consultation',
    image: doctorOrthoXrayImg,
    imageAlt: 'Orthopedic specialist in white coat reviewing diagnostic radiographs',
  },
];

const ROW_TWO_SPECIALISTS = [
  {
    id: 'spec-general-medicine',
    name: 'Dr. Karthikeyan Velu',
    specialization: 'General Physician',
    experience: '10+ Years Experience',
    qualification: 'MBBS, MD (General Medicine)',
    specialtySummary: 'Primary Healthcare',
    availability: 'Available for Consultation',
    image: doctorKarthikeyanImg,
    imageAlt: 'Indian male general physician in white coat wearing a stethoscope',
  },
  {
    id: 'spec-gynecology',
    name: 'Dr. Anitha Rajagopal',
    specialization: 'Gynecologist',
    experience: '15+ Years Experience',
    qualification: 'MBBS, MS (OBG), DNB',
    specialtySummary: "Women's Healthcare",
    availability: 'OPD Slots Open',
    image: doctorDiagnosticGynImg,
    imageAlt: 'Female specialist physician in white coat and stethoscope in clinical suite',
  },
  {
    id: 'spec-dentistry',
    name: 'Dr. Shalini Venkat',
    specialization: 'Dentist',
    experience: '8+ Years Experience',
    qualification: 'BDS, MDS (Prosthodontics)',
    specialtySummary: 'Dental & Oral Care',
    availability: 'Available for Consultation',
    image: doctorDentistImg,
    imageAlt: 'Female dentist in clinical scrubs standing inside modern dental suite',
  },
  {
    id: 'spec-ophthalmology',
    name: 'Dr. Rajeshwaran Iyer',
    specialization: 'Ophthalmologist',
    experience: '16+ Years Experience',
    qualification: 'MBBS, MS (Ophthalmology)',
    specialtySummary: 'Eye & Vision Care',
    availability: 'Scheduled Clinic Hours',
    image: doctorOphthalmologyImg,
    imageAlt: 'Indian ophthalmologist conducting a slit-lamp eye examination in clinic',
  },
  {
    id: 'spec-ent',
    name: 'Dr. Siddharth Menon',
    specialization: 'ENT Specialist',
    experience: '9+ Years Experience',
    qualification: 'MBBS, MS (ENT)',
    specialtySummary: 'Ear, Nose & Throat Care',
    availability: 'Available for Consultation',
    image: doctorSiddharthImg,
    imageAlt: 'South Asian male ENT physician in dark scrubs with stethoscope and patient chart',
  },
];

function DoctorProfileCard({ doctor, isClone = false }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className={`pr-4 sm:pr-5 lg:pr-6 shrink-0 flex ${isClone ? 'doctors-carousel-clone' : ''}`}
      aria-hidden={isClone ? 'true' : undefined}
    >
      <article className="group flex flex-col w-[276px] sm:w-[304px] lg:w-[332px] h-full rounded-[16px] border border-[#E5EDF1] bg-white overflow-hidden shadow-[0_2px_12px_rgba(23,43,58,0.03)] hover:border-[#B8D8D8] hover:shadow-[0_12px_28px_rgba(23,43,58,0.07)] transition-all duration-300">
        {/* Primary Visual: Authentic Specialist Photograph */}
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#F1F6F9]">
          {imageError ? (
            <div className="w-full h-full flex items-center justify-center bg-[#F1F6F9] text-[#147F80]">
              <Stethoscope className="w-7 h-7" aria-hidden="true" />
            </div>
          ) : (
            <img
              src={doctor.image}
              alt={isClone ? '' : doctor.imageAlt}
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-[center_18%] group-hover:scale-[1.035] transition-transform duration-500 ease-out"
            />
          )}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#172B3A]/10 to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Structured Clinical Profile Details */}
        <div className="flex-1 flex flex-col justify-between p-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#147F80]">
              {doctor.specialization}
            </p>
            <h3 className="text-[16px] sm:text-[17px] font-semibold tracking-[-0.015em] text-[#172B3A] mt-1 leading-snug">
              {doctor.name}
            </h3>

            <p className="text-[12px] text-[#64748B] mt-1.5 leading-snug">
              {doctor.qualification}
              <span className="mx-1.5 text-[#CBD5E1]">&middot;</span>
              <span className="text-[#475569] font-medium">{doctor.experience}</span>
            </p>

            <div className="mt-3.5 pt-3 border-t border-[#F1F6F9]">
              <p className="text-[11px] uppercase tracking-[0.06em] text-[#94A3B8] font-medium">
                Specialty
              </p>
              <p className="text-[13px] text-[#334155] mt-0.5 leading-snug">
                {doctor.specialtySummary}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1F6F9] flex items-center justify-between gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#172B3A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#159B70] shrink-0" aria-hidden="true" />
              {doctor.availability}
            </span>
            <span className="text-[10.5px] text-[#94A3B8] shrink-0">
              Sample Profile
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function DoctorsInfiniteCarousel() {
  return (
    <section
      aria-label="Our Medical Expertise — Specialist Directory"
      className="overflow-x-hidden bg-[#FAFBFC] border-b border-[#E5EDF1] pt-14 pb-14 sm:pt-20 sm:pb-20 lg:pt-28 lg:pb-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-12 lg:mb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#147F80]">
              OUR MEDICAL EXPERTISE
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-[-0.025em] text-[#172B3A] mt-2.5 leading-tight">
              Meet the Specialists Behind Better Healthcare.
            </h2>
            <p className="text-sm sm:text-[15px] text-[#64748B] mt-3 leading-relaxed">
              Explore a diverse network of experienced medical professionals dedicated to providing specialized care across every stage of your health journey.
            </p>
          </div>
          <p className="text-[11px] text-[#64748B] shrink-0">
            Illustrative specialist profiles · Demo directory
          </p>
        </div>
      </div>

      <div className="space-y-5 sm:space-y-6 lg:space-y-7">
        {/* Row 1: Continuous Right-to-Left */}
        <div className="doctors-marquee-viewport">
          <div className="doctors-marquee-track-forward">
            {ROW_ONE_SPECIALISTS.map((doctor) => (
              <DoctorProfileCard key={`p-${doctor.id}`} doctor={doctor} />
            ))}
            {ROW_ONE_SPECIALISTS.map((doctor) => (
              <DoctorProfileCard key={`c-${doctor.id}`} doctor={doctor} isClone />
            ))}
          </div>
        </div>

        {/* Row 2: Continuous Left-to-Right */}
        <div className="doctors-marquee-viewport">
          <div className="doctors-marquee-track-reverse">
            {ROW_TWO_SPECIALISTS.map((doctor) => (
              <DoctorProfileCard key={`p-${doctor.id}`} doctor={doctor} />
            ))}
            {ROW_TWO_SPECIALISTS.map((doctor) => (
              <DoctorProfileCard key={`c-${doctor.id}`} doctor={doctor} isClone />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
