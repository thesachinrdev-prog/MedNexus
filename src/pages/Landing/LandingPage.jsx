import React from 'react';
import LandingNavbar from './LandingNavbar';
import HeroSection from './HeroSection';
import TrustedHealthcareCarousel from '../../components/home/TrustedHealthcareCarousel';
import DoctorsInfiniteCarousel from '../../components/home/DoctorsInfiniteCarousel';
import AboutAndModulesSection from './AboutAndModulesSection';
import SolutionsAndWorkflowSection from './SolutionsAndWorkflowSection';
import HighlightsAndFooterSection from './HighlightsAndFooterSection';
import ToastContainer from '../../components/common/ToastContainer';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBFC] text-[#172B3A] font-sans selection:bg-[#147F80]/15 selection:text-[#172B3A] overflow-x-clip">
      <LandingNavbar />

      <main className="flex-1">
        <HeroSection />
        <TrustedHealthcareCarousel />
        <DoctorsInfiniteCarousel />
        <AboutAndModulesSection />
        <SolutionsAndWorkflowSection />
        <HighlightsAndFooterSection />
      </main>

      <ToastContainer />
    </div>
  );
}
