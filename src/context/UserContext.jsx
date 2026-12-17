import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';

const UserContext = createContext(null);

export const DEMO_ACCOUNTS = [
  {
    role: 'admin',
    label: 'Administrator',
    email: 'admin@mednexus.demo',
    password: 'Demo@123',
    redirectTo: '/admin/dashboard',
  },
  {
    role: 'doctor',
    label: 'Doctor',
    email: 'doctor@mednexus.demo',
    password: 'Demo@123',
    redirectTo: '/doctor/dashboard',
  },
  {
    role: 'patient',
    label: 'Patient',
    email: 'patient@mednexus.demo',
    password: 'Demo@123',
    redirectTo: '/patient/dashboard',
  },
  {
    role: 'receptionist',
    label: 'Receptionist',
    email: 'receptionist@mednexus.demo',
    password: 'Demo@123',
    redirectTo: '/receptionist/dashboard',
  },
];

export const ROLE_PROFILES = {
  admin: {
    role: 'admin',
    label: 'Hospital Administrator',
    name: 'Dr. S. Venkatesh',
    shortName: 'Dr. Venkatesh',
    title: 'Medical Director & Admin',
    email: 'admin@mednexus.demo',
    badge: 'Admin Portal',
    homeRoute: '/admin/dashboard',
    description: 'Complete hospital operations, staffing, bed allocation, finance, and executive analytics.',
  },
  doctor: {
    role: 'doctor',
    label: 'Attending Physician',
    name: 'Dr. R. Meenakshi',
    shortName: 'Dr. Meenakshi',
    doctorId: 'DOC-201',
    specialization: 'Interventional Cardiology',
    department: 'Cardiology',
    title: 'Senior Consultant · Cardiology',
    email: 'doctor@mednexus.demo',
    badge: 'Doctor Workspace',
    homeRoute: '/doctor/dashboard',
    description: 'Focused clinical workspace for daily schedule, patient charts, prescriptions, and lab orders.',
  },
  patient: {
    role: 'patient',
    label: 'Patient Portal',
    name: 'S. Karthik',
    shortName: 'Karthik',
    patientId: 'PAT-1001',
    title: 'Registered Patient · PAT-1001',
    email: 'patient@mednexus.demo',
    badge: 'My Health',
    homeRoute: '/patient/dashboard',
    description: 'Friendly personal care portal for booking appointments, viewing prescriptions, labs, and bills.',
  },
  receptionist: {
    role: 'receptionist',
    label: 'Front Desk Coordinator',
    name: 'K. Nithya',
    shortName: 'Nithya',
    title: 'Senior Reception Coordinator',
    desk: 'Main Atrium Desk A',
    email: 'receptionist@mednexus.demo',
    badge: 'Front Desk',
    homeRoute: '/receptionist/dashboard',
    description: 'High-speed patient registration, check-in queue management, appointment booking, and OP/IP intake.',
  },
};

const STORAGE_KEY = 'mednexus_session_v1';

function readStoredSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function UserProvider({ children }) {
  const initialSession = readStoredSession();
  const [activeRole, setActiveRole] = useState(
    initialSession?.activeRole && ROLE_PROFILES[initialSession.activeRole]
      ? initialSession.activeRole
      : 'admin'
  );
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(initialSession?.isAuthenticated));
  const [activeDoctorId, setActiveDoctorId] = useState(initialSession?.activeDoctorId || 'DOC-201');
  const [activePatientId, setActivePatientId] = useState(initialSession?.activePatientId || 'PAT-1001');

  const persistSession = useCallback((next) => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, []);

  const switchRole = useCallback(
    (role) => {
      if (ROLE_PROFILES[role]) {
        setActiveRole(role);
        setIsAuthenticated(true);
        persistSession({
          activeRole: role,
          isAuthenticated: true,
          activeDoctorId,
          activePatientId,
        });
      }
    },
    [activeDoctorId, activePatientId, persistSession]
  );

  const loginWithCredentials = useCallback(
    (email, password) => {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const account = DEMO_ACCOUNTS.find((acc) => acc.email.toLowerCase() === cleanEmail);

      if (!account) {
        return {
          ok: false,
          error: 'No demo account matches this email. Try one of the Quick Demo Access roles below.',
        };
      }

      if (account.password !== password) {
        return {
          ok: false,
          error: 'Incorrect password for this demonstration account. Use Demo@123.',
        };
      }

      setActiveRole(account.role);
      setIsAuthenticated(true);
      persistSession({
        activeRole: account.role,
        isAuthenticated: true,
        activeDoctorId,
        activePatientId,
      });
      return {
        ok: true,
        role: account.role,
        redirectTo: account.redirectTo,
        profile: ROLE_PROFILES[account.role],
      };
    },
    [activeDoctorId, activePatientId, persistSession]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setActiveRole('admin');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const currentUser = useMemo(() => {
    return ROLE_PROFILES[activeRole] || ROLE_PROFILES.admin;
  }, [activeRole]);

  const value = {
    activeRole,
    isAuthenticated,
    activeDoctorId,
    activePatientId,
    setActiveDoctorId,
    setActivePatientId,
    switchRole,
    loginWithCredentials,
    logout,
    currentUser,
    roleProfiles: ROLE_PROFILES,
    demoAccounts: DEMO_ACCOUNTS,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
