import * as ort from "onnxruntime-web";
import { EUROSAT_CLASSES } from "../data/mockData";

// Serve the WASM runtime files from a CDN matching the installed onnxruntime-web
// version, so we don't have to hand-manage binary assets in the repo.
ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/";

const MODEL_URL = "/models/eurosat_hybrid_int8.onnx";
const INPUT_SIZE = 224;
const IMAGENET_MEAN = [0.485, 0.456, 0.406];
const IMAGENET_STD = [0.229, 0.224, 0.225];

let sessionPromise = null;

export function loadModel() {
  if (!sessionPromise) {
    sessionPromise = ort.InferenceSession.create(MODEL_URL, {
      executionProviders: ["wasm"],
    });
  }
  return sessionPromise;
}

// Draws an image element to an offscreen canvas, resizes to 224x224, and
// normalizes with ImageNet mean/std — the exact preprocessing verified
// against the original PyTorch checkpoint before export.
export function preprocessImage(imgEl) {
  const canvas = document.createElement("canvas");
  canvas.width = INPUT_SIZE;
  canvas.height = INPUT_SIZE;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(imgEl, 0, 0, INPUT_SIZE, INPUT_SIZE);
  const { data } = ctx.getImageData(0, 0, INPUT_SIZE, INPUT_SIZE);

  const chw = new Float32Array(3 * INPUT_SIZE * INPUT_SIZE);
  const plane = INPUT_SIZE * INPUT_SIZE;
  for (let i = 0; i < plane; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    chw[i] = (r - IMAGENET_MEAN[0]) / IMAGENET_STD[0];
    chw[plane + i] = (g - IMAGENET_MEAN[1]) / IMAGENET_STD[1];
    chw[2 * plane + i] = (b - IMAGENET_MEAN[2]) / IMAGENET_STD[2];
  }
  return new ort.Tensor("float32", chw, [1, 3, INPUT_SIZE, INPUT_SIZE]);
}

function softmax(arr) {
  const max = Math.max(...arr);
  const exps = arr.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}

// Runs a real forward pass through the quantized ONNX model in-browser and
// returns ranked predictions plus the actual measured latency on THIS device
// — never a hardcoded number.
export async function runInference(imgEl) {
  const session = await loadModel();
  const inputTensor = preprocessImage(imgEl);
  const t0 = performance.now();
  const results = await session.run({ input: inputTensor });
  const latencyMs = performance.now() - t0;

  const logits = Array.from(results.logits.data);
  const probs = softmax(logits);
  const ranked = EUROSAT_CLASSES.map((label, i) => ({ label, prob: probs[i] })).sort(
    (a, b) => b.prob - a.prob
  );

  return { ranked, latencyMs };
}
