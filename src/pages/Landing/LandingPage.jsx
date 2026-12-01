import React from 'react';
import LandingNavbar from './LandingNavbar';
import HeroSection from './HeroSection';
import AboutAndModulesSection from './AboutAndModulesSection';
import SolutionsAndWorkflowSection from './SolutionsAndWorkflowSection';
import HighlightsAndFooterSection from './HighlightsAndFooterSection';
import ToastContainer from '../../components/common/ToastContainer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033] flex flex-col">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <AboutAndModulesSection />
        <SolutionsAndWorkflowSection />
        <HighlightsAndFooterSection />
      </main>
      <ToastContainer />
    </div>
  );
}
