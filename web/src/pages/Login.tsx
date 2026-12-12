import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  Microscope,
  ShieldCheck,
  ArrowLeft,
  Code2,
  Sun,
  Moon,
  Dna,
  Activity,
  ScanSearch,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/common/Button';
import { getApiBaseUrl, setApiBaseUrl } from '../services/apiClient';

const loginValidationSchema = z.object({
  email: z.string().email('Please enter a valid hospital email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginValidationSchema>;

interface OnboardingSlide {
  step: number;
  tag: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  icon: React.ReactNode;
}

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    step: 0,
    tag: 'Digital Pathology AI',
    title: 'Smart Disease & Biopsy Screening',
    subtitle:
      'Your intelligent clinical assistant for lymph node biopsy evaluation, cellular morphology triage, and diagnostic support.',
    buttonLabel: 'Next Step',
    icon: <Microscope className="w-16 h-16 text-white" strokeWidth={1.7} />,
  },
  {
    step: 1,
    tag: 'MIL Attention Engine',
    title: 'Precision Metastasis Risk Scoring',
    subtitle:
      'Automatically segments 256×256 histology patches with CLAM gated-attention pooling to surface high-risk tumor regions.',
    buttonLabel: 'Next Step',
    icon: <ScanSearch className="w-16 h-16 text-white" strokeWidth={1.7} />,
  },
  {
    step: 2,
    tag: 'Connected Care Workspace',
    title: 'Unified Reports & Cross-Device Sync',
    subtitle:
      'Keep every patient chart, biopsy slide scan, and longitudinal comparison synchronized across web and mobile.',
    buttonLabel: 'Get Started',
    icon: <ShieldCheck className="w-16 h-16 text-white" strokeWidth={1.7} />,
  },
];

export const Login: React.FC = () => {
  const { login, isAuthenticated, doctor } = useAuth();
  const { success, error: toastError } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // 0, 1, 2 = Full-page Onboarding screens; 3 = Disease-themed Sign In screen
  const [screenIndex, setScreenIndex] = useState<number>(isAuthenticated ? 3 : 0);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverUrlInput, setServerUrlInput] = useState(() => getApiBaseUrl());

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginValidationSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const handleQuickDemoLogin = () => {
    setValue('email', 'doctor@hospital.org');
    setValue('password', 'Password123!');
    handleSubmit(onSubmit)();
  };

  const onSubmit = async (data: LoginFormValues) => {
    setAuthError(null);
    try {
      await login({
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      });
      success('Authenticated successfully. Welcome back, Doctor.');
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.message || 'Unable to connect to the authentication service. Please try again.';
      setAuthError(msg);
      toastError(msg);
    }
  };

  // ── Screens 1–3: Full-Page Onboarding Flow ──────────────────────────────────
  if (screenIndex < ONBOARDING_SLIDES.length) {
    const slide = ONBOARDING_SLIDES[screenIndex];

    return (
      <div className="relative flex-1 min-h-screen w-full flex flex-col justify-between bg-gradient-to-b from-[#E7F0EC] via-[#EEF4F1] to-[#E1ECE7] dark:from-[#0A131A] dark:via-[#0E1922] dark:to-[#0A151B] px-6 sm:px-10 pt-6 pb-10 overflow-hidden transition-colors">
        {/* Soft corner radial aura */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#0D8A74]/10 dark:bg-emerald-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#0D8A74]/10 dark:bg-teal-500/10 blur-2xl" />

        {/* Full-Width Top Bar */}
        <div className="relative z-10 w-full max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            {screenIndex > 0 ? (
              <button
                type="button"
                onClick={() => setScreenIndex(prev => prev - 1)}
                className="p-2 -ml-2 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition"
                aria-label="Previous onboarding screen"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs font-bold text-[#0B7A69] dark:text-emerald-400">
                <Dna className="w-4 h-4" />
                <span>PathoAI .MIL</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 transition"
              aria-label="Toggle dark or light mode"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setScreenIndex(3)}
              className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B7A69] dark:hover:text-emerald-400 px-3 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition"
            >
              Skip
            </button>
          </div>
        </div>

        {/* Full-Page Center Hero Content */}
        <div className="relative z-10 w-full max-w-lg mx-auto my-auto flex flex-col items-center text-center py-8">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0D8A74]/10 dark:bg-emerald-500/15 border border-[#0D8A74]/20 dark:border-emerald-400/25 text-[#096C5C] dark:text-emerald-300 text-xs font-bold tracking-wide mb-8">
            <Activity className="w-3.5 h-3.5" />
            {slide.tag}
          </span>

          <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-[36px] bg-gradient-to-br from-[#0F927C] to-[#086E5D] flex items-center justify-center shadow-[0_24px_50px_rgba(13,138,116,0.28)] mb-10">
            {slide.icon}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F1E2A] dark:text-white tracking-tight leading-tight max-w-md">
            {slide.title}
          </h1>

          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 mt-4 max-w-md">
            {slide.subtitle}
          </p>
        </div>

        {/* Full-Page Bottom Dots + Next CTA */}
        <div className="relative z-10 w-full max-w-md mx-auto space-y-6">
          <div className="flex items-center justify-center gap-2.5">
            {ONBOARDING_SLIDES.map(s => (
              <button
                key={s.step}
                type="button"
                onClick={() => setScreenIndex(s.step)}
                aria-label={`Screen ${s.step + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  screenIndex === s.step
                    ? 'w-8 bg-[#0D8A74] dark:bg-emerald-400'
                    : 'w-2 bg-slate-400/40 dark:bg-slate-700 hover:bg-slate-400/70'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setScreenIndex(prev => prev + 1)}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#0E907B] to-[#097362] hover:brightness-105 active:scale-[0.99] text-white font-bold text-base shadow-[0_14px_30px_rgba(13,138,116,0.28)] transition"
          >
            {slide.buttonLabel}
          </button>
        </div>
      </div>
    );
  }

  // ── Screen 4: Full-Page Disease Screening Sign-In Screen (No '+' Symbol) ───
  return (
    <div className="flex-1 min-h-screen w-full flex flex-col justify-between bg-gradient-to-b from-[#C7DFD7] via-[#D4E6E0] to-[#C2DAD2] dark:from-[#091319] dark:via-[#0D1A23] dark:to-[#081117] px-6 sm:px-10 pt-5 pb-8 text-[#111D2C] dark:text-slate-100 transition-colors">
      {/* Top Bar */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={() => setScreenIndex(0)}
          className="p-2 -ml-2 text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition"
          aria-label="Back to onboarding"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition"
            aria-label="Toggle dark or light mode"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowServerConfig(prev => !prev)}
            className="p-2 -mr-1 text-[#0B7A69] dark:text-emerald-400 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition"
            title="Configure Server URL"
            aria-label="Configure Server URL"
          >
            <Code2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Collapsible Server URL Config */}
      {showServerConfig && (
        <div className="w-full max-w-md mx-auto mt-2 p-3 bg-[#F3F7F5] dark:bg-[#13212C] border border-[#0D8A74]/30 rounded-2xl text-left space-y-2 shadow-sm">
          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            Backend API URL (no rebuild required)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={serverUrlInput}
              onChange={e => setServerUrlInput(e.target.value)}
              placeholder="http://10.206.1.19:5000/api"
              className="w-full px-3 py-1.5 bg-white dark:bg-[#0D1821] border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#0D8A74]"
            />
            <button
              type="button"
              onClick={() => {
                const updated = setApiBaseUrl(serverUrlInput);
                setServerUrlInput(updated);
                setAuthError(null);
                success(`Backend URL set to ${updated}`);
              }}
              className="px-3 py-1.5 bg-[#0D8A74] text-white text-xs font-semibold rounded-xl shrink-0"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Centered Sign-In Content */}
      <div className="w-full max-w-md mx-auto my-auto py-4">
        {/* Disease / Pathology Screening Emblem (No '+') */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 rounded-full bg-[#B0D2C7] dark:bg-emerald-500/15 border border-[#0D8A74]/20 dark:border-emerald-400/25 flex items-center justify-center shadow-inner">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0F8B77] to-[#086757] text-white flex items-center justify-center shadow-md">
              <Microscope className="w-6 h-6" />
            </div>
          </div>
          <span className="mt-2.5 text-[11px] font-bold uppercase tracking-widest text-[#096C5C] dark:text-emerald-400">
            Histopathology & Disease Screening
          </span>
        </div>

        {/* Heading */}
        <div className="mb-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0F1E2A] dark:text-white">
            Welcome Back
          </h2>
          <p className="text-sm text-[#3F5D57] dark:text-slate-300 mt-1 leading-snug">
            Sign in to evaluate biopsy slides and nodal metastasis risk
          </p>
        </div>

        {isAuthenticated && doctor && (
          <div className="mb-4 p-3 bg-[#F3F7F5] dark:bg-[#13212C] border border-[#0D8A74]/30 rounded-2xl text-xs flex items-center justify-between gap-2 shadow-sm">
            <div className="truncate">
              <div className="font-bold text-slate-900 dark:text-white truncate">
                Active: {doctor.name}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                {doctor.email}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-3 py-1.5 bg-[#0D8A74] text-white font-semibold rounded-xl text-xs shrink-0"
            >
              Open
            </button>
          </div>
        )}

        {authError && (
          <div className="mb-4 flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-2xl text-xs text-rose-800 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>{authError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#111D2C] dark:text-slate-200 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#0D8A74] dark:text-emerald-400 absolute left-4 top-3.5 pointer-events-none" />
              <input
                type="email"
                placeholder="Enter your email"
                {...register('email')}
                autoComplete="email"
                className="w-full pl-11 pr-4 py-3 bg-[#F4F8F6] dark:bg-[#13212C] border-2 border-[#0D8A74]/60 dark:border-emerald-500/40 focus:border-[#0B7A69] dark:focus:border-emerald-400 rounded-2xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none transition shadow-xs"
              />
            </div>
            {errors.email?.message && (
              <p className="text-xs text-rose-700 dark:text-rose-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111D2C] dark:text-slate-200 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#0D8A74]/80 dark:text-emerald-400/80 absolute left-4 top-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                {...register('password')}
                autoComplete="current-password"
                className="w-full pl-11 pr-11 py-3 bg-[#F4F8F6] dark:bg-[#13212C] border border-white/80 dark:border-slate-700 focus:border-[#0D8A74] dark:focus:border-emerald-400 rounded-2xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none transition shadow-xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password?.message && (
              <p className="text-xs text-rose-700 dark:text-rose-400 mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="text-xs font-semibold text-[#0B7A69] dark:text-emerald-400 hover:underline"
            >
              Demo: 1-Click Sign In
            </button>

            <a
              href="#forgot-password"
              onClick={e => {
                e.preventDefault();
                alert('Please contact your hospital system administrator for credentials recovery.');
              }}
              className="text-xs font-semibold text-[#0B7A69] dark:text-emerald-400 hover:underline"
            >
              Forgot Password?
            </a>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full py-3.5 rounded-2xl bg-[#0D8A74] hover:bg-[#0B7A69] text-white font-bold text-base shadow-[0_10px_24px_rgba(13,138,116,0.28)] border-0 mt-2"
          >
            Sign In
          </Button>
        </form>
      </div>

      {/* Bottom Sign Up Link */}
      <div className="w-full max-w-md mx-auto text-center text-xs text-[#3F5D57] dark:text-slate-400 pt-3">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-[#0B7A69] dark:text-emerald-400 hover:underline">
          Sign Up
        </Link>
      </div>
    </div>
  );
};
