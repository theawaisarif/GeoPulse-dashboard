import { useMemo, useState } from "react";
import { MapContainer, TileLayer, Rectangle, Tooltip, useMap, ZoomControl } from "react-leaflet";
import { CLASS_LEGEND, ROI_ZONES, SEVERITY_META } from "../data/mockData";
import { buildMosaic } from "../utils/segmentation";
import { Crosshair, Radar } from "lucide-react";
import "leaflet/dist/leaflet.css";

const CLASS_BY_KEY = Object.fromEntries(CLASS_LEGEND.map((c) => [c.key, c]));

function FlyToZone({ zone }) {
  const map = useMap();
  useMemo(() => {
    if (zone) map.flyTo(zone.center, 14, { duration: 0.9 });
  }, [zone, map]);
  return null;
}

export default function MapView({ selectedZone, onSelectZone, isScanning, showSegmentation }) {
  const [hoveredZone, setHoveredZone] = useState(null);
  const mosaic = useMemo(() => {
    if (!selectedZone || !showSegmentation) return [];
    return buildMosaic(selectedZone.id, selectedZone.bounds, selectedZone.classDistribution);
  }, [selectedZone, showSegmentation]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-border">
      <MapContainer
        center={[23.805, 90.405]}
        zoom={12}
        scrollWheelZoom
        zoomControl={false}
        className="h-full w-full"
        style={{ background: "#0B0F19" }}
      >
        <ZoomControl position="bottomleft" />
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a> &copy; OpenStreetMap contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {ROI_ZONES.map((zone) => {
          const meta = SEVERITY_META[zone.severity];
          const isSelected = selectedZone?.id === zone.id;
          return (
            <Rectangle
              key={zone.id}
              bounds={zone.bounds}
              pathOptions={{
                color: meta.color,
                weight: isSelected ? 3 : 1.5,
                fillOpacity: isSelected ? 0.06 : 0.12,
                dashArray: isSelected ? undefined : "4 4",
              }}
              eventHandlers={{
                click: () => onSelectZone(zone),
                mouseover: () => setHoveredZone(zone.id),
                mouseout: () => setHoveredZone(null),
              }}
            >
              <Tooltip sticky direction="top" opacity={1} className="!bg-surface !text-gray-100 !border-border">
                <div className="mono text-xs">
                  <div className="font-semibold">{zone.name}</div>
                  <div style={{ color: meta.color }}>{meta.label} risk level</div>
                </div>
              </Tooltip>
            </Rectangle>
          );
        })}

        {mosaic.map((cell) => {
          const cls = CLASS_BY_KEY[cell.cls];
          return (
            <Rectangle
              key={cell.id}
              bounds={cell.bounds}
              pathOptions={{
                color: cls.color,
                weight: 0.5,
                fillColor: cls.color,
                fillOpacity: 0.38,
              }}
            />
          );
        })}

        <FlyToZone zone={selectedZone} />
      </MapContainer>

      {/* Scan line overlay while "running detection" */}
      {isScanning && (
        <div className="pointer-events-none absolute inset-0 z-[500] overflow-hidden rounded-xl">
          <div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-cyan/25 to-transparent scanline" />
        </div>
      )}

      {/* HUD corner readout */}
      <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded-lg border border-border bg-base/80 px-3 py-2 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-[11px] mono text-cyan">
          <Crosshair size={13} />
          <span>{hoveredZone ? "TARGETING" : "STANDBY"}</span>
        </div>
        <div className="mt-0.5 text-[11px] mono text-gray-400">
          {selectedZone ? selectedZone.name.toUpperCase() : "SELECT AN ROI"}
        </div>
      </div>

      {isScanning && (
        <div className="pointer-events-none absolute right-3 top-3 z-[500] flex items-center gap-1.5 rounded-lg border border-cyan/40 bg-base/80 px-3 py-2 mono text-[11px] text-cyan backdrop-blur-sm">
          <Radar size={13} className="animate-spin" style={{ animationDuration: "2s" }} />
          RUNNING INFERENCE…
        </div>
      )}
    </div>
  );
}
