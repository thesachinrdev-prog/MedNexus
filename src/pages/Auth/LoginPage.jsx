import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Building2,
  Stethoscope,
  UserRound,
  ClipboardList,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Check,
} from 'lucide-react';
import { useUser, DEMO_ACCOUNTS } from '../../context/UserContext';
import { useHospital } from '../../context/HospitalContext';
import mednexusLogo from '../../assets/mednexus-logo.png';
import ToastContainer from '../../components/common/ToastContainer';
import { EASE_OUT } from '../../utils/motion';

const ROLE_META = {
  admin: {
    icon: Building2,
    title: 'Administrator',
    description: 'Hospital operations & analytics',
  },
  doctor: {
    icon: Stethoscope,
    title: 'Doctor',
    description: 'Clinical consultations & charts',
  },
  patient: {
    icon: UserRound,
    title: 'Patient',
    description: 'Appointments & health records',
  },
  receptionist: {
    icon: ClipboardList,
    title: 'Receptionist',
    description: 'Registration & front-desk queue',
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { loginWithCredentials } = useUser();
  const { settings, addToast } = useHospital();

  const requestedRole = new URLSearchParams(location.search).get('role');
  const initialAccount =
    DEMO_ACCOUNTS.find((acc) => acc.role === requestedRole) || DEMO_ACCOUNTS[0];

  const [email, setEmail] = useState(initialAccount.email);
  const [password, setPassword] = useState(initialAccount.password);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [selectedQuickRole, setSelectedQuickRole] = useState(initialAccount.role);
  const [errorMsg, setErrorMsg] = useState('');
  const [hintMsg, setHintMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    const roleParam = new URLSearchParams(location.search).get('role');
    if (!roleParam) return;
    const matched = DEMO_ACCOUNTS.find((acc) => acc.role === roleParam);
    if (matched) {
      setSelectedQuickRole(matched.role);
      setEmail(matched.email);
      setPassword(matched.password);
      setErrorMsg('');
      setHintMsg('');
    }
  }, [location.search]);

  const handleSelectQuickRole = (account) => {
    setSelectedQuickRole(account.role);
    setEmail(account.email);
    setPassword(account.password);
    setErrorMsg('');
    setHintMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setHintMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your MedNexus email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const result = loginWithCredentials(trimmedEmail, password);
      setSubmitting(false);

      if (!result.ok) {
        setErrorMsg(result.error);
        return;
      }

      addToast(
        `Signed in as ${result.profile.name} (${result.profile.label}).`,
        'success',
        result.profile.badge
      );
      const fromPath = location.state?.from;
      const roleAllowed =
        fromPath &&
        ((result.role === 'admin' &&
          !fromPath.startsWith('/doctor/') &&
          !fromPath.startsWith('/patient/') &&
          !fromPath.startsWith('/receptionist/')) ||
          fromPath.startsWith(`/${result.role}/`));
      navigate(roleAllowed ? fromPath : result.redirectTo);
    }, 260);
  };

  return (
    <div className="relative min-h-screen portal-ambient-surface text-[#172B3A] flex flex-col overflow-x-hidden">
      {/* Ambient Architectural Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-0 portal-arch-grid" />
        <div className="absolute inset-0 portal-noise-overlay" />
        <div
          className="portal-glow-primary absolute -top-40 left-1/2 -translate-x-1/2 h-[540px] w-[720px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 127, 128, 0.1) 0%, rgba(20, 127, 128, 0.035) 48%, transparent 72%)',
          }}
        />
        <div
          className="portal-glow-secondary absolute -bottom-40 right-[10%] h-[420px] w-[480px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 127, 128, 0.065) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Minimal Perimeter Navigation */}
      <header className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-5 pb-2 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="group inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#64748B] hover:text-[#172B3A] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          <span>Back to MedNexus</span>
        </Link>

        <span className="hidden sm:inline-block text-[12px] font-medium text-[#64748B]">
          {settings?.hospitalName || 'MedNexus Medical Centre'}
        </span>
      </header>

      {/* Centrally Balanced Authentication Composition */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="w-full max-w-[496px]"
        >
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <img
                src={mednexusLogo}
                alt="MedNexus"
                className="w-9 h-9 rounded-lg object-cover ring-1 ring-[#E5EDF1]"
              />
              <span className="text-[18px] font-semibold tracking-[-0.03em] text-[#172B3A] group-hover:text-[#147F80] transition-colors">
                MedNexus
              </span>
            </Link>
            <p className="mt-1.5 text-[12px] font-medium text-[#64748B]">
              Hospital Management System
            </p>
          </div>

          {/* Single Unified Authentication Surface */}
          <section
            aria-label="Sign in"
            className="bg-white rounded-[14px] border border-[#E5EDF1] shadow-[0_18px_48px_-20px_rgba(23,43,58,0.12)] overflow-hidden"
          >
            {/* Welcome Heading */}
            <div className="px-6 pt-6 pb-5 sm:px-8 sm:pt-7 border-b border-[#F1F5F9]">
              <h1 className="text-[23px] sm:text-[25px] font-semibold tracking-[-0.03em] text-[#172B3A] leading-tight">
                Welcome back
              </h1>
              <p className="mt-1 text-[13.5px] text-[#64748B] leading-relaxed">
                Select your workspace role and sign in to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-5">
              {/* Integrated Role Selection */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[12px] font-semibold text-[#172B3A]">
                    Workspace role
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    Autofills demo access
                  </span>
                </div>

                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                  role="radiogroup"
                  aria-label="Workspace roles"
                >
                  {DEMO_ACCOUNTS.map((acc) => {
                    const meta = ROLE_META[acc.role] || {
                      icon: Building2,
                      title: acc.label,
                      description: '',
                    };
                    const Icon = meta.icon;
                    const active =
                      selectedQuickRole === acc.role &&
                      email.trim().toLowerCase() === acc.email;

                    return (
                      <button
                        key={acc.role}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectQuickRole(acc)}
                        className={`group relative flex items-start gap-2.5 p-3 rounded-[10px] border text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147F80]/40 ${
                          active
                            ? 'bg-[#F0FDFA]/75 border-[#147F80] shadow-[0_2px_8px_-2px_rgba(20,127,128,0.14)]'
                            : 'bg-[#FAFBFC] border-[#E5EDF1] hover:bg-white hover:border-[#BFD6D6]'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                            active
                              ? 'bg-[#147F80] border-[#147F80] text-white'
                              : 'bg-white border-[#E5EDF1] text-[#64748B] group-hover:text-[#147F80]'
                          }`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                        </span>

                        <div className="min-w-0 flex-1 pr-4">
                          <p
                            className={`text-[12.5px] font-semibold leading-tight truncate ${
                              active ? 'text-[#147F80]' : 'text-[#172B3A]'
                            }`}
                          >
                            {meta.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#64748B] leading-snug truncate">
                            {meta.description}
                          </p>
                        </div>

                        <span
                          className={`absolute top-3 right-3 w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                            active
                              ? 'border-[#147F80] bg-[#147F80] text-white'
                              : 'border-[#CBD5E1] bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {active && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-[#F1F5F9]" />

              {/* Validation & Hint Messages */}
              <AnimatePresence mode="wait">
                {errorMsg && (
                  <motion.div
                    key="err"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: EASE_OUT }}
                    role="alert"
                    className="flex items-start gap-2.5 p-3 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] text-[12.5px] text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}

                {hintMsg && (
                  <motion.div
                    key="hint"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: EASE_OUT }}
                    className="flex items-start gap-2.5 p-3 rounded-[10px] bg-[#F0FDFA] border border-[#CCFBF1] text-[12.5px] text-[#147F80]"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{hintMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Credentials */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-[12px] font-medium text-[#172B3A] mb-1.5"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="admin@mednexus.demo"
                      className="w-full h-11 pl-10 pr-3.5 text-[13.5px] bg-[#FAFBFC] focus:bg-white border border-[#E5EDF1] hover:border-[#BFD6D6] rounded-[10px] text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-[12px] font-medium text-[#172B3A] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Enter password"
                      className="w-full h-11 pl-10 pr-10 text-[13.5px] bg-[#FAFBFC] focus:bg-white border border-[#E5EDF1] hover:border-[#BFD6D6] rounded-[10px] text-[#172B3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#147F80] focus:ring-2 focus:ring-[#147F80]/15 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="p-1.5 rounded-md text-[#64748B] hover:text-[#172B3A] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 text-[12.5px]">
                <label className="inline-flex items-center gap-2 text-[#64748B] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#CBD5E1] text-[#147F80] focus:ring-[#147F80]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setHintMsg(
                      'All four demonstration accounts use password: Demo@123. Select any workspace role above to autofill credentials.'
                    )
                  }
                  className="font-medium text-[#147F80] hover:text-[#0F6B6C] hover:underline transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                whileTap={!submitting && !shouldReduceMotion ? { scale: 0.99 } : undefined}
                className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-[10px] bg-[#147F80] hover:bg-[#0F6B6C] active:bg-[#0B5758] text-white text-[13.5px] font-semibold shadow-[0_1px_3px_rgba(20,127,128,0.25)] transition-colors disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </form>
          </section>

          {/* Quiet Footer Anchor */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12px] text-[#64748B]">
            <Link
              to="/dashboard"
              className="font-medium text-[#147F80] hover:text-[#0F6B6C] hover:underline transition-colors"
            >
              Browse all workspaces
            </Link>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span>Interactive demonstration environment</span>
          </div>
        </motion.div>
      </main>

      <ToastContainer />
    </div>
  );
}
