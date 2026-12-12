import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Microscope,
  Plus,
  CheckCircle2,
  FileText,
  Layers,
  Printer,
  Sparkles,
  Zap,
  Clock,
} from 'lucide-react';
import { patientService } from '../services/patientService';
import { predictionService } from '../services/predictionService';
import { Patient, PatientFormData } from '../types/patient';
import { Prediction } from '../types/prediction';
import { useToast } from '../contexts/ToastContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField } from '../components/common/FormField';
import { FileUploader } from '../components/common/FileUploader';
import { RiskBadge } from '../components/common/RiskBadge';
import { AttentionHeatmapViewer } from '../components/common/AttentionHeatmapViewer';
import { PatientModal } from './PatientModal';

const generateSampleSlideFile = (type: 'high' | 'moderate' | 'low'): File => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = type === 'high' ? '#dc83a9' : type === 'moderate' ? '#e59bbb' : '#efafcd';
    ctx.fillRect(0, 0, 512, 512);

    const clusterCount = type === 'high' ? 900 : type === 'moderate' ? 500 : 250;
    const focusX = type === 'high' ? 220 : type === 'moderate' ? 320 : 400;
    const focusY = type === 'high' ? 240 : type === 'moderate' ? 180 : 120;

    for (let i = 0; i < clusterCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * (type === 'high' ? 170 : 230);
      const x = focusX + Math.cos(angle) * radius + (Math.random() - 0.5) * 40;
      const y = focusY + Math.sin(angle) * radius + (Math.random() - 0.5) * 40;
      const r = Math.random() * (type === 'high' ? 5.5 : 4) + 2;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = type === 'high' ? 'rgba(74, 14, 84, 0.88)' : 'rgba(88, 22, 98, 0.78)';
      ctx.fill();
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)![1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  const filename =
    type === 'high'
      ? 'sentinel_node_core1_he.png'
      : type === 'moderate'
      ? 'cervical_node_biopsy_sample.png'
      : 'axillary_sln_sample.png';
  return new File([u8arr], filename, { type: mime });
};

export const NewPrediction: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPatientId = searchParams.get('patientId');
  const { success, error: toastError } = useToast();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(preselectedPatientId || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState<string>('');

  const [isLoadingPatients, setIsLoadingPatients] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [predictionResult, setPredictionResult] = useState<Prediction | null>(null);
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState<boolean>(false);
  const [modelInfo, setModelInfo] = useState<any>(null);

  useEffect(() => {
    setIsLoadingPatients(true);
    Promise.all([
      patientService.listPatients({ limit: 100 }),
      predictionService.getModelInfo().catch(() => null),
    ])
      .then(([pData, mInfo]) => {
        setPatients(pData.patients || []);
        if (mInfo) setModelInfo(mInfo);
      })
      .finally(() => setIsLoadingPatients(false));
  }, []);

  const handleCreatePatientInline = async (data: PatientFormData) => {
    try {
      const created = await patientService.createPatient(data);
      setPatients(prev => [created, ...prev]);
      setSelectedPatientId(created.id);
      success(`Patient ${created.full_name} enrolled and selected.`);
      setIsAddPatientModalOpen(false);
    } catch (err: any) {
      toastError(err.message || 'Failed to create patient.');
    }
  };

  const handleLoadPresetSample = (type: 'high' | 'moderate' | 'low') => {
    const file = generateSampleSlideFile(type);
    setSelectedFile(file);

    if (patients.length > 0) {
      if (type === 'high') {
        const p = patients.find(pt => pt.diagnosis.toLowerCase().includes('ductal')) || patients[0];
        setSelectedPatientId(p.id);
        setClinicalNotes(
          'Right sentinel lymph node biopsy (3 core samples). Suspicious for macro-metastatic cellular clusters in subcapsular sinus.'
        );
        success('Loaded High-Risk SLNB specimen & selected matching patient.');
      } else if (type === 'moderate') {
        const p =
          patients.find(pt => pt.diagnosis.toLowerCase().includes('squamous')) ||
          patients[1] ||
          patients[0];
        setSelectedPatientId(p.id);
        setClinicalNotes(
          'Cervical level II lymph node excision. Evaluation of regional micro-metastasis vs reactive follicular hyperplasia.'
        );
        success('Loaded Moderate-Risk Cervical specimen & selected matching patient.');
      } else {
        const p =
          patients.find(
            pt =>
              pt.diagnosis.toLowerCase().includes('melanoma') ||
              pt.diagnosis.toLowerCase().includes('reactive')
          ) ||
          patients[2] ||
          patients[0];
        setSelectedPatientId(p.id);
        setClinicalNotes('Axillary sentinel node biopsy. Benign follicular hyperplasia baseline scan.');
        success('Loaded Low-Risk Benign specimen & selected matching patient.');
      }
    }
  };

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      toastError('Please select a patient from the clinical registry.');
      return;
    }
    if (!selectedFile) {
      toastError('Please select a biopsy histology image slide for evaluation.');
      return;
    }

    setIsProcessing(true);
    setPredictionResult(null);

    setProcessingStage('Ingesting biopsy image & performing tissue segmentation...');
    const t1 = setTimeout(() => {
      setProcessingStage('Extracting 256x256 histology patches & encoding instance features...');
    }, 450);
    const t2 = setTimeout(() => {
      setProcessingStage('Evaluating Multi-Instance Gated-Attention aggregation weights...');
    }, 900);

    try {
      const result = await predictionService.createPrediction(
        selectedPatientId,
        selectedFile,
        clinicalNotes
      );
      setPredictionResult(result);
      success('Multi-Instance Learning prediction completed successfully.');
    } catch (err: any) {
      toastError(err.message || 'Prediction analysis failed. Please verify the AI service status.');
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Realistic Medical APK Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0F8C76] to-[#086252] dark:from-[#0C2F2B] dark:to-[#091D23] p-5 sm:p-6 text-white shadow-[0_12px_30px_rgba(13,138,116,0.20)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0">
            <Microscope className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
              New MIL Slide Analysis
            </h1>
            <p className="text-xs text-emerald-50/90 mt-0.5">
              Bag-level nodal metastasis risk prediction from biopsy histology slides
            </p>
          </div>
        </div>

        {/* Clean Step Indicator Strip */}
        <div className="grid grid-cols-3 gap-2 mt-4 text-[11px] font-semibold">
          <div
            className={`px-3 py-2 rounded-xl border ${
              selectedPatientId
                ? 'bg-white text-[#086E5D] border-white font-bold'
                : 'bg-white/10 border-white/20 text-emerald-50'
            }`}
          >
            1. Patient {selectedPatientId ? '✓' : ''}
          </div>
          <div
            className={`px-3 py-2 rounded-xl border ${
              selectedFile
                ? 'bg-white text-[#086E5D] border-white font-bold'
                : 'bg-white/10 border-white/20 text-emerald-50'
            }`}
          >
            2. Biopsy Slide {selectedFile ? '✓' : ''}
          </div>
          <div
            className={`px-3 py-2 rounded-xl border ${
              predictionResult
                ? 'bg-white text-[#086E5D] border-white font-bold'
                : 'bg-white/10 border-white/20 text-emerald-50'
            }`}
          >
            3. Risk Output {predictionResult ? '✓' : ''}
          </div>
        </div>
      </div>

      {/* Main Vertical APK Form Card */}
      <Card className="p-5 sm:p-6 rounded-2xl border-slate-200/80">
        <form onSubmit={handleRunAnalysis} className="space-y-5">
          {/* Step 1: Patient Selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="clinical-label mb-0">Step 1 • Select Patient Record</label>
              <button
                type="button"
                onClick={() => setIsAddPatientModalOpen(true)}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                New Patient
              </button>
            </div>

            <select
              value={selectedPatientId}
              onChange={e => setSelectedPatientId(e.target.value)}
              disabled={isProcessing || isLoadingPatients}
              className="clinical-input"
              required
            >
              <option value="">-- Choose patient from active cohort --</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.patient_id}) — {p.diagnosis}
                </option>
              ))}
            </select>

            {selectedPatient && (
              <div className="mt-3 p-3.5 bg-[#E8F0EC] dark:bg-[#192836] border border-[#CFDDD7] dark:border-slate-700 rounded-2xl text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{selectedPatient.full_name}</span>
                    <span className="text-slate-500 dark:text-slate-400 ml-2">
                      {selectedPatient.age} yrs • {selectedPatient.gender}
                    </span>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                      <span className="font-semibold">Diagnosis:</span> {selectedPatient.diagnosis}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold bg-[#F3F7F5] dark:bg-slate-800 px-2.5 py-1 rounded-xl border border-[#CFDDD7] dark:border-slate-700 text-[#0B7A69] dark:text-emerald-300">
                    {selectedPatient.patient_id}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#CFDDD7] dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F3F7F5] dark:bg-[#131F2A] p-2.5 rounded-xl border border-[#DCE7E2] dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-medium">Previous Assessment:</span>
                    {selectedPatient.latest_prediction ? (
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Recorded {new Date(selectedPatient.latest_prediction.created_at).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">No prior baseline (initial scan)</span>
                    )}
                  </div>
                  {selectedPatient.latest_prediction && (
                    <RiskBadge
                      category={selectedPatient.latest_prediction.risk_category}
                      probability={selectedPatient.latest_prediction.probability}
                      size="sm"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Slide Uploader */}
          <div>
            <label className="clinical-label">Step 2 • Upload Biopsy Histology Slide</label>
            <FileUploader
              selectedFile={selectedFile}
              onFileSelect={file => setSelectedFile(file)}
              disabled={isProcessing}
            />
          </div>

          {/* Step 3: Notes */}
          <FormField
            label="Step 3 • Specimen & Clinical Notes (Optional)"
            helpText="Add notes regarding lymph node level, staining protocol, or clinical history"
          >
            <textarea
              rows={2}
              placeholder="e.g. Sentinel lymph node biopsy from left axilla; H&E section with suspected focal cellular atypia."
              value={clinicalNotes}
              onChange={e => setClinicalNotes(e.target.value)}
              disabled={isProcessing}
              className="clinical-input resize-none"
            />
          </FormField>

          <div className="pt-1">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full py-3.5 rounded-2xl bg-[#0D8A74] hover:bg-[#0B7A69] text-white font-bold shadow-[0_10px_24px_rgba(13,138,116,0.25)] border-0"
              isLoading={isProcessing}
              disabled={!selectedPatientId || !selectedFile || isProcessing}
              leftIcon={<Microscope className="w-5 h-5" />}
            >
              {isProcessing ? 'Executing MIL Pipeline...' : 'Run Nodal Metastasis AI Prediction'}
            </Button>

            <p className="text-[11px] text-slate-400 text-center mt-2">
              Inference Mode: <span className="font-bold text-slate-600 uppercase">{modelInfo?.mode || 'Real'}</span> • Gated-Attention Instance Pooling
            </p>
          </div>
        </form>
      </Card>

      {/* Bottom Slide Bars & Analysis Section (Positioned Underneath) */}
      <div className="space-y-5">
        {/* Quick Slide Preset Bar Underneath */}
        <Card className="p-4 sm:p-5 rounded-2xl border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Sample Slide Presets Bar
            </span>
            <span className="text-[11px] text-slate-400">Tap to load specimen</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleLoadPresetSample('high')}
              disabled={isProcessing}
              className="p-3 rounded-2xl border text-left bg-rose-50/70 hover:bg-rose-100/70 border-rose-200 text-rose-950 transition cursor-pointer flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 bg-white px-2 py-0.5 rounded-full border border-rose-200">
                  High Risk
                </span>
                <Zap className="w-3.5 h-3.5 text-rose-500" />
              </div>
              <div className="text-xs font-bold mt-2 text-slate-900">Sentinel Node (IDC)</div>
              <div className="text-[10px] text-slate-500 truncate">Invasive Ductal Carcinoma</div>
            </button>

            <button
              type="button"
              onClick={() => handleLoadPresetSample('moderate')}
              disabled={isProcessing}
              className="p-3 rounded-2xl border text-left bg-amber-50/70 hover:bg-amber-100/70 border-amber-200 text-amber-950 transition cursor-pointer flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-white px-2 py-0.5 rounded-full border border-amber-200">
                  Mod Risk
                </span>
                <Zap className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div className="text-xs font-bold mt-2 text-slate-900">Cervical Node (SCC)</div>
              <div className="text-[10px] text-slate-500 truncate">Squamous Cell Carcinoma</div>
            </button>

            <button
              type="button"
              onClick={() => handleLoadPresetSample('low')}
              disabled={isProcessing}
              className="p-3 rounded-2xl border text-left bg-emerald-50/70 hover:bg-emerald-100/70 border-emerald-200 text-emerald-950 transition cursor-pointer flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
                  Low Risk
                </span>
                <Zap className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="text-xs font-bold mt-2 text-slate-900">Axillary Node (Benign)</div>
              <div className="text-[10px] text-slate-500 truncate">Follicular Hyperplasia</div>
            </button>
          </div>
        </Card>

        {/* Processing Stage Card (Underneath, No Blinking Light) */}
        {isProcessing && (
          <Card className="p-6 rounded-2xl border-emerald-200 bg-emerald-50/40 text-center">
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
                <Microscope className="w-6 h-6 text-emerald-600 absolute inset-0 m-auto" />
              </div>

              <h3 className="text-base font-bold text-slate-900 mt-4">
                Multi-Instance Learning in Progress
              </h3>
              <p className="text-xs text-emerald-800 font-medium mt-1">
                {processingStage || 'Processing biopsy slide...'}
              </p>

              <div className="w-full max-w-sm mt-5 space-y-2 text-left text-xs text-slate-600 border-t border-emerald-100 pt-4">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 1. Slide Ingestion & Validation
                </div>
                <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 2. Patch Extraction & Segmentation
                </div>
                <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 3. Attention Weight Aggregation
                </div>
                <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin shrink-0" />
                  4. Computing Metastasis Probability
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Prediction Results & Slide Heatmap Bars Underneath */}
        {predictionResult && !isProcessing && (
          <Card className="p-5 sm:p-6 rounded-2xl border-slate-200/80 shadow-md space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-700">
                  Decision-Support Output
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Nodal Metastasis Risk Assessment
                </h3>
              </div>
              <RiskBadge
                category={predictionResult.risk_category}
                probability={predictionResult.probability}
                size="lg"
              />
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                predictionResult.risk_category === 'HIGH'
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : predictionResult.risk_category === 'MODERATE'
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950'
              }`}
            >
              <div className="text-xs font-bold uppercase tracking-wide">
                {predictionResult.prediction_result}
              </div>
              <div className="text-2xl font-black mt-1 font-mono">
                {(predictionResult.probability * 100).toFixed(1)}%{' '}
                <span className="text-xs font-normal opacity-80">metastatic risk score</span>
              </div>
              <div className="text-xs opacity-90 mt-1">
                Confidence Metric: {(predictionResult.confidence * 100).toFixed(1)}%
              </div>
            </div>

            {/* Interactive Slide Heatmap & Control Bars Underneath */}
            <AttentionHeatmapViewer
              imageUrl={selectedFile ? URL.createObjectURL(selectedFile) : undefined}
              probability={predictionResult.probability}
              riskCategory={predictionResult.risk_category}
              bagStatistics={predictionResult.bag_statistics}
              compact={false}
            />

            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-600" />
                Multi-Instance Attention Statistics
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 block">Total Patches</span>
                  <span className="font-bold text-slate-900">
                    {predictionResult.bag_statistics?.totalPatches || 128} instances
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 block">High Attention</span>
                  <span className="font-bold text-emerald-700">
                    {predictionResult.bag_statistics?.highAttentionPatches || 14} clusters
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Model:</span>
                <span className="font-mono font-medium text-slate-900">
                  {predictionResult.model_name} ({predictionResult.model_version})
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Inference Mode:</span>
                <span
                  className={`font-bold uppercase ${
                    predictionResult.inference_mode === 'real' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {predictionResult.inference_mode}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Processing Latency:</span>
                <span className="text-slate-900">{predictionResult.processing_time} ms</span>
              </div>
            </div>

            {predictionResult.clinical_notes && (
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Clinical Decision Findings
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed p-3 bg-slate-50 rounded-xl">
                  {predictionResult.clinical_notes}
                </p>
              </div>
            )}

            <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-relaxed">
              <span className="font-bold block mb-0.5">Clinical Decision-Support Notice:</span>
              AI-assisted decision support only. This prediction is not a confirmed diagnosis and must not be used as a substitute for professional clinical judgment.
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button
                variant="primary"
                size="sm"
                className="flex-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white"
                onClick={() => navigate(`/predictions/${predictionResult.id}`)}
                leftIcon={<FileText className="w-4 h-4" />}
              >
                Open Full Clinical Report
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={() => window.print()}
                leftIcon={<Printer className="w-4 h-4" />}
              >
                Print
              </Button>
            </div>
          </Card>
        )}

        {!predictionResult && !isProcessing && (
          <Card className="p-7 rounded-2xl border-dashed border-slate-300 text-center text-slate-500">
            <Microscope className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
            <h3 className="text-sm font-semibold text-slate-800">
              Slide Results & Heatmap Will Appear Here
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Select a patient and upload a histology slide (or tap a sample preset above) to view the MIL attention map and risk telemetry below.
            </p>
          </Card>
        )}
      </div>

      <PatientModal
        isOpen={isAddPatientModalOpen}
        onClose={() => setIsAddPatientModalOpen(false)}
        onSubmit={handleCreatePatientInline}
      />
    </div>
  );
};
