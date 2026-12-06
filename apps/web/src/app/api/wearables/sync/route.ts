import { NextRequest, NextResponse } from 'next/server';

interface WearableSyncRecord {
  memberId: string;
  deviceType: string;
  deviceName: string;
  pairedVia: 'BLUETOOTH_BLE' | 'CLOUD_WEBHOOK' | 'FILE_IMPORT' | 'APP_LINK';
  batteryPct?: number;
  sleepHours?: number;
  deepSleepHours?: number;
  waterMl?: number;
  stepsToday?: number;
  restingHeartRateBpm?: number;
  activeCaloriesBurned?: number;
  updatedAt: string;
}

const globalForWearables = globalThis as unknown as {
  __titanfitWearableStore?: Map<string, WearableSyncRecord>;
};

function getWearableStore(): Map<string, WearableSyncRecord> {
  if (!globalForWearables.__titanfitWearableStore) {
    globalForWearables.__titanfitWearableStore = new Map<string, WearableSyncRecord>();
  }
  return globalForWearables.__titanfitWearableStore;
}

/**
 * GET /api/wearables/sync?memberId=...
 * Retrieves the latest synced smartwatch / smart-ring telemetry for a trainee.
 */
export async function GET(req: NextRequest) {
  const memberId = req.nextUrl.searchParams.get('memberId')?.trim() || 'default';
  const record = getWearableStore().get(memberId) || null;
  return NextResponse.json({
    success: true,
    memberId,
    record,
  });
}

/**
 * POST /api/wearables/sync
 * Accepts telemetry from:
 * 1) Direct Browser Web Bluetooth GATT sync
 * 2) Apple Shortcuts / Android Health Connect Webhook POST
 * 3) Exported Health JSON/CSV import
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const memberId = String(body.memberId || req.nextUrl.searchParams.get('memberId') || 'default').trim();
    const existing = getWearableStore().get(memberId);

    if (body.action === 'DISCONNECT') {
      getWearableStore().delete(memberId);
      return NextResponse.json({ success: true, disconnected: true });
    }

    const updated: WearableSyncRecord = {
      memberId,
      deviceType: String(body.deviceType || existing?.deviceType || 'APPLE_WATCH'),
      deviceName: String(body.deviceName || existing?.deviceName || 'Smartwatch'),
      pairedVia: body.pairedVia || existing?.pairedVia || 'APP_LINK',
      batteryPct:
        body.batteryPct !== undefined ? Number(body.batteryPct) : existing?.batteryPct,
      sleepHours:
        body.sleepHours !== undefined ? Number(body.sleepHours) : existing?.sleepHours,
      deepSleepHours:
        body.deepSleepHours !== undefined
          ? Number(body.deepSleepHours)
          : existing?.deepSleepHours,
      waterMl: body.waterMl !== undefined ? Number(body.waterMl) : existing?.waterMl,
      stepsToday:
        body.stepsToday !== undefined ? Number(body.stepsToday) : existing?.stepsToday,
      restingHeartRateBpm:
        body.restingHeartRateBpm !== undefined
          ? Number(body.restingHeartRateBpm)
          : existing?.restingHeartRateBpm,
      activeCaloriesBurned:
        body.activeCaloriesBurned !== undefined
          ? Number(body.activeCaloriesBurned)
          : existing?.activeCaloriesBurned,
      updatedAt: new Date().toISOString(),
    };

    getWearableStore().set(memberId, updated);

    return NextResponse.json({
      success: true,
      record: updated,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : 'Wearable sync error',
      },
      { status: 400 },
    );
  }
}
