// Produces a deterministic pseudo-segmentation mosaic for a given zone,
// so the same zone always renders the same "AI prediction" pattern.
// Replace with real per-tile class predictions from your model's output.

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

// distribution: { water: 42, residential: 28, transport: 12, vegetation: 18 }
export function buildMosaic(zoneId, bounds, distribution, gridSize = 6) {
  const rand = mulberry32(hashString(zoneId));
  const [[swLat, swLng], [neLat, neLng]] = bounds;
  const latStep = (neLat - swLat) / gridSize;
  const lngStep = (neLng - swLng) / gridSize;

  // Build a weighted bag of classes from the distribution percentages.
  const bag = [];
  Object.entries(distribution).forEach(([key, pct]) => {
    const count = Math.max(1, Math.round((pct / 100) * gridSize * gridSize));
    for (let i = 0; i < count; i++) bag.push(key);
  });

  const cells = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const idx = Math.floor(rand() * bag.length);
      const cls = bag[idx] ?? bag[0];
      const cellSwLat = swLat + r * latStep;
      const cellSwLng = swLng + c * lngStep;
      cells.push({
        id: `${zoneId}-${r}-${c}`,
        cls,
        bounds: [
          [cellSwLat, cellSwLng],
          [cellSwLat + latStep, cellSwLng + lngStep],
        ],
      });
    }
  }
  return cells;
}
