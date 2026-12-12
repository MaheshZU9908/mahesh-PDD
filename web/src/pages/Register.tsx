import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, Building, Award, Phone, AlertCircle, Microscope, ArrowLeft, Sun, Moon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/common/Button';
import { FormField } from '../components/common/FormField';

const registerValidationSchema = z
  .object({
    name: z.string().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().email('Please enter a valid email address'),
    specialization: z.string().min(2, 'Specialization is required'),
    qualification: z.string().min(2, 'Medical qualification is required'),
    hospital: z.string().min(2, 'Hospital / Institution name is required'),
    phone: z.string().optional(),
    professionalId: z.string().optional(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerValidationSchema>;

export const Register: React.FC = () => {
  const { register: registerAuth } = useAuth();
  const { success, error: toastError } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerValidationSchema),
    defaultValues: {
      name: 'Dr. ',
      email: '',
      specialization: 'Surgical Histopathology & Oncology',
      qualification: 'MD, FRCPath',
      hospital: 'Metropolitan University Medical Center',
      phone: '',
      professionalId: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setAuthError(null);
    try {
      await registerAuth({
        name: data.name,
        email: data.email,
        password: data.password,
        specialization: data.specialization,
        qualification: data.qualification,
        hospital: data.hospital,
        phone: data.phone,
        professionalId: data.professionalId,
      });
      success('Doctor account successfully registered. Welcome to the clinical workspace.');
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.message || 'Registration failed. Please try again.';
      setAuthError(msg);
      toastError(msg);
    }
  };

  return (
    <div className="flex-1 min-h-screen w-full flex flex-col bg-gradient-to-b from-[#C7DFD7] via-[#D4E6E0] to-[#C2DAD2] dark:from-[#091319] dark:via-[#0D1A23] dark:to-[#081117] px-6 sm:px-10 pt-5 pb-8 text-[#111D2C] dark:text-slate-100 overflow-y-auto transition-colors">
      <div className="w-full max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Link
            to="/login"
            className="p-2 -ml-2 text-[#111D2C] dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition inline-flex items-center gap-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Sign In</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className="w-9 h-9 rounded-xl bg-[#0B7A69] text-white flex items-center justify-center shadow-sm">
              <Microscope className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#111D2C] dark:text-white">Create Account</h2>
          <p className="text-xs text-[#3F5D57] dark:text-slate-300 mt-0.5">
            Register attending clinician profile for PathoAI diagnostics
          </p>
        </div>

        <div className="bg-[#F3F7F5] dark:bg-[#131F2A] rounded-3xl p-5 sm:p-6 shadow-sm border border-[#D4E1DC] dark:border-slate-800">
        {authError && (
          <div className="mb-5 flex items-start gap-2.5 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>{authError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <FormField label="Full Name & Title" error={errors.name?.message} required>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Dr. Sarah Lin"
                {...register('name')}
                className="clinical-input pl-10"
              />
            </div>
          </FormField>

          <FormField label="Hospital Email" error={errors.email?.message} required>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="email"
                placeholder="s.lin@medcenter.org"
                {...register('email')}
                className="clinical-input pl-10"
              />
            </div>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Specialization" error={errors.specialization?.message} required>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Pathology / Oncology"
                  {...register('specialization')}
                  className="clinical-input pl-10"
                />
              </div>
            </FormField>

            <FormField label="Qualification" error={errors.qualification?.message} required>
              <input
                type="text"
                placeholder="MD, PhD, FCAP"
                {...register('qualification')}
                className="clinical-input"
              />
            </FormField>
          </div>

          <FormField label="Hospital / Medical Institute" error={errors.hospital?.message} required>
            <div className="relative">
              <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Memorial Hospital Center"
                {...register('hospital')}
                className="clinical-input pl-10"
              />
            </div>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Phone (Optional)" error={errors.phone?.message}>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="tel"
                  placeholder="+1 555-0144"
                  {...register('phone')}
                  className="clinical-input pl-10"
                />
              </div>
            </FormField>

            <FormField label="Medical License / ID" error={errors.professionalId?.message}>
              <input
                type="text"
                placeholder="MD-839210"
                {...register('professionalId')}
                className="clinical-input"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Password" error={errors.password?.message} required>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="clinical-input pl-10"
                />
              </div>
            </FormField>

            <FormField label="Confirm Password" error={errors.confirmPassword?.message} required>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('confirmPassword')}
                  className="clinical-input pl-10"
                />
              </div>
            </FormField>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full py-3 rounded-2xl bg-[#0D8A74] hover:bg-[#0B7A69] text-white font-bold shadow-[0_10px_24px_rgba(13,138,116,0.25)] border-0 mt-2"
            isLoading={isSubmitting}
          >
            Sign Up
          </Button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#0B7A69] dark:text-emerald-400 hover:underline">
            Sign In
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
};
