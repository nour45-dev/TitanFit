import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import jpeg from 'jpeg-js';
import { POST } from './app/api/ai/analyze-meal/route';
import mobileClipEmbeddings from './app/api/ai/analyze-meal/mobileclip-embeddings.json';

function makePostRequest(payload: Record<string, unknown>) {
  return new NextRequest('http://localhost:3000/api/ai/analyze-meal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

describe('Autonomous AI Meal Photo Vision & Non-Food Gate', () => {
  it('never defaults to chicken & rice when no photo is provided', async () => {
    const res = await POST(makePostRequest({}));
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.isFood).toBe(false);
    expect(json.calories).toBe(0);
  });

  it('rejects non-food embeddings (YouTube thumbnail / person / screen) with 0 macros', async () => {
    const thumbProto = mobileClipEmbeddings.nonFoodEmbeds.find(
      (c) => c.key === 'nonfood_thumbnail_poster',
    )!;
    const res = await POST(
      makePostRequest({
        imageBase64: 'data:image/jpeg;base64,/9j/4AAQ',
        visionEmbedding: thumbProto.vec,
      }),
    );
    const json = await res.json();
    expect(json.isFood).toBe(false);
    expect(json.calories).toBe(0);
    expect(json.proteinG).toBe(0);
    expect(json.nonFoodReasonAr).toContain('Thumbnail');
  });

  it('rejects neon blue/digital banner JPEG pixels even in offline fallback mode', async () => {
    const width = 64;
    const height = 64;
    const rgba = new Uint8Array(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      rgba[i * 4] = 15;
      rgba[i * 4 + 1] = 45;
      rgba[i * 4 + 2] = 235; // digital royal blue thumbnail background
      rgba[i * 4 + 3] = 255;
    }
    const encoded = jpeg.encode({ data: rgba, width, height }, 80);
    const dataUrl = 'data:image/jpeg;base64,' + encoded.data.toString('base64');

    const res = await POST(makePostRequest({ imageBase64: dataUrl }));
    const json = await res.json();
    expect(json.isFood).toBe(false);
    expect(json.calories).toBe(0);
  });

  it('autonomously recognizes Egyptian Koshary and Pizza from visual embeddings without dishKey', async () => {
    const kosharyProto = mobileClipEmbeddings.foodEmbeds.find((c) => c.key === 'koshary')!;
    const resKoshary = await POST(
      makePostRequest({
        imageBase64: 'data:image/jpeg;base64,/9j/4AAQ',
        visionEmbedding: kosharyProto.vec,
        profile: {
          weightKg: 88,
          targetWeightKg: 76,
          heightCm: 178,
          age: 27,
          gender: 'MALE',
          goal: 'CUT',
          sleepHours: 5.8,
          waterMl: 1200,
          waterTargetMl: 3300,
        },
      }),
    );
    const jsonKoshary = await resKoshary.json();
    expect(jsonKoshary.isFood).toBe(true);
    expect(jsonKoshary.dishKey).toBe('koshary');
    expect(jsonKoshary.calories).toBeGreaterThan(300);
    expect(jsonKoshary.coachTipsAr.length).toBeGreaterThanOrEqual(3);

    const pizzaProto = mobileClipEmbeddings.foodEmbeds.find((c) => c.key === 'pizza_slices')!;
    const resPizza = await POST(
      makePostRequest({
        imageBase64: 'data:image/jpeg;base64,/9j/4AAQ',
        visionEmbedding: pizzaProto.vec,
      }),
    );
    const jsonPizza = await resPizza.json();
    expect(jsonPizza.isFood).toBe(true);
    expect(jsonPizza.dishKey).toBe('pizza_slices');
    expect(jsonPizza.dishNameAr).toContain('بيتزا');
  });
});
