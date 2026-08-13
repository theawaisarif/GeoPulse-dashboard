import { Target, Percent, Crosshair, Activity, Play, Info } from "lucide-react";
import { MODEL_PROFILES } from "../data/mockData";

function Metric({ icon: Icon, label, value, accent = "text-cyan" }) {
  return (
    <div className="rounded-lg border border-border bg-surface2 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-gray-500">
        <Icon size={12} />
        {label}
      </div>
      <div className={`mono mt-1 text-lg font-semibold ${accent}`}>{value}</div>
    </div>
  );
}

export default function ModelPanel({ modelId, onChangeModel, onRunDetection, isScanning, selectedZone }) {
  const profile = MODEL_PROFILES[modelId];

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-surface p-4">
      <div>
        <div className="text-[11px] uppercase tracking-wider text-gray-500">
          Model Benchmark — EuroSAT Test Set
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2">
          {Object.values(MODEL_PROFILES).map((m) => {
            const active = m.id === modelId;
            return (
              <button
                key={m.id}
                onClick={() => onChangeModel(m.id)}
                className={`rounded-lg border px-3 py-2.5 text-left transition ${
                  active
                    ? "border-cyan bg-cyan/10 shadow-glow"
                    : "border-border bg-surface2 hover:border-gray-500"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${active ? "text-cyan" : "text-gray-200"}`}>
                    {m.name}
                  </span>
                  <span className={`mono text-xs ${active ? "text-cyan" : "text-gray-500"}`}>
                    {m.accuracy.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-gray-500">
                  {m.mode} · {m.location}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-[11px] uppercase tracking-wider text-gray-500">Benchmark Metrics</div>
        <div className="grid grid-cols-2 gap-2">
          <Metric icon={Target} label="Accuracy" value={`${profile.accuracy.toFixed(2)}%`} accent="text-safe" />
          <Metric icon={Activity} label="Error Rate" value={`${profile.errorRate.toFixed(2)}%`} accent="text-amber" />
          <Metric icon={Crosshair} label="Precision (Macro)" value={`${profile.precision.toFixed(2)}%`} />
          <Metric icon={Percent} label="F1-Score (Macro)" value={`${profile.f1.toFixed(2)}%`} />
        </div>
        <p className="mt-2 text-[11px] leading-snug text-gray-500">{profile.notes}</p>
        <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-border bg-surface2/60 px-2.5 py-2 text-[10px] leading-snug text-gray-500">
          <Info size={12} className="mt-0.5 shrink-0" />
          CPU latency and memory footprint were not benchmarked in this evaluation round — shown metrics are limited
          to what was actually measured (accuracy, precision, recall, F1, error rate).
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <button
          onClick={onRunDetection}
          disabled={!selectedZone || isScanning}
          className="flex items-center justify-center gap-2 rounded-lg border border-cyan/50 bg-cyan/10 py-2.5 text-sm font-semibold text-cyan transition hover:bg-cyan/20 disabled:cursor-not-allowed disabled:border-border disabled:bg-transparent disabled:text-gray-600"
        >
          <Play size={14} />
          {isScanning ? "Running Inference…" : selectedZone ? "Run Hazard Detection" : "Select an ROI on the map"}
        </button>
        <p className="text-[10px] leading-snug text-gray-600">
          This map view is a concept simulation over placeholder imagery. For a real forward pass through the actual
          trained model, see the <span className="text-cyan">Live Classifier</span> tab.
        </p>
      </div>

      {selectedZone && (
        <div className="rounded-lg border border-border bg-surface2 px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-gray-500">
            <Target size={12} />
            Active ROI
          </div>
          <div className="mt-1 text-sm text-gray-200">{selectedZone.name}</div>
        </div>
      )}
    </div>
  );
}
