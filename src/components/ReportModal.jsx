import { X, FileDown, MapPin, ShieldAlert } from "lucide-react";
import { buildDonutData, SEVERITY_META, MODEL_PROFILES } from "../data/mockData";

export default function ReportModal({ zone, modelId, onClose }) {
  if (!zone) return null;
  const meta = SEVERITY_META[zone.severity];
  const donutData = buildDonutData(zone.classDistribution);
  const profile = MODEL_PROFILES[modelId];
  const stagingArea = [...donutData].sort((a, b) => (a.key === "vegetation" ? -1 : 0))[0];

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-amber" />
            <h2 className="text-sm font-semibold text-gray-100">Disaster Incident Briefing — Export Preview</h2>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-gray-400 hover:bg-surface2 hover:text-gray-200">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {/* Faux map snapshot */}
          <div
            className="relative h-36 w-full overflow-hidden rounded-lg border border-border"
            style={{
              backgroundImage:
                "linear-gradient(rgba(6,182,212,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.08) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
              backgroundColor: "#0B0F19",
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center gap-2 text-gray-500">
              <MapPin size={16} />
              <span className="text-xs">Map snapshot — {zone.name}</span>
            </div>
            <span
              className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{ color: meta.color, backgroundColor: `${meta.color}22`, border: `1px solid ${meta.color}55` }}
            >
              {meta.label}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-border bg-surface2 p-3">
              <div className="text-gray-500">Zone</div>
              <div className="mt-0.5 font-medium text-gray-100">{zone.name}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface2 p-3">
              <div className="text-gray-500">Area Monitored</div>
              <div className="mt-0.5 font-medium text-gray-100">{zone.acresMonitored.toLocaleString()} acres</div>
            </div>
            <div className="rounded-lg border border-border bg-surface2 p-3">
              <div className="text-gray-500">Road Accessibility</div>
              <div className="mt-0.5 font-medium text-gray-100">{zone.roadPassablePct}% passable</div>
            </div>
            <div className="rounded-lg border border-border bg-surface2 p-3">
              <div className="text-gray-500">Model Used</div>
              <div className="mt-0.5 font-medium text-gray-100">{profile.name}</div>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 text-[11px] uppercase tracking-wider text-gray-500">Land Coverage Table</div>
            <table className="w-full overflow-hidden rounded-lg text-left text-xs">
              <thead className="bg-surface2 text-gray-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Class</th>
                  <th className="px-3 py-2 font-medium">Coverage</th>
                  <th className="px-3 py-2 font-medium">Context</th>
                </tr>
              </thead>
              <tbody>
                {donutData.map((d) => (
                  <tr key={d.key} className="border-t border-border">
                    <td className="px-3 py-2">
                      <span className="mr-2 inline-block h-2 w-2 rounded-sm align-middle" style={{ backgroundColor: d.color }} />
                      {d.name}
                    </td>
                    <td className="mono px-3 py-2 text-gray-300">{d.value}%</td>
                    <td className="px-3 py-2 text-gray-500">
                      {d.key === "water" && "Flood inundation warning"}
                      {d.key === "residential" && "High human risk zone"}
                      {d.key === "transport" && "Critical transport route"}
                      {d.key === "vegetation" && "Evacuation / staging ground"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 rounded-lg border border-safe/40 bg-safe/10 p-3">
            <div className="text-[11px] uppercase tracking-wider text-safe">Recommended Evacuation Staging</div>
            <p className="mt-1 text-xs text-gray-300">
              {stagingArea?.value ?? 0}% of the zone is classified as forest / open field and is recommended as the
              primary staging ground for evacuation and relief logistics, prioritized for accessibility away from
              flagged flood and blocked-transport areas.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-border px-3 py-1.5 text-xs text-gray-300 hover:bg-surface2"
          >
            Close
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg border border-cyan/50 bg-cyan/10 px-3 py-1.5 text-xs font-semibold text-cyan hover:bg-cyan/20"
          >
            <FileDown size={13} />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
