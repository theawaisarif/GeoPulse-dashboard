import { useRef, useState, useCallback } from "react";
import { Cpu, Upload, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { runInference } from "../utils/inference";
import { SAMPLE_TILES, CLASS_LEGEND, euroSatClassToBucket } from "../data/mockData";

const BUCKET_BY_KEY = Object.fromEntries(CLASS_LEGEND.map((c) => [c.key, c]));

export default function LiveClassifier() {
  const [selected, setSelected] = useState(null); // { url, trueLabel? }
  const [status, setStatus] = useState("idle"); // idle | loading-model | running | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

  const classify = useCallback(async (url, trueLabel) => {
    setSelected({ url, trueLabel });
    setResult(null);
    setError(null);
    setStatus("loading-model");
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      const loaded = new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      img.src = url;
      await loaded;
      imgRef.current = img;

      setStatus("running");
      const { ranked, latencyMs } = await runInference(img);
      setResult({ ranked, latencyMs });
      setStatus("done");
    } catch (e) {
      console.error(e);
      setError("Inference failed to run in this browser. Check the console for details.");
      setStatus("error");
    }
  }, []);

  function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    classify(url, null);
  }

  const top = result?.ranked?.[0];
  const topBucket = top ? BUCKET_BY_KEY[euroSatClassToBucket(top.label)] : null;

  return (
    <div className="grid h-full grid-cols-1 gap-4 overflow-y-auto lg:grid-cols-[1fr_360px]">
      {/* Sample gallery */}
      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-1 flex items-center gap-2 text-[11px] uppercase tracking-wider text-gray-500">
          <Cpu size={13} className="text-cyan" />
          Real Model Inference — runs entirely in your browser
        </div>
        <p className="mb-3 text-xs text-gray-500">
          These are real EuroSAT test tiles. Click one to run the actual quantized ONNX model — a genuine forward
          pass, not a simulation. No data leaves your device.
        </p>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {SAMPLE_TILES.map((tile) => {
            const active = selected?.url === tile.url;
            return (
              <button
                key={tile.filename}
                onClick={() => classify(tile.url, tile.trueLabel)}
                className={`group overflow-hidden rounded-lg border transition ${
                  active ? "border-cyan shadow-glow" : "border-border hover:border-gray-500"
                }`}
              >
                <img src={tile.url} alt={tile.trueLabel} className="aspect-square w-full object-cover" />
                <div className="truncate bg-surface2 px-1.5 py-1 text-center text-[9px] text-gray-400 group-hover:text-gray-200">
                  {tile.trueLabel}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-gray-300 hover:border-cyan/50 hover:text-cyan"
          >
            <Upload size={13} />
            Upload your own image
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          <span className="text-[10px] text-gray-600">
            Best results with satellite-style land tiles — the model was trained on EuroSAT, not general photos.
          </span>
        </div>
      </div>

      {/* Result panel */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
        <div className="text-[11px] uppercase tracking-wider text-gray-500">Inference Result</div>

        {selected && (
          <img
            src={selected.url}
            alt="selected"
            className="h-32 w-32 self-center rounded-lg border border-border object-cover"
          />
        )}

        {status === "idle" && (
          <div className="flex flex-1 items-center justify-center text-center text-xs text-gray-500">
            Select a tile to run real inference.
          </div>
        )}

        {(status === "loading-model" || status === "running") && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-cyan">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-xs mono">
              {status === "loading-model" ? "Loading model (first run only)…" : "Running forward pass…"}
            </span>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-crit">
            <AlertTriangle size={20} />
            <span className="text-xs">{error}</span>
          </div>
        )}

        {status === "done" && result && (
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-safe/40 bg-safe/10 px-3 py-2">
              <CheckCircle2 size={16} className="text-safe" />
              <div>
                <div className="text-sm font-semibold text-gray-100">{top.label}</div>
                <div className="text-[11px] text-gray-500">
                  {(top.prob * 100).toFixed(1)}% confidence
                  {selected.trueLabel && (
                    <span className={top.label === selected.trueLabel ? "text-safe" : "text-crit"}>
                      {" "}
                      · ground truth: {selected.trueLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {topBucket && (
              <div
                className="rounded-lg border px-3 py-2 text-xs"
                style={{ borderColor: `${topBucket.color}55`, backgroundColor: `${topBucket.color}15` }}
              >
                <span style={{ color: topBucket.color }} className="font-semibold">
                  {topBucket.label}
                </span>{" "}
                <span className="text-gray-400">— {topBucket.context}</span>
              </div>
            )}

            <div>
              <div className="mb-1.5 text-[10px] uppercase tracking-wider text-gray-500">Top predictions</div>
              <div className="space-y-1.5">
                {result.ranked.slice(0, 5).map((r) => (
                  <div key={r.label} className="flex items-center gap-2">
                    <span className="w-32 shrink-0 truncate text-[11px] text-gray-400">{r.label}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface2">
                      <div className="h-full rounded-full bg-cyan" style={{ width: `${r.prob * 100}%` }} />
                    </div>
                    <span className="w-10 shrink-0 text-right text-[11px] mono text-gray-500">
                      {(r.prob * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto rounded-lg border border-border bg-surface2 px-3 py-2 text-[11px] text-gray-500">
              Measured in-browser latency:{" "}
              <span className="mono text-cyan">{result.latencyMs.toFixed(1)} ms</span> on this device — actual, not
              a benchmark figure.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
