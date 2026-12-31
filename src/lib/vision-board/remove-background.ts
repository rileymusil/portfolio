/* Background remover. Runs a small open model (U2-Net "u2netp", Apache 2.0)
   in the visitor's browser with ONNX Runtime Web, so photos never leave their
   device. The model (4.5 MB) and runtime (15 MB) download the first time
   someone taps Remove background, then the browser caches them. */
const MODEL_URL = "/vision-board/ml/u2netp.onnx";
const WASM_URL = "/vision-board/ml/ort-wasm-simd-threaded.wasm";
const SIZE = 320;
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

type Ort = typeof import("onnxruntime-web/wasm");
type Session = Awaited<ReturnType<Ort["InferenceSession"]["create"]>>;

let sessionPromise: Promise<{ ort: Ort; session: Session }> | null = null;

function loadSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.wasmPaths = { wasm: WASM_URL };
      /* GitHub Pages can't send the headers threads need. */
      ort.env.wasm.numThreads = 1;
      const session = await ort.InferenceSession.create(MODEL_URL, {
        executionProviders: ["wasm"],
      });
      return { ort, session };
    })();
    sessionPromise.catch(() => {
      sessionPromise = null;
    });
  }
  return sessionPromise;
}

/* Returns a grayscale mask canvas the size of the source: white keeps,
   black drops. */
export async function findSubject(
  source: CanvasImageSource,
  width: number,
  height: number,
): Promise<HTMLCanvasElement> {
  const { ort, session } = await loadSession();
  const small = document.createElement("canvas");
  small.width = SIZE;
  small.height = SIZE;
  const sctx = small.getContext("2d", { willReadFrequently: true })!;
  sctx.drawImage(source, 0, 0, SIZE, SIZE);
  const pixels = sctx.getImageData(0, 0, SIZE, SIZE).data;
  let max = 1;
  for (let i = 0; i < pixels.length; i += 4) {
    max = Math.max(max, pixels[i], pixels[i + 1], pixels[i + 2]);
  }
  const area = SIZE * SIZE;
  const input = new Float32Array(area * 3);
  for (let p = 0; p < area; p += 1) {
    for (let c = 0; c < 3; c += 1) {
      input[c * area + p] = (pixels[p * 4 + c] / max - MEAN[c]) / STD[c];
    }
  }
  const feeds = {
    [session.inputNames[0]]: new ort.Tensor("float32", input, [
      1,
      3,
      SIZE,
      SIZE,
    ]),
  };
  const output = await session.run(feeds);
  const out = output[session.outputNames[0]].data as Float32Array;
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of out) {
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  const range = hi - lo || 1;
  const maskData = sctx.createImageData(SIZE, SIZE);
  for (let p = 0; p < area; p += 1) {
    /* A gentle curve firms up the edge without making it jagged. */
    const t = (out[p] - lo) / range;
    const v = Math.max(0, Math.min(1, (t - 0.08) / 0.84)) * 255;
    maskData.data[p * 4] = v;
    maskData.data[p * 4 + 1] = v;
    maskData.data[p * 4 + 2] = v;
    maskData.data[p * 4 + 3] = 255;
  }
  sctx.putImageData(maskData, 0, 0);
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const mctx = mask.getContext("2d")!;
  mctx.imageSmoothingQuality = "high";
  mctx.drawImage(small, 0, 0, width, height);
  return mask;
}

/* Turns a grayscale mask into alpha on top of the picture. */
export function applyMask(
  target: HTMLCanvasElement,
  mask: HTMLCanvasElement,
): void {
  const ctx = target.getContext("2d", { willReadFrequently: true })!;
  const picture = ctx.getImageData(0, 0, target.width, target.height);
  const mctx = mask.getContext("2d", { willReadFrequently: true })!;
  const alpha = mctx.getImageData(0, 0, mask.width, mask.height).data;
  for (let i = 0; i < picture.data.length; i += 4) {
    picture.data[i + 3] = (picture.data[i + 3] * alpha[i]) / 255;
  }
  ctx.putImageData(picture, 0, 0);
}
