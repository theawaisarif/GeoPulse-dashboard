// GeoPulse mock data layer.
// Swap these for real API calls to your trained model's inference endpoint —
// see README "Wiring up your real model" for the contract each function should honor.

export const CLASS_LEGEND = [
  {
    key: "residential",
    label: "Residential / Built-up",
    context: "High Human Risk Zone",
    color: "#EF4444",
    tint: "rgba(239,68,68,0.28)",
  },
  {
    key: "transport",
    label: "Highways & Bridges",
    context: "Critical Transport Route",
    color: "#F59E0B",
    tint: "rgba(245,158,11,0.28)",
  },
  {
    key: "water",
    label: "Rivers & Water Bodies",
    context: "Flood Inundation Warning",
    color: "#06B6D4",
    tint: "rgba(6,182,212,0.28)",
  },
  {
    key: "vegetation",
    label: "Forest & Open Fields",
    context: "Evacuation / Staging Ground",
    color: "#10B981",
    tint: "rgba(16,185,129,0.28)",
  },
];

// Model profiles — real benchmark results from training/evaluation on EuroSAT.
// Latency and memory footprint were not measured in this benchmark round (see
// README) so they're intentionally left out rather than estimated.
export const MODEL_PROFILES = {
  cnn: {
    id: "cnn",
    name: "CNN (Baseline)",
    mode: "Baseline Reference",
    location: "Cloud / CPU",
    accuracy: 93.41,
    errorRate: 6.59,
    precision: 93.18,
    recall: 93.19,
    f1: 93.14,
    notes: "Standard convolutional baseline — the reference point the other architectures are measured against.",
  },
  vit: {
    id: "vit",
    name: "ViT-B/16 (Baseline)",
    mode: "High-Precision Mode",
    location: "Cloud",
    accuracy: 97.89,
    errorRate: 2.11,
    precision: 97.83,
    recall: 97.90,
    f1: 97.84,
    notes: "Best overall accuracy of all variants tested. Transformer backbone, heavier compute profile.",
  },
  hybrid: {
    id: "hybrid",
    name: "Hybrid (Baseline)",
    mode: "Balanced Mode",
    location: "Cloud",
    accuracy: 97.72,
    errorRate: 2.28,
    precision: 97.62,
    recall: 97.70,
    f1: 97.65,
    notes: "CNN + Transformer hybrid architecture — within 0.17pp of ViT-B/16 accuracy before any compression.",
  },
  hybridPruned: {
    id: "hybridPruned",
    name: "Hybrid (Pruned 30%)",
    mode: "Compressed Mode",
    location: "Edge-candidate",
    accuracy: 97.56,
    errorRate: 2.44,
    precision: 97.51,
    recall: 97.49,
    f1: 97.49,
    notes: "30% structured pruning of the Hybrid baseline costs only 0.16pp accuracy — a strong compute/accuracy trade-off.",
  },
  hybridQuantized: {
    id: "hybridQuantized",
    name: "Hybrid (Quantized PTQ)",
    mode: "Field / Offline Edge Mode",
    location: "Low Power / CPU",
    accuracy: 97.72,
    errorRate: 2.28,
    precision: 97.62,
    recall: 97.70,
    f1: 97.65,
    notes: "Post-training INT8 quantization of the Hybrid baseline — matches full-precision accuracy exactly, making it the strongest edge-deployment candidate.",
  },
};

// EuroSAT's 10 native classes, mapped into the 4 disaster-context buckets
// used across the dashboard. Shown in the UI so the reframing is transparent
// rather than implied to be a native model output.
export const EUROSAT_CLASS_MAPPING = {
  residential: ["Residential", "Industrial"],
  transport: ["Highway"],
  water: ["River", "SeaLake"],
  vegetation: ["Forest", "HerbaceousVegetation", "Pasture", "PermanentCrop", "AnnualCrop"],
};

// Exact output order of the real ONNX model — alphabetical, matching the
// training pipeline's ImageFolder class indexing. Do not reorder.
export const EUROSAT_CLASSES = [
  "AnnualCrop",
  "Forest",
  "HerbaceousVegetation",
  "Highway",
  "Industrial",
  "Pasture",
  "PermanentCrop",
  "Residential",
  "River",
  "SeaLake",
];

// Maps a native EuroSAT class name to its disaster-context bucket key.
export function euroSatClassToBucket(className) {
  for (const [bucket, classes] of Object.entries(EUROSAT_CLASS_MAPPING)) {
    if (classes.includes(className)) return bucket;
  }
  return null;
}

// Real sample tiles bundled with the app (public/samples/*.jpg), used for the
// live in-browser classifier since the map view doesn't have real satellite
// imagery behind it. Filenames follow `<ClassName>_<id>.jpg`.
export const SAMPLE_TILES = [
  "AnnualCrop_102.jpg",
  "AnnualCrop_71.jpg",
  "Forest_1.jpg",
  "Forest_6.jpg",
  "HerbaceousVegetation_38.jpg",
  "HerbaceousVegetation_44.jpg",
  "Highway_35.jpg",
  "Highway_49.jpg",
  "Industrial_448.jpg",
  "Industrial_499.jpg",
  "Pasture_11.jpg",
  "Pasture_64.jpg",
  "PermanentCrop_1.jpg",
  "PermanentCrop_19.jpg",
  "Residential_31.jpg",
  "Residential_7.jpg",
  "River_28.jpg",
  "River_54.jpg",
  "SeaLake_1521.jpg",
  "SeaLake_95.jpg",
].map((filename) => ({
  filename,
  trueLabel: filename.split("_")[0],
  url: `/samples/${filename}`,
}));

// Regions of interest a user can select on the tactical map.
// bounds: [[southWestLat, southWestLng], [northEastLat, northEastLng]]
export const ROI_ZONES = [
  {
    id: "zone-a",
    name: "Zone A — River Delta District",
    center: [23.8103, 90.4125],
    bounds: [
      [23.795, 90.39],
      [23.825, 90.435],
    ],
    classDistribution: { water: 42, residential: 28, transport: 12, vegetation: 18 },
    acresMonitored: 3400,
    roadPassablePct: 78,
    severity: "critical",
  },
  {
    id: "zone-b",
    name: "Zone B — North Ridge Suburb",
    center: [23.83, 90.365],
    bounds: [
      [23.815, 90.345],
      [23.845, 90.385],
    ],
    classDistribution: { water: 9, residential: 51, transport: 21, vegetation: 19 },
    acresMonitored: 2150,
    roadPassablePct: 91,
    severity: "moderate",
  },
  {
    id: "zone-c",
    name: "Zone C — Agricultural Belt",
    center: [23.78, 90.44],
    bounds: [
      [23.765, 90.415],
      [23.795, 90.465],
    ],
    classDistribution: { water: 22, residential: 8, transport: 6, vegetation: 64 },
    acresMonitored: 5100,
    roadPassablePct: 96,
    severity: "safe",
  },
];

export const SEVERITY_META = {
  critical: { label: "Critical", color: "#EF4444" },
  moderate: { label: "Elevated", color: "#F59E0B" },
  safe: { label: "Nominal", color: "#10B981" },
};

export function buildDonutData(distribution) {
  return CLASS_LEGEND.map((c) => ({
    name: c.label,
    key: c.key,
    value: distribution[c.key] ?? 0,
    color: c.color,
  }));
}
