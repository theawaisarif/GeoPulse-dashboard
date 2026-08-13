import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RTooltip } from "recharts";
import { Route, Building2, Droplets, TreePine } from "lucide-react";
import { buildDonutData, SEVERITY_META } from "../data/mockData";

function StatCard({ icon: Icon, label, value, sub, accent = "text-gray-100" }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2 text-gray-500">
        <Icon size={15} />
        <span className="text-[11px] uppercase tracking-wider">{label}</span>
      </div>
      <div className={`mono mt-2 text-2xl font-bold ${accent}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-gray-500">{sub}</div>}
    </div>
  );
}

export default function AnalyticsView({ zone }) {
  if (!zone) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-sm text-gray-500">
        Select an ROI on the Tactical Command View to generate assessment analytics.
      </div>
    );
  }

  const donutData = buildDonutData(zone.classDistribution);
  const meta = SEVERITY_META[zone.severity];
  const blockedPct = 100 - zone.roadPassablePct;

  return (
    <div className="grid h-full grid-cols-1 gap-4 overflow-y-auto lg:grid-cols-3">
      <div className="lg:col-span-2 grid grid-cols-2 gap-4">
        <StatCard
          icon={Route}
          label="Road Network Accessibility"
          value={`${zone.roadPassablePct}% Passable`}
          sub={`${blockedPct}% flooded or blocked`}
          accent={blockedPct > 30 ? "text-crit" : blockedPct > 10 ? "text-amber" : "text-safe"}
        />
        <StatCard
          icon={Building2}
          label="Residential Exposure"
          value={`${zone.acresMonitored.toLocaleString()} ac`}
          sub="Total area monitored"
        />
        <StatCard
          icon={Droplets}
          label="Flood Inundation"
          value={`${zone.classDistribution.water}%`}
          sub="Share of zone classified as water"
          accent="text-cyan"
        />
        <StatCard
          icon={TreePine}
          label="Evacuation Staging Capacity"
          value={`${zone.classDistribution.vegetation}%`}
          sub="Open field / forest available for staging"
          accent="text-safe"
        />

        <div className="col-span-2 rounded-xl border border-border bg-surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-gray-500">Zone Risk Status</span>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{ color: meta.color, backgroundColor: `${meta.color}22`, border: `1px solid ${meta.color}55` }}
            >
              {meta.label}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface2">
            <div
              className="h-full rounded-full"
              style={{ width: `${zone.roadPassablePct}%`, backgroundColor: meta.color }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] mono text-gray-500">
            <span>0% passable</span>
            <span>100% passable</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-2 text-[11px] uppercase tracking-wider text-gray-500">Class Distribution — {zone.name}</div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                stroke="#1F2937"
              >
                {donutData.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} />
                ))}
              </Pie>
              <RTooltip
                contentStyle={{ background: "#1F2937", border: "1px solid #374151", borderRadius: 8, fontSize: 12 }}
                formatter={(value, name) => [`${value}%`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 space-y-1.5">
          {donutData.map((d) => (
            <div key={d.key} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-gray-300">
                <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: d.color }} />
                {d.name}
              </div>
              <span className="mono text-gray-400">{d.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
