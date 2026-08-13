import { useState } from "react";
import { Info } from "lucide-react";
import { CLASS_LEGEND, EUROSAT_CLASS_MAPPING } from "../data/mockData";

export default function Legend() {
  const [showMapping, setShowMapping] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-surface/60 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        {CLASS_LEGEND.map((c) => (
          <div key={c.key} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: c.color, boxShadow: `0 0 8px ${c.color}` }}
            />
            <div className="leading-tight">
              <div className="text-[11px] font-medium text-gray-200">{c.label}</div>
              <div className="text-[10px] text-gray-500">{c.context}</div>
            </div>
          </div>
        ))}
        <button
          onClick={() => setShowMapping((s) => !s)}
          className="ml-auto flex items-center gap-1 text-[10px] text-gray-500 hover:text-cyan"
        >
          <Info size={11} />
          EuroSAT class mapping
        </button>
      </div>
      {showMapping && (
        <div className="mt-2 grid grid-cols-1 gap-1 border-t border-border pt-2 text-[10px] text-gray-500 sm:grid-cols-2">
          {CLASS_LEGEND.map((c) => (
            <div key={c.key}>
              <span className="font-medium text-gray-400">{c.label}:</span>{" "}
              {EUROSAT_CLASS_MAPPING[c.key].join(", ")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
