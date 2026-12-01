import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import ToastContainer from '../common/ToastContainer';
import { useHospital } from '../../context/HospitalContext';

export default function AppLayout() {
  const { settings } = useHospital();
  const [collapsed, setCollapsed] = useState(!settings.appearance?.sidebarDefaultExpanded);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col">
      <Topbar onOpenMobile={() => setMobileOpen(true)} />

      <div className="flex flex-1 pt-16">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div
          className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
            collapsed ? 'lg:pl-[70px]' : 'lg:pl-[252px]'
          }`}
        >
          <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
}
