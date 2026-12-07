'use client';

let serverWarmupTriggered = false;

/**
 * Triggers non-blocking server-side MobileCLIP ONNX warmup so the server model
 * is hot in RAM before the trainee clicks the camera shutter.
 * Zero megabytes are downloaded to the user's phone/browser.
 */
export function preloadClientMealVision(): Promise<null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '')) {
    return Promise.resolve(null);
  }
  if (!serverWarmupTriggered) {
    serverWarmupTriggered = true;
    void fetch('/api/ai/analyze-meal', { method: 'GET' }).catch(() => {
      serverWarmupTriggered = false;
    });
  }
  return Promise.resolve(null);
}

export async function extractClientMealVisionEmbedding(
  _imageDataUrl: string,
): Promise<number[] | null> {
  // Server-side MobileCLIP ONNX WASM now computes the exact visual embedding directly
  // from the JPEG payload in ~150ms with zero client bandwidth overhead.
  return null;
}
