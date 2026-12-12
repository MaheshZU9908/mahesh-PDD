import React, { useState, useMemo } from 'react';
import { Layers, Eye, Grid, ZoomIn, ZoomOut, Info } from 'lucide-react';

interface AttentionHeatmapViewerProps {
  imageUrl?: string;
  probability: number;
  riskCategory: 'LOW' | 'MODERATE' | 'HIGH';
  bagStatistics?: {
    totalPatches?: number;
    highAttentionPatches?: number;
    topFeatureScore?: number;
    aggregationType?: string;
  };
  title?: string;
  compact?: boolean;
}

export const AttentionHeatmapViewer: React.FC<AttentionHeatmapViewerProps> = ({
  imageUrl,
  probability,
  riskCategory,
  bagStatistics,
  title = 'Multi-Instance Learning (MIL) Attention Map & Patch Telemetry',
  compact = false,
}) => {
  const [viewMode, setViewMode] = useState<'heatmap' | 'original' | 'grid'>('heatmap');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedPatch, setSelectedPatch] = useState<{ x: number; y: number; weight: number; status: string } | null>(null);

  const gridSize = 10; // 10x10 patch matrix = 100 patches

  // Deterministic attention grid generated based on risk and probability
  const patches = useMemo(() => {
    const list = [];
    // Primary hotspot coordinates depending on risk
    const hotspotX = riskCategory === 'HIGH' ? 4 : riskCategory === 'MODERATE' ? 6 : 8;
    const hotspotY = riskCategory === 'HIGH' ? 5 : riskCategory === 'MODERATE' ? 3 : 2;

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        // Distance to focal cluster
        const dist = Math.sqrt((x - hotspotX) ** 2 + (y - hotspotY) ** 2);
        let baseWeight = Math.exp(-dist / 2.2);

        // Adjust based on probability
        baseWeight = baseWeight * probability * 1.1;
        baseWeight = Math.min(0.98, Math.max(0.04, baseWeight + ((x * y) % 7) * 0.02));

        const isHigh = baseWeight >= 0.65;
        const isMod = baseWeight >= 0.35 && baseWeight < 0.65;
        const status = isHigh
          ? 'Metastatic Tumor Focus'
          : isMod
          ? 'Indeterminate Cellular Atypia'
          : 'Benign Lymphoid Stroma';

        list.push({ x, y, weight: Number(baseWeight.toFixed(3)), status });
      }
    }
    return list;
  }, [probability, riskCategory]);

  const getColorForWeight = (w: number) => {
    if (w >= 0.75) return 'rgba(239, 68, 68, 0.75)'; // High: Red
    if (w >= 0.55) return 'rgba(249, 115, 22, 0.70)'; // Orange
    if (w >= 0.35) return 'rgba(234, 179, 8, 0.60)'; // Yellow
    if (w >= 0.20) return 'rgba(34, 197, 94, 0.45)'; // Green
    return 'rgba(59, 130, 246, 0.25)'; // Cool Blue
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 text-white overflow-hidden shadow-lg">
      {/* Header & Controls Bar */}
      <div className="p-3.5 sm:p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/70">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-teal-400" />
          <span className="text-xs font-bold text-slate-200 tracking-wide uppercase">{title}</span>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-lg text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('heatmap')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1.5 transition ${
              viewMode === 'heatmap' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Heatmap
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1.5 transition ${
              viewMode === 'grid' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            Patch Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode('original')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1.5 transition ${
              viewMode === 'original' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Original H&E
          </button>
        </div>
      </div>

      {/* Main Slide Heatmap Canvas Stage */}
      <div className="relative overflow-hidden bg-slate-950 flex items-center justify-center p-3 sm:p-6 min-h-[300px]">
        <div
          className="relative rounded-lg overflow-hidden border border-slate-700 shadow-2xl transition-transform duration-200"
          style={{
            width: compact ? '280px' : '380px',
            height: compact ? '280px' : '380px',
            transform: `scale(${zoomLevel})`,
          }}
        >
          {/* Base H&E Histology Slide Graphic / Image */}
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Biopsy Specimen"
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          ) : (
            /* Synthetic High-Resolution H&E Histopathology Tissue Texture */
            <div className="w-full h-full relative bg-gradient-to-br from-[#c46896] via-[#a84d80] to-[#732959] overflow-hidden select-none">
              {/* Cellular matrix texture simulation */}
              <div
                className="absolute inset-0 opacity-40 mix-blend-overlay"
                style={{
                  backgroundImage:
                    'radial-gradient(#4a154b 15%, transparent 16%), radial-gradient(#2b0a33 15%, transparent 16%)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 8px 8px',
                }}
              />
              {/* Simulated tissue clusters */}
              <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-[#591a4c] opacity-60 blur-md" />
              <div className="absolute bottom-1/3 right-1/4 w-40 h-40 rounded-full bg-[#3d0d38] opacity-70 blur-lg" />
              <div className="absolute top-1/2 left-1/3 w-24 h-24 rounded-full bg-[#e88eb7] opacity-30 blur-sm" />
            </div>
          )}

          {/* Attention Heatmap & Grid Overlay */}
          {viewMode !== 'original' && (
            <div
              className="absolute inset-0 grid"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                gridTemplateRows: `repeat(${gridSize}, 1fr)`,
              }}
            >
              {patches.map((p, idx) => (
                <div
                  key={idx}
                  onMouseEnter={() => setSelectedPatch(p)}
                  onMouseLeave={() => setSelectedPatch(null)}
                  className={`relative cursor-crosshair transition-all duration-150 ${
                    viewMode === 'grid' ? 'border border-white/20 hover:border-white' : ''
                  }`}
                  style={{
                    backgroundColor: viewMode === 'heatmap' ? getColorForWeight(p.weight) : undefined,
                  }}
                >
                  {viewMode === 'grid' && p.weight >= 0.65 && (
                    <div className="absolute inset-0 bg-rose-500/40 border border-rose-400" />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Scale Watermark */}
          <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 pointer-events-none border border-slate-700">
            20x • 256×256 px/instance
          </div>
        </div>

        {/* Floating Zoom & Inspect Controls */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-slate-900/90 border border-slate-700 p-1 rounded-lg backdrop-blur-xs shadow-md">
          <button
            type="button"
            onClick={() => setZoomLevel(prev => Math.min(1.4, prev + 0.1))}
            className="p-1 hover:bg-slate-700 rounded text-slate-300 hover:text-white"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono px-1 text-slate-400">{Math.round(zoomLevel * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoomLevel(prev => Math.max(0.8, prev - 0.1))}
            className="p-1 hover:bg-slate-700 rounded text-slate-300 hover:text-white"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Telemetry & Colormap Legend Footer */}
      <div className="p-3.5 sm:p-4 border-t border-slate-800 bg-slate-950/90 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Active Hover Inspector */}
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-teal-400 shrink-0" />
            {selectedPatch ? (
              <div className="text-slate-300 text-[11px]">
                Patch <span className="font-mono text-teal-300 font-bold">({selectedPatch.x}, {selectedPatch.y})</span> • Attention Weight{' '}
                <span className="font-mono font-bold text-white bg-slate-800 px-1.5 py-0.5 rounded">
                  a_k = {selectedPatch.weight}
                </span>{' '}
                • <span className="font-semibold text-teal-200">{selectedPatch.status}</span>
              </div>
            ) : (
              <span className="text-slate-400 text-[11px]">
                Hover over slide patches to inspect attention weights <span className="font-mono">(a_k)</span> and feature aggregation.
              </span>
            )}
          </div>

          {/* Colormap Gradient Scale Bar */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Low Attention</span>
            <div
              className="h-2 w-28 rounded-full shadow-inner"
              style={{
                background: 'linear-gradient(to right, #3b82f6, #22c55e, #eab308, #f97316, #ef4444)',
              }}
            />
            <span className="text-[10px] text-rose-400 uppercase font-bold">Tumor Focus</span>
          </div>
        </div>

        {/* Model Bag Aggregation Telemetry Chips */}
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
          <span>
            Aggregated Patches: <strong className="text-slate-200">{bagStatistics?.totalPatches || 100}</strong>
          </span>
          <span>•</span>
          <span>
            High-Attention Hotspots: <strong className="text-teal-400">{bagStatistics?.highAttentionPatches || 14}</strong>
          </span>
          <span>•</span>
          <span>
            Pooling Algorithm: <strong className="text-slate-200">{bagStatistics?.aggregationType || 'Gated-Attention MIL (CLAM)'}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
