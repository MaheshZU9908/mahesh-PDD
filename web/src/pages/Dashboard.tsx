import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Microscope,
  AlertOctagon,
  ShieldCheck,
  ArrowRight,
  Plus,
  Activity,
  Clock,
  Sparkles,
  History,
  FileText,
  UserCheck,
  ChevronRight,
  Sun,
  Moon,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { DashboardSummary } from '../types/dashboard';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { RiskBadge } from '../components/common/RiskBadge';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';

export const Dashboard: React.FC = () => {
  const { doctor } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardService.getSummary();
      setSummary(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load dashboard metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (isLoading) {
    return <LoadingState message="Loading live clinical KPIs and risk distribution..." className="h-96" />;
  }

  if (error || !summary) {
    return (
      <ErrorState
        title="Dashboard Data Unavailable"
        message={error || 'Failed to retrieve clinical metrics from the server.'}
        onRetry={fetchDashboard}
      />
    );
  }

  const totalPreds = summary.totalPredictions || 0;
  const highRiskPercent = totalPreds > 0 ? Math.round((summary.highRiskCount / totalPreds) * 100) : 0;
  const modRiskPercent = totalPreds > 0 ? Math.round((summary.moderateRiskCount / totalPreds) * 100) : 0;
  const lowRiskPercent = totalPreds > 0 ? Math.round((summary.lowRiskCount / totalPreds) * 100) : 0;

  const quickActions = [
    {
      label: 'New Scan',
      path: '/predictions/new',
      icon: <Microscope className="w-5 h-5" />,
      bg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    },
    {
      label: 'Patients',
      path: '/patients',
      icon: <Users className="w-5 h-5" />,
      bg: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/25',
    },
    {
      label: 'History',
      path: '/predictions',
      icon: <History className="w-5 h-5" />,
      bg: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
    },
    {
      label: 'Reports',
      path: '/reports',
      icon: <FileText className="w-5 h-5" />,
      bg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
    },
    {
      label: 'Profile',
      path: '/profile',
      icon: <UserCheck className="w-5 h-5" />,
      bg: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Realistic Medical APK Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F8C76] to-[#086252] dark:from-[#0C2F2B] dark:to-[#091D23] p-5 sm:p-7 text-white shadow-[0_14px_35px_rgba(13,138,116,0.20)]">
        <div className="pointer-events-none absolute -top-16 -right-16 w-52 h-52 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 left-1/4 w-64 h-64 rounded-full bg-black/10" />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              CLAM MIL Pipeline Ready
            </div>

            {/* Home Screen Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/20 hover:bg-black/30 border border-white/15 text-xs font-semibold text-white transition"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-emerald-100" />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Welcome, {doctor?.name || 'Doctor'}
              </h1>
              <p className="text-xs text-emerald-50/90 mt-1 max-w-xl">
                {doctor?.hospital || 'Clinical Oncology Center'} • Nodal Metastasis Decision-Support
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 w-full sm:w-auto sm:flex sm:items-center shrink-0">
              <Button
                variant="outline"
                size="md"
                className="bg-white/15 border-white/25 text-white hover:bg-white/20 justify-center text-xs sm:text-sm py-2.5 rounded-2xl"
                onClick={() => navigate('/predictions/new')}
                leftIcon={<Microscope className="w-4 h-4 shrink-0" />}
              >
                Scan Slide
              </Button>
              <Button
                variant="outline"
                size="md"
                className="bg-white/15 border-white/25 text-white hover:bg-white/20 justify-center text-xs sm:text-sm py-2.5 rounded-2xl"
                onClick={() => navigate('/patients')}
                leftIcon={<Plus className="w-4 h-4 shrink-0" />}
              >
                Add Patient
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Native APK Quick Actions Strip */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {quickActions.map(action => (
          <button
            key={action.path}
            type="button"
            onClick={() => navigate(action.path)}
            className="flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 bg-[#F3F7F5] dark:bg-[#131F2A] border border-[#D4E1DC] dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md active:scale-95 transition"
          >
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${action.bg}`}>
              {action.icon}
            </div>
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate max-w-full">
              {action.label}
            </span>
          </button>
        ))}
      </div>

      {/* 2x2 High-End Metric Cards (clickable navigation) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card
          hoverable
          role="button"
          tabIndex={0}
          onClick={() => navigate('/patients')}
          onKeyDown={e => e.key === 'Enter' && navigate('/patients')}
          className="p-4 sm:p-5 rounded-2xl cursor-pointer active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Patients
            </span>
            <div className="p-2 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 rounded-xl">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.totalPatients}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">enrolled</span>
          </div>
        </Card>

        <Card
          hoverable
          role="button"
          tabIndex={0}
          onClick={() => navigate('/predictions')}
          onKeyDown={e => e.key === 'Enter' && navigate('/predictions')}
          className="p-4 sm:p-5 rounded-2xl cursor-pointer active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Analyses
            </span>
            <div className="p-2 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 rounded-xl">
              <Microscope className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.totalPredictions}
            </span>
            <span className="text-[11px] text-cyan-700 dark:text-cyan-300 font-semibold">MIL slides</span>
          </div>
        </Card>

        <Card
          hoverable
          role="button"
          tabIndex={0}
          onClick={() => navigate('/predictions?riskCategory=HIGH')}
          onKeyDown={e => e.key === 'Enter' && navigate('/predictions?riskCategory=HIGH')}
          className="p-4 sm:p-5 rounded-2xl border-rose-300/60 dark:border-rose-900/60 bg-[#F7EFF0] dark:bg-[#1E1419] cursor-pointer active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider">
              High Risk
            </span>
            <div className="p-2 bg-rose-500/15 text-rose-600 dark:text-rose-300 rounded-xl">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-rose-900 dark:text-rose-200 tabular-nums">
              {summary.highRiskCount}
            </span>
            <span className="text-[11px] text-rose-700 dark:text-rose-300 font-bold font-mono">
              ({highRiskPercent}%)
            </span>
          </div>
        </Card>

        <Card
          hoverable
          role="button"
          tabIndex={0}
          onClick={() => navigate('/predictions?riskCategory=LOW')}
          onKeyDown={e => e.key === 'Enter' && navigate('/predictions?riskCategory=LOW')}
          className="p-4 sm:p-5 rounded-2xl border-emerald-300/60 dark:border-emerald-900/60 bg-[#EAF4F0] dark:bg-[#10201C] cursor-pointer active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
              Low / Mod
            </span>
            <div className="p-2 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 rounded-xl">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-emerald-950 dark:text-emerald-200 tabular-nums">
              {summary.lowRiskCount + summary.moderateRiskCount}
            </span>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-bold font-mono">
              ({totalPreds > 0 ? 100 - highRiskPercent : 0}%)
            </span>
          </div>
        </Card>
      </div>

      {/* Risk Distribution Breakdown */}
      <Card className="p-5 sm:p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
              Nodal Metastasis Risk Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Cohort-wide aggregation across Multi-Instance Learning slide scans
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Low ({summary.lowRiskCount})
            </span>
            <span className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Mod ({summary.moderateRiskCount})
            </span>
            <span className="flex items-center gap-1.5 text-rose-800 dark:text-rose-300 bg-rose-500/15 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              High ({summary.highRiskCount})
            </span>
          </div>
        </div>

        {totalPreds > 0 ? (
          <div className="h-3.5 w-full bg-[#DFE9E5] dark:bg-slate-800 rounded-full overflow-hidden flex gap-0.5 p-0.5">
            {lowRiskPercent > 0 && (
              <div
                style={{ width: `${lowRiskPercent}%` }}
                className="bg-emerald-500 rounded-full transition-all duration-500"
                title={`Low Risk: ${summary.lowRiskCount} (${lowRiskPercent}%)`}
              />
            )}
            {modRiskPercent > 0 && (
              <div
                style={{ width: `${modRiskPercent}%` }}
                className="bg-amber-500 rounded-full transition-all duration-500"
                title={`Moderate Risk: ${summary.moderateRiskCount} (${modRiskPercent}%)`}
              />
            )}
            {highRiskPercent > 0 && (
              <div
                style={{ width: `${highRiskPercent}%` }}
                className="bg-rose-500 rounded-full transition-all duration-500"
                title={`High Risk: ${summary.highRiskCount} (${highRiskPercent}%)`}
              />
            )}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-[#E8F0EC] dark:bg-slate-800/50 rounded-xl">
            No biopsy predictions recorded yet. Tap Scan Slide to populate risk telemetry.
          </div>
        )}
      </Card>

      {/* Native List Cards: Recent Patients & Recent Predictions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5 rounded-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE7E2] dark:border-slate-800 mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Patients</h3>
            </div>
            <Link
              to="/patients"
              className="text-xs font-semibold text-[#0B7A69] dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {summary.recentPatients.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No patients registered yet. Tap Add Patient to get started.
            </div>
          ) : (
            <div className="space-y-2">
              {summary.recentPatients.map(patient => (
                <div
                  key={patient.id}
                  onClick={() => navigate(`/patients/${patient.id}`)}
                  className="p-3 flex items-center justify-between bg-[#E8F0EC] dark:bg-[#192836] hover:bg-[#DCE8E3] dark:hover:bg-[#1E3040] active:scale-[0.99] rounded-2xl border border-[#D1DFD9] dark:border-slate-700/70 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#C2DDD5] dark:bg-emerald-500/20 text-[#086E5D] dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                      {patient.full_name
                        .split(' ')
                        .map(n => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className="truncate">{patient.full_name}</span>
                        <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300 bg-[#F3F7F5] dark:bg-slate-800 px-1.5 py-0.5 rounded-md border border-[#CFDDD7] dark:border-slate-700 shrink-0">
                          {patient.patient_id}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                        {patient.age} yrs • {patient.gender} • {patient.diagnosis}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5 rounded-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE7E2] dark:border-slate-800 mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0D8A74] dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent MIL Scans</h3>
            </div>
            <Link
              to="/predictions"
              className="text-xs font-semibold text-[#0B7A69] dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              Full Log <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {summary.recentPredictions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No predictions generated yet. Upload a biopsy slide to run inference.
            </div>
          ) : (
            <div className="space-y-2">
              {summary.recentPredictions.map(pred => (
                <div
                  key={pred.id}
                  onClick={() => navigate(`/predictions/${pred.id}`)}
                  className="p-3 flex items-center justify-between bg-[#E8F0EC] dark:bg-[#192836] hover:bg-[#DCE8E3] dark:hover:bg-[#1E3040] active:scale-[0.99] rounded-2xl border border-[#D1DFD9] dark:border-slate-700/70 cursor-pointer transition"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {pred.patient?.full_name || 'Patient'} ({pred.patient?.patient_id})
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{new Date(pred.created_at).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="truncate">{pred.model_name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <RiskBadge category={pred.risk_category} probability={pred.probability} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
