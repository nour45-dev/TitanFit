import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import jpeg from 'jpeg-js';
import * as ort from 'onnxruntime-web';

const MOBILECLIP_VISION_URL =
  'https://huggingface.co/Xenova/mobileclip_s0/resolve/main/onnx/vision_model_fp16.onnx';
const CACHED_MODEL_PATH = path.join(os.tmpdir(), 'titanfit-mobileclip-s0-fp16.onnx');

let sessionPromise: Promise<ort.InferenceSession> | null = null;

async function ensureModelBytes(): Promise<Uint8Array> {
  if (fs.existsSync(CACHED_MODEL_PATH)) {
    const stat = fs.statSync(CACHED_MODEL_PATH);
    if (stat.size > 15_000_000) {
      return new Uint8Array(fs.readFileSync(CACHED_MODEL_PATH));
    }
  }

  const resp = await fetch(MOBILECLIP_VISION_URL, {
    headers: { 'User-Agent': 'TitanFit-Vision-Server/1.0' },
    signal: AbortSignal.timeout(45000),
  });
  if (!resp.ok) {
    throw new Error(`Failed to fetch MobileCLIP vision weights: HTTP ${resp.status}`);
  }
  const buf = Buffer.from(await resp.arrayBuffer());
  if (buf.length < 15_000_000) {
    throw new Error('Incomplete MobileCLIP vision model download');
  }
  try {
    const tmpWrite = `${CACHED_MODEL_PATH}.${process.pid}.tmp`;
    fs.writeFileSync(tmpWrite, buf);
    fs.renameSync(tmpWrite, CACHED_MODEL_PATH);
  } catch {
    // Non-fatal if tmpdir is read-only; we still hold buf in memory
  }
  return new Uint8Array(buf);
}

export function getServerClipVisionSession(): Promise<ort.InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      try {
        ort.env.wasm.numThreads = 1;
        ort.env.wasm.proxy = false;
        const modelBytes = await ensureModelBytes();
        return await ort.InferenceSession.create(modelBytes, {
          executionProviders: ['wasm'],
          graphOptimizationLevel: 'all',
        });
      } catch (err) {
        sessionPromise = null;
        throw err;
      }
    })();
  }
  return sessionPromise;
}

/**
 * Matches Xenova/mobileclip_s0 preprocessor_config.json:
 * - Resize shortest edge to 256 (bilinear)
 * - Center crop 256 x 256
 * - Rescale RGB by 1 / 255.0 (do_normalize = false)
 * - NCHW Float32Array [1, 3, 256, 256]
 */
function preprocessJpegToMobileClipTensor(jpegBuffer: Buffer): Float32Array {
  const decoded = jpeg.decode(jpegBuffer, { useTArray: true, maxResolutionInMP: 16 });
  const srcW = decoded.width;
  const srcH = decoded.height;
  const srcData = decoded.data;

  if (srcW < 8 || srcH < 8) {
    throw new Error('Image dimensions too small for visual recognition');
  }

  const targetShort = 256;
  const scale = targetShort / Math.min(srcW, srcH);
  const resizedW = Math.max(256, Math.round(srcW * scale));
  const resizedH = Math.max(256, Math.round(srcH * scale));

  const cropX0 = Math.floor((resizedW - 256) / 2);
  const cropY0 = Math.floor((resizedH - 256) / 2);

  const planeSize = 256 * 256;
  const tensor = new Float32Array(3 * planeSize);
  const inv255 = 1 / 255;

  for (let cy = 0; cy < 256; cy++) {
    const ry = cropY0 + cy;
    const syFloat = ((ry + 0.5) * srcH) / resizedH - 0.5;
    const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(syFloat)));
    const y1 = Math.max(0, Math.min(srcH - 1, y0 + 1));
    const wy = Math.max(0, Math.min(1, syFloat - y0));

    for (let cx = 0; cx < 256; cx++) {
      const rx = cropX0 + cx;
      const sxFloat = ((rx + 0.5) * srcW) / resizedW - 0.5;
      const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(sxFloat)));
      const x1 = Math.max(0, Math.min(srcW - 1, x0 + 1));
      const wx = Math.max(0, Math.min(1, sxFloat - x0));

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = (y0 * srcW + x1) * 4;
      const i01 = (y1 * srcW + x0) * 4;
      const i11 = (y1 * srcW + x1) * 4;

      const w00 = (1 - wx) * (1 - wy);
      const w10 = wx * (1 - wy);
      const w01 = (1 - wx) * wy;
      const w11 = wx * wy;

      const outIdx = cy * 256 + cx;
      const r =
        srcData[i00]! * w00 + srcData[i10]! * w10 + srcData[i01]! * w01 + srcData[i11]! * w11;
      const g =
        srcData[i00 + 1]! * w00 +
        srcData[i10 + 1]! * w10 +
        srcData[i01 + 1]! * w01 +
        srcData[i11 + 1]! * w11;
      const b =
        srcData[i00 + 2]! * w00 +
        srcData[i10 + 2]! * w10 +
        srcData[i01 + 2]! * w01 +
        srcData[i11 + 2]! * w11;

      tensor[outIdx] = r * inv255;
      tensor[planeSize + outIdx] = g * inv255;
      tensor[2 * planeSize + outIdx] = b * inv255;
    }
  }

  return tensor;
}

export async function computeServerMealVisionEmbedding(
  imageBase64OrDataUrl: string,
): Promise<number[] | null> {
  if (!imageBase64OrDataUrl) return null;
  try {
    const cleanB64 = imageBase64OrDataUrl.includes(',')
      ? imageBase64OrDataUrl.split(',')[1]!
      : imageBase64OrDataUrl;
    const buf = Buffer.from(cleanB64, 'base64');
    // Must start with JPEG SOI 0xFFD8
    if (buf.length < 128 || buf[0] !== 0xff || buf[1] !== 0xd8) {
      return null;
    }

    const pixelData = preprocessJpegToMobileClipTensor(buf);
    const session = await getServerClipVisionSession();
    const inputName = session.inputNames[0] || 'pixel_values';
    const feeds: Record<string, ort.Tensor> = {
      [inputName]: new ort.Tensor('float32', pixelData, [1, 3, 256, 256]),
    };
    const results = await session.run(feeds);
    const outputName = session.outputNames[0] || 'image_embeds';
    const outTensor = results[outputName];
    if (!outTensor) return null;

    const raw = outTensor.data as Float32Array;
    let norm = 0;
    for (let i = 0; i < raw.length; i++) {
      norm += raw[i]! * raw[i]!;
    }
    norm = Math.sqrt(norm) || 1;

    const vec = new Array<number>(raw.length);
    for (let i = 0; i < raw.length; i++) {
      vec[i] = Number((raw[i]! / norm).toFixed(5));
    }
    return vec;
  } catch {
    return null;
  }
}
