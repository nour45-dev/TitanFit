'use client';

const TRANSFORMERS_CDN_URL =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0';
const VISION_MODEL_ID = 'Xenova/mobileclip_s0';

interface LoadedVisionPipeline {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tf: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  processor: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  visionModel: any;
}

let visionLoaderPromise: Promise<LoadedVisionPipeline | null> | null = null;

function importRuntimeEsm(url: string): Promise<unknown> {
  // Bypass Next.js bundler static analysis for browser-only CDN ESM module
  const dynamicImporter = new Function('u', 'return import(u)');
  return dynamicImporter(url) as Promise<unknown>;
}

export function preloadClientMealVision(): Promise<LoadedVisionPipeline | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  // Skip remote CDN download inside unit-test JSDOM environment
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '')) {
    return Promise.resolve(null);
  }
  if (!visionLoaderPromise) {
    visionLoaderPromise = (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tf: any = await importRuntimeEsm(TRANSFORMERS_CDN_URL);
        if (tf?.env) {
          tf.env.allowLocalModels = false;
          tf.env.useBrowserCache = true;
        }
        const [processor, visionModel] = await Promise.all([
          tf.AutoProcessor.from_pretrained(VISION_MODEL_ID),
          tf.CLIPVisionModelWithProjection.from_pretrained(VISION_MODEL_ID, {
            dtype: 'fp16',
          }),
        ]);
        return { tf, processor, visionModel };
      } catch {
        visionLoaderPromise = null;
        return null;
      }
    })();
  }
  return visionLoaderPromise;
}

export async function extractClientMealVisionEmbedding(
  imageDataUrl: string,
): Promise<number[] | null> {
  if (!imageDataUrl || typeof window === 'undefined') return null;
  try {
    const loaded = await Promise.race([
      preloadClientMealVision(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 28000)),
    ]);
    if (!loaded) return null;

    const rawImg = await loaded.tf.RawImage.fromURL(imageDataUrl);
    const inputs = await loaded.processor(rawImg);
    const { image_embeds } = await loaded.visionModel(inputs);
    const data: Float32Array = image_embeds.data;
    let norm = 0;
    for (let i = 0; i < data.length; i++) {
      norm += data[i]! * data[i]!;
    }
    norm = Math.sqrt(norm) || 1;
    const vec: number[] = new Array(data.length);
    for (let i = 0; i < data.length; i++) {
      vec[i] = Number((data[i]! / norm).toFixed(5));
    }
    return vec;
  } catch {
    return null;
  }
}
