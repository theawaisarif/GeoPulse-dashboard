import { useState } from "react";
import { Activity, LayoutDashboard, BarChart3, FileText, Satellite, Layers, Cpu } from "lucide-react";
import MapView from "./components/MapView";
import Legend from "./components/Legend";
import ModelPanel from "./components/ModelPanel";
import AnalyticsView from "./components/AnalyticsView";
import ReportModal from "./components/ReportModal";
import LiveClassifier from "./components/LiveClassifier";
import { ROI_ZONES } from "./data/mockData";

export default function App() {
  const [tab, setTab] = useState("command");
  const [selectedZone, setSelectedZone] = useState(ROI_ZONES[0]);
  const [modelId, setModelId] = useState("hybridQuantized");
  const [isScanning, setIsScanning] = useState(false);
  const [showSegmentation, setShowSegmentation] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  function runDetection() {
    if (!selectedZone) return;
    setIsScanning(true);
    setShowSegmentation(false);
    setTimeout(() => {
      setShowSegmentation(true);
      setIsScanning(false);
    }, 1400);
  }

  return (
    <div className="flex h-screen flex-col bg-base text-gray-100">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border bg-surface/80 px-5 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan/15 text-cyan shadow-glow">
            <Activity size={17} />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-gray-50">GeoPulse</div>
            <div className="text-[10px] uppercase tracking-wider text-gray-500">
              Emergency Response &amp; Disaster Analytics
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-lg border border-border bg-surface2 p-1">
          <button
            onClick={() => setTab("command")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === "command" ? "bg-cyan/15 text-cyan" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <LayoutDashboard size={13} />
            Command View
          </button>
          <button
            onClick={() => setTab("analytics")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === "analytics" ? "bg-cyan/15 text-cyan" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <BarChart3 size={13} />
            Rapid Assessment
          </button>
          <button
            onClick={() => setTab("live")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === "live" ? "bg-cyan/15 text-cyan" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <Cpu size={13} />
            Live Classifier
          </button>
        </nav>

        <button
          onClick={() => setReportOpen(true)}
          disabled={!selectedZone}
          className="flex items-center gap-1.5 rounded-lg border border-amber/50 bg-amber/10 px-3 py-1.5 text-xs font-semibold text-amber transition hover:bg-amber/20 disabled:opacity-40"
        >
          <FileText size={13} />
          Generate Report
        </button>
      </header>

      {/* Body */}
      <main className="flex-1 overflow-hidden p-4">
        {tab === "command" ? (
          <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
            <div className="flex flex-col gap-3 overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Satellite size={14} className="text-cyan" />
                  Tactical Command View — Satellite Viewport
                </div>
                <button
                  onClick={() => setShowSegmentation((s) => !s)}
                  className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] transition ${
                    showSegmentation
                      ? "border-cyan/50 bg-cyan/10 text-cyan"
                      : "border-border text-gray-400 hover:text-gray-200"
                  }`}
                >
                  <Layers size={12} />
                  Segmentation Overlay
                </button>
              </div>
              <div className="min-h-0 flex-1">
                <MapView
                  selectedZone={selectedZone}
                  onSelectZone={setSelectedZone}
                  isScanning={isScanning}
                  showSegmentation={showSegmentation}
                />
              </div>
              <Legend />
            </div>
            <div className="min-h-0">
              <ModelPanel
                modelId={modelId}
                onChangeModel={setModelId}
                onRunDetection={runDetection}
                isScanning={isScanning}
                selectedZone={selectedZone}
              />
            </div>
          </div>
        ) : tab === "analytics" ? (
          <AnalyticsView zone={selectedZone} />
        ) : (
          <LiveClassifier />
        )}
      </main>

      {reportOpen && (
        <ReportModal zone={selectedZone} modelId={modelId} onClose={() => setReportOpen(false)} />
      )}
    </div>
  );
}
