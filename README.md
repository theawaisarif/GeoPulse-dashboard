# GeoPulse — Emergency Response & Disaster Analytics Dashboard

A tactical, dark-mode dashboard that reframes remote-sensing scene classification
(EuroSAT-style land classes: built-up, water, transport, vegetation) as a
disaster-response tool. Built with React + Vite + Tailwind + Leaflet + Recharts.

## What's in the box

- **Tactical Command View** — dark satellite basemap (CARTO Dark Matter tiles),
  clickable ROI zones, and a mock AI segmentation mosaic overlay in your four
  disaster-context classes.
- **Live Edge AI panel** — toggle between a "Vision Transformer (ViT)" cloud
  profile and a "Quantized INT8 Hybrid" edge profile, with latency / memory /
  confidence telemetry cards.
- **Rapid Assessment view** — donut chart of class distribution, road
  accessibility, residential exposure, and flood/staging stats per zone.
- **Emergency Report modal** — a "Disaster Incident Briefing" preview with a
  land coverage table and a recommended evacuation staging area, exportable via
  the browser's print-to-PDF.
- **Live Classifier (real model)** — a genuine, verified working model: your
  ResNet18 + Transformer hybrid, exported to ONNX and INT8-quantized, running
  entirely client-side in the browser via `onnxruntime-web`. Click any of the
  20 real EuroSAT test tiles bundled with the app (or upload your own image)
  and it runs an actual forward pass — no server, no simulation. Latency shown
  is measured live on the visitor's own device.

## Verifying the real model

Before wiring this in, the checkpoint was validated end-to-end in Python:
- Reconstructed the exact architecture (ResNet18 backbone → linear token
  projection → 4-layer Transformer encoder → LayerNorm + linear head) and
  loaded your `quantized_dynamic_linear.pth` state dict with **zero missing or
  unexpected keys**.
- Ran it on your 20 real EuroSAT test tiles: **19/20 correct**, consistent
  with your reported 97.72% benchmark.
- Exported to ONNX and confirmed **identical predictions and confidences** to
  the original PyTorch model.
- Applied ONNX dynamic INT8 quantization (76MB → 20MB) and re-verified: still
  19/20, same predictions.

The in-browser JS preprocessing (`src/utils/inference.js`) mirrors this exact
pipeline — 224×224 resize, ImageNet mean/std normalization, same class order —
but wasn't independently re-verified inside an actual browser from this
environment (no headless browser / no access to the CDN the WASM runtime
loads from, from where this was built). Run `npm run dev` and test the Live
Classifier tab yourself before relying on it in a demo.

Model benchmark numbers (accuracy, precision, recall, F1, error rate) in
`src/data/mockData.js` are **real results from evaluation on EuroSAT** — CNN
baseline, ViT-B/16, and a Hybrid architecture at baseline / 30%-pruned /
INT8-quantized. CPU latency and memory footprint were not benchmarked in that
round, so they're intentionally left out rather than estimated — add them to
`MODEL_PROFILES` once you've measured them. The ROI zones, class-distribution
percentages per zone, and road-accessibility figures are still placeholder
demo data — see "Wiring up your real model" below.

## Run it locally

```bash
npm install
npm run dev
```

Open the printed localhost URL. `npm run build` produces a static `dist/`
folder; `npm run preview` serves that build locally.

## Project structure

```
src/
  components/
    MapView.jsx        # Leaflet map, ROI rectangles, segmentation mosaic
    ModelPanel.jsx      # Model toggle + telemetry cards
    AnalyticsView.jsx   # Rapid assessment charts/stats
    ReportModal.jsx     # Incident briefing export preview
    Legend.jsx
  data/
    mockData.js         # Zones, class taxonomy, model profiles — EDIT HERE
  utils/
    segmentation.js      # Deterministic mock mosaic generator
  App.jsx
```

## Wiring up your real model

Everything the UI needs comes from `src/data/mockData.js` and the mosaic
generator. To go from demo to real:

1. **Model metrics** — replace the numbers in `MODEL_PROFILES` (latency,
   memory footprint, confidence, params) with your actual benchmarked figures
   for your full-precision vs. quantized/pruned models.
2. **Zones / ROIs** — replace `ROI_ZONES` with real lat/lng bounding boxes for
   the areas you want to demo, or generate them dynamically from a user-drawn
   bounding box (Leaflet's `leaflet-draw` plugin is a natural add-on for this).
3. **Predictions** — `buildMosaic()` in `src/utils/segmentation.js` currently
   fakes a segmentation grid from a class-percentage distribution. Swap this
   for a real fetch to your inference endpoint, e.g.:

   ```js
   async function runInference(zone, modelId) {
     const res = await fetch("/api/predict", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ bounds: zone.bounds, model: modelId }),
     });
     return res.json(); // { classDistribution, tiles: [...], confidence, latencyMs }
   }
   ```

   Call this from `App.jsx`'s `runDetection()` instead of the current
   `setTimeout`, and feed the response into `selectedZone` / a new `mosaic`
   state instead of the locally generated one.
4. **Report export** — the "Download PDF" button currently calls
   `window.print()` with the modal content, which is enough for a quick demo.
   For a polished exported PDF, consider generating it server-side (e.g. with
   a small serverless function using `pdf-lib` or `puppeteer`) and having the
   button download that file instead.

## Deployment (Vercel — recommended, free tier is fine)

1. Push this project to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "GeoPulse dashboard"
   git branch -M main
   git remote add origin https://github.com/<your-username>/geopulse.git
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, click
   **Add New → Project**, and import the `geopulse` repo.
3. Vercel auto-detects Vite. Leave the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Click **Deploy**. You'll get a live URL like `geopulse.vercel.app` in
   about a minute, plus a fresh preview URL on every future push.

### Alternative: Netlify

Same flow — import the repo at [netlify.com](https://netlify.com), set build
command `npm run build` and publish directory `dist`, deploy.

### Alternative: GitHub Pages

```bash
npm install -D gh-pages
```
Add to `package.json`:
```json
"homepage": "https://<your-username>.github.io/geopulse",
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}
```
Also set `base: "/geopulse/"` in `vite.config.js`, then run `npm run deploy`.

## Notes on the map tiles

The dark basemap uses CARTO's free "Dark Matter" tiles (no API key required,
attribution included per their terms). If you want true satellite imagery
instead of a dark vector basemap, swap the `TileLayer` `url` in `MapView.jsx`
for a provider like Mapbox Satellite or Esri World Imagery — both need a
free API key for production use.
