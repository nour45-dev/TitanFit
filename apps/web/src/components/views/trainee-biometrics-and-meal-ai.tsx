'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bluetooth,
  Bot,
  Camera,
  CheckCircle2,
  Copy,
  Crown,
  Droplets,
  FileUp,
  Footprints,
  HeartPulse,
  Image as ImageIcon,
  Link2,
  Moon,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Target,
  Unplug,
  Utensils,
  Watch,
  X,
} from 'lucide-react';
import {
  DEFAULT_TRAINEE_BIOMETRICS,
  type ScannedMealLogItem,
  type TraineeBiometricProfile,
  type TraineeFitnessGoal,
  type WearableDeviceType,
  usePlatformStore,
} from '../../lib/platform-store';
import {
  extractClientMealVisionEmbedding,
  preloadClientMealVision,
} from '../../lib/client-meal-vision';

const WEARABLE_BRANDS: Array<{
  id: Exclude<WearableDeviceType, 'NONE'>;
  nameAr: string;
  nameEn: string;
  appAr: string;
  protocol: string;
}> = [
  { id: 'APPLE_WATCH', nameAr: 'Apple Watch', nameEn: 'Apple Watch', appAr: 'تطبيق صحتي (Apple Health)', protocol: 'Apple Health Webhook' },
  { id: 'GALAXY_WATCH', nameAr: 'Samsung Galaxy Watch', nameEn: 'Samsung Galaxy Watch', appAr: 'Samsung Health / Health Connect', protocol: 'Health Connect' },
  { id: 'HUAWEI_WATCH', nameAr: 'Huawei Watch / Band', nameEn: 'Huawei Watch / Band', appAr: 'Huawei Health', protocol: 'Huawei Health BLE' },
  { id: 'XIAOMI_BAND', nameAr: 'Xiaomi Mi Smart Band', nameEn: 'Xiaomi Smart Band', appAr: 'Mi Fitness / Zepp Life', protocol: 'Xiaomi BLE' },
  { id: 'AMAZFIT', nameAr: 'Amazfit Watch / Ring', nameEn: 'Amazfit Watch / Ring', appAr: 'تطبيق Zepp', protocol: 'Zepp Sync' },
  { id: 'OURA_RING', nameAr: 'خاتم Oura Ring الذكي', nameEn: 'Oura Smart Ring', appAr: 'Oura App', protocol: 'Oura Cloud' },
  { id: 'WHOOP_4', nameAr: 'سوار Whoop 4.0', nameEn: 'Whoop 4.0 Strap', appAr: 'Whoop App', protocol: 'Whoop API' },
  { id: 'GARMIN', nameAr: 'ساعة Garmin الرياضية', nameEn: 'Garmin Watch', appAr: 'Garmin Connect', protocol: 'Garmin BLE' },
  { id: 'CUSTOM_BLE', nameAr: 'ساعة أو خاتم بلوتوث آخر', nameEn: 'Other Bluetooth Watch/Ring', appAr: 'بلوتوث قياسي BLE', protocol: 'GATT BLE' },
];

export function computeProfileTargets(bio: TraineeBiometricProfile, gender: 'MALE' | 'FEMALE' = 'MALE') {
  const bmr =
    gender === 'FEMALE'
      ? 10 * bio.weightKg + 6.25 * bio.heightCm - 5 * bio.age - 161
      : 10 * bio.weightKg + 6.25 * bio.heightCm - 5 * bio.age + 5;
  const mult =
    bio.activityLevel === 'ATHLETE'
      ? 1.725
      : bio.activityLevel === 'ACTIVE'
        ? 1.55
        : bio.activityLevel === 'SEDENTARY'
          ? 1.2
          : 1.375;
  const tdee = Math.round(bmr * mult);
  const targetKcal =
    bio.goal === 'CUT'
      ? Math.max(1350, tdee - 500)
      : bio.goal === 'BULK'
        ? tdee + 350
        : bio.goal === 'RECOMP'
          ? tdee - 200
          : tdee;
  const targetProteinG = Math.round(
    bio.weightKg * (bio.goal === 'CUT' || bio.goal === 'RECOMP' ? 2.1 : 1.9),
  );
  const waterTargetMl = Math.round(bio.weightKg * 38);
  return { bmr: Math.round(bmr), tdee, targetKcal, targetProteinG, waterTargetMl };
}

function useResolvedMemberBiometrics(memberId: string, existing?: TraineeBiometricProfile) {
  const { updateMemberBiometrics } = usePlatformStore();
  const [localBio, setLocalBio] = useState<TraineeBiometricProfile>(
    existing || DEFAULT_TRAINEE_BIOMETRICS,
  );

  useEffect(() => {
    if (existing) {
      setLocalBio(existing);
      return;
    }
    try {
      const saved = window.localStorage.getItem(`titanfit.biometrics.v2.${memberId}`);
      if (saved) {
        setLocalBio({ ...DEFAULT_TRAINEE_BIOMETRICS, ...JSON.parse(saved) });
      }
    } catch {}
  }, [memberId, existing]);

  const updateBio = (updates: Partial<TraineeBiometricProfile>) => {
    setLocalBio((prev) => {
      const next: TraineeBiometricProfile = {
        ...prev,
        ...updates,
        waterTargetMl:
          updates.waterTargetMl ??
          Math.round(((updates.weightKg ?? prev.weightKg) || 80) * 38),
      };
      return next;
    });
    updateMemberBiometrics(memberId, updates);
  };

  return { bio: localBio, updateBio };
}

export function TraineeWearableProfileSection({
  memberId,
  memberNameAr,
  memberNameEn,
  gender = 'MALE',
  existingBiometrics,
}: {
  memberId: string;
  memberNameAr: string;
  memberNameEn: string;
  gender?: 'MALE' | 'FEMALE';
  existingBiometrics?: TraineeBiometricProfile;
}) {
  const { locale, showToast } = usePlatformStore();
  const isAr = locale === 'ar';
  const { bio, updateBio } = useResolvedMemberBiometrics(memberId, existingBiometrics);

  const [showPairModal, setShowPairModal] = useState(false);
  const [pairMethod, setPairMethod] = useState<'BLUETOOTH' | 'APP_LINK' | 'FILE_IMPORT'>('BLUETOOTH');
  const [selectedBrandId, setSelectedBrandId] = useState<Exclude<WearableDeviceType, 'NONE'>>('APPLE_WATCH');
  const [customModelName, setCustomModelName] = useState('');
  const [bleScanning, setBleScanning] = useState(false);
  const [bleError, setBleError] = useState<string | null>(null);
  const [syncingNow, setSyncingNow] = useState(false);
  const importFileRef = useRef<HTMLInputElement | null>(null);

  const targets = computeProfileTargets(bio, gender);
  const isConnected = bio.wearableDevice !== 'NONE';
  const activeBrand = WEARABLE_BRANDS.find((b) => b.id === bio.wearableDevice);

  const webhookUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/wearables/sync?memberId=${encodeURIComponent(memberId)}`
      : `/api/wearables/sync?memberId=${encodeURIComponent(memberId)}`;

  // Pull real server-pushed wearable data (from Apple Shortcuts / Health Connect webhook)
  const pullServerWearableTelemetry = async (silent = true) => {
    if (!silent) setSyncingNow(true);
    try {
      const resp = await fetch(`/api/wearables/sync?memberId=${encodeURIComponent(memberId)}`);
      const json = await resp.json();
      if (json.success && json.record) {
        const r = json.record;
        const sleepVal = r.sleepHours ?? bio.sleepHours;
        const waterVal = r.waterMl ?? bio.waterMl;
        const sleepScore = sleepVal > 0 ? Math.min(98, Math.round((sleepVal / 8) * 92)) : bio.sleepScorePct;
        const recovery =
          sleepVal > 0 || waterVal > 0
            ? Math.min(98, Math.round(sleepScore * 0.65 + Math.min(100, (waterVal / targets.waterTargetMl) * 100) * 0.35))
            : bio.recoveryScorePct;

        updateBio({
          wearableDevice: (r.deviceType as WearableDeviceType) || bio.wearableDevice,
          pairedDeviceName: r.deviceName || bio.pairedDeviceName,
          pairedVia: r.pairedVia || bio.pairedVia,
          wearableBatteryPct: r.batteryPct ?? bio.wearableBatteryPct,
          wearableAutoSync: true,
          sleepHours: sleepVal,
          deepSleepHours: r.deepSleepHours ?? bio.deepSleepHours,
          sleepScorePct: sleepScore,
          waterMl: waterVal,
          stepsToday: r.stepsToday ?? bio.stepsToday,
          restingHeartRateBpm: r.restingHeartRateBpm ?? bio.restingHeartRateBpm,
          activeCaloriesBurned: r.activeCaloriesBurned ?? bio.activeCaloriesBurned,
          recoveryScorePct: recovery,
          lastSyncedAt: new Date(r.updatedAt).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
        if (!silent) {
          showToast(isAr ? '✅ تم تحديث قراءات ساعتك الذكية بنجاح!' : '✅ Wearable telemetry synced!');
        }
      } else if (!silent) {
        updateBio({
          lastSyncedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        });
        showToast(isAr ? '⌚ الساعة متصلة وفي وضع الاستماع التلقائي' : '⌚ Device connected & listening');
      }
    } catch {
      /* ignore */
    } finally {
      if (!silent) setSyncingNow(false);
    }
  };

  useEffect(() => {
    pullServerWearableTelemetry(true);
    if (!bio.wearableAutoSync) return;
    const id = setInterval(() => {
      pullServerWearableTelemetry(true);
    }, 15000);
    return () => clearInterval(id);
  }, [memberId, bio.wearableAutoSync]);

  // Method 1: Real Web Bluetooth GATT Scan & Pairing
  const handleRealBluetoothScan = async () => {
    setBleError(null);
    const navAny = navigator as unknown as {
      bluetooth?: {
        requestDevice: (opts: unknown) => Promise<{
          name?: string;
          id?: string;
          gatt?: {
            connect: () => Promise<{
              getPrimaryService: (svc: string | number) => Promise<{
                getCharacteristic: (ch: string | number) => Promise<{
                  readValue?: () => Promise<DataView>;
                  startNotifications?: () => Promise<unknown>;
                  addEventListener?: (ev: string, fn: (e: { target: { value: DataView } }) => void) => void;
                }>;
              }>;
            }>;
          };
        }>;
      };
    };

    if (!navAny.bluetooth) {
      setBleError(
        isAr
          ? 'متصفحك الحالي (مثل Safari على iPhone) لا يدعم البلوتوث المباشر للمواقع — استخدم تبويب "ربط عبر تطبيق الساعة" بالجانب للربط الفوري!'
          : 'Your browser does not support Web Bluetooth (e.g. iOS Safari). Switch to "Pair via Watch App" tab!',
      );
      return;
    }

    setBleScanning(true);
    try {
      const device = await navAny.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          'heart_rate',
          'battery_service',
          0x180d,
          0x180f,
          '0000fee0-0000-1000-8000-00805f9b34fb', // Xiaomi / Amazfit MiBand service
        ],
      });

      const foundName = device.name || (isAr ? 'ساعة ذكية بلوتوث' : 'Bluetooth Smartwatch');
      let batteryPct: number | undefined;
      let liveHr: number | undefined;

      if (device.gatt) {
        try {
          const server = await device.gatt.connect();
          try {
            const battSvc = await server.getPrimaryService('battery_service');
            const battChar = await battSvc.getCharacteristic('battery_level');
            if (battChar.readValue) {
              const val = await battChar.readValue();
              batteryPct = val.getUint8(0);
            }
          } catch {}

          try {
            const hrSvc = await server.getPrimaryService('heart_rate');
            const hrChar = await hrSvc.getCharacteristic('heart_rate_measurement');
            if (hrChar.startNotifications && hrChar.addEventListener) {
              await hrChar.startNotifications();
              hrChar.addEventListener('characteristicvaluechanged', (ev) => {
                const dv = ev.target.value;
                const flags = dv.getUint8(0);
                const bpm = (flags & 0x01) !== 0 ? dv.getUint16(1, true) : dv.getUint8(1);
                if (bpm > 35 && bpm < 220) {
                  updateBio({ restingHeartRateBpm: bpm });
                }
              });
            }
          } catch {}
        } catch {
          // Some watches pair at OS level without exposing GATT characteristics directly
        }
      }

      const nowLabel = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      updateBio({
        wearableDevice: 'CUSTOM_BLE',
        pairedDeviceName: foundName,
        pairedVia: 'BLUETOOTH_BLE',
        wearableBatteryPct: batteryPct,
        wearableAutoSync: true,
        restingHeartRateBpm: liveHr ?? bio.restingHeartRateBpm,
        lastSyncedAt: nowLabel,
      });

      await fetch('/api/wearables/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          deviceType: 'CUSTOM_BLE',
          deviceName: foundName,
          pairedVia: 'BLUETOOTH_BLE',
          batteryPct,
        }),
      }).catch(() => {});

      setShowPairModal(false);
      showToast(
        isAr
          ? `✅ تم اقتران ساعتك "${foundName}" بالبلوتوث بنجاح!`
          : `✅ Paired "${foundName}" via Bluetooth!`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.toLowerCase().includes('cancelled') && !msg.toLowerCase().includes('chosen')) {
        setBleError(
          isAr
            ? 'تعذر إكمال اقتران البلوتوث — تأكد من تشغيل البلوتوث في جهازك أو استخدم "ربط عبر تطبيق الساعة".'
            : 'Bluetooth pairing cancelled or unavailable — try "Pair via Watch App".',
        );
      }
    } finally {
      setBleScanning(false);
    }
  };

  // Method 2: Pair via Watch Companion App / Cloud Webhook
  const handlePairViaWatchApp = async () => {
    const brand = WEARABLE_BRANDS.find((b) => b.id === selectedBrandId) || WEARABLE_BRANDS[0]!;
    const finalName = customModelName.trim() || (isAr ? brand.nameAr : brand.nameEn);
    const nowLabel = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    updateBio({
      wearableDevice: selectedBrandId,
      pairedDeviceName: finalName,
      pairedVia: 'APP_LINK',
      wearableAutoSync: true,
      lastSyncedAt: nowLabel,
    });

    await fetch('/api/wearables/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        memberId,
        deviceType: selectedBrandId,
        deviceName: finalName,
        pairedVia: 'APP_LINK',
      }),
    }).catch(() => {});

    setShowPairModal(false);
    setCustomModelName('');
    showToast(
      isAr
        ? `⌚ تم ربط "${finalName}" ببروفايلك وتفعيل المزامنة التلقائية!`
        : `⌚ Linked "${finalName}" with auto-sync enabled!`,
    );
  };

  // Method 3: Import Exported Health JSON / CSV File
  const handleHealthFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const content = String(reader.result || '');
      let parsedSleep = bio.sleepHours;
      let parsedSteps = bio.stepsToday;
      let parsedWater = bio.waterMl;
      let parsedHr = bio.restingHeartRateBpm;

      try {
        if (file.name.endsWith('.json')) {
          const j = JSON.parse(content);
          if (typeof j.sleepHours === 'number') parsedSleep = j.sleepHours;
          if (typeof j.steps === 'number') parsedSteps = j.steps;
          if (typeof j.stepsToday === 'number') parsedSteps = j.stepsToday;
          if (typeof j.waterMl === 'number') parsedWater = j.waterMl;
          if (typeof j.heartRate === 'number') parsedHr = j.heartRate;
        } else {
          // CSV / XML heuristic extraction
          const stepsMatch = content.match(/steps[,=": ]+(\d{2,6})/i);
          const sleepMatch = content.match(/sleep[,=": ]+(\d+(?:\.\d+)?)/i);
          const waterMatch = content.match(/water[,=": ]+(\d{2,5})/i);
          const hrMatch = content.match(/(?:heart_rate|bpm)[,=": ]+(\d{2,3})/i);
          if (stepsMatch) parsedSteps = Number(stepsMatch[1]);
          if (sleepMatch) parsedSleep = Number(sleepMatch[1]);
          if (waterMatch) parsedWater = Number(waterMatch[1]);
          if (hrMatch) parsedHr = Number(hrMatch[1]);
        }
      } catch {}

      const sleepScore = parsedSleep > 0 ? Math.min(98, Math.round((parsedSleep / 8) * 92)) : 0;
      const devLabel = customModelName.trim() || file.name.replace(/\.[^.]+$/, '');

      updateBio({
        wearableDevice: selectedBrandId,
        pairedDeviceName: devLabel,
        pairedVia: 'FILE_IMPORT',
        wearableAutoSync: true,
        sleepHours: parsedSleep,
        sleepScorePct: sleepScore,
        stepsToday: parsedSteps,
        waterMl: parsedWater,
        restingHeartRateBpm: parsedHr,
        lastSyncedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      });

      await fetch('/api/wearables/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          deviceType: selectedBrandId,
          deviceName: devLabel,
          pairedVia: 'FILE_IMPORT',
          sleepHours: parsedSleep,
          stepsToday: parsedSteps,
          waterMl: parsedWater,
          restingHeartRateBpm: parsedHr,
        }),
      }).catch(() => {});

      setShowPairModal(false);
      showToast(
        isAr
          ? `📂 تم استيراد بيانات الساعة من ملف "${file.name}" بنجاح!`
          : `📂 Imported wearable data from "${file.name}"!`,
      );
    };
    reader.readAsText(file);
  };

  const handleDisconnectWearable = async () => {
    updateBio({
      wearableDevice: 'NONE',
      pairedDeviceName: undefined,
      pairedVia: undefined,
      wearableBatteryPct: undefined,
      wearableAutoSync: false,
      lastSyncedAt: isAr ? 'غير متصل' : 'Disconnected',
    });
    await fetch('/api/wearables/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, action: 'DISCONNECT' }),
    }).catch(() => {});
    showToast(isAr ? 'تم إلغاء ربط الساعة الذكية' : 'Smartwatch disconnected');
  };

  return (
    <div data-testid="trainee-wearable-profile-section" className="space-y-6">
      {/* 1. CONNECTED WATCH HEADER OR "+ ADD SMARTWATCH" CALLOUT */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/60 p-6 text-white shadow-xl">
        {!isConnected ? (
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                <Watch className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                  {isAr ? 'لا يوجد جهاز متصل حالياً (0 ساعة/خاتم)' : 'No Wearable Paired Yet'}
                </span>
                <h2 className="mt-1 text-lg font-black sm:text-xl">
                  {isAr
                    ? 'اربط ساعتك الذكية أو خاتمك لمتابعة النوم والمياه والنبض تلقائياً'
                    : 'Connect Your Smartwatch or Smart Ring for Automatic Sleep & Hydration Sync'}
                </h2>
                <p className="text-xs text-slate-300">
                  {isAr
                    ? 'يدعم البلوتوث المباشر (BLE) + Apple Watch + Samsung + Huawei + Xiaomi + Oura + Whoop'
                    : 'Supports direct Bluetooth BLE, Apple Health, Samsung Health, Xiaomi, Huawei, Oura & Whoop'}
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="open-pair-wearable-modal-btn"
              onClick={() => setShowPairModal(true)}
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-3 text-xs font-black text-slate-950 shadow-lg transition hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              <span>{isAr ? '+ إضافة وربط ساعة أو خاتم ذكي' : '+ Pair Smartwatch / Ring'}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/20 text-emerald-300">
                <Watch className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-black text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    {bio.pairedVia === 'BLUETOOTH_BLE'
                      ? 'Bluetooth BLE متصل'
                      : isAr
                        ? 'مزامنة تلقائية مفعلة'
                        : 'Auto-Sync Active'}
                  </span>
                  {bio.wearableBatteryPct !== undefined && (
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      🔋 {bio.wearableBatteryPct}%
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-slate-400">
                    {isAr ? `آخر تحديث: ${bio.lastSyncedAt}` : `Synced: ${bio.lastSyncedAt}`}
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-black sm:text-xl">
                  {bio.pairedDeviceName || activeBrand?.nameAr || memberNameAr}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => pullServerWearableTelemetry(false)}
                disabled={syncingNow}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-slate-950 transition hover:bg-emerald-400"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncingNow ? 'animate-spin' : ''}`} />
                <span>{isAr ? 'مزامنة الآن' : 'Sync Now'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPairModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isAr ? 'تغيير الجهاز' : 'Switch Device'}</span>
              </button>
              <button
                type="button"
                onClick={handleDisconnectWearable}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
              >
                <Unplug className="h-3.5 w-3.5" />
                <span>{isAr ? 'فصل' : 'Unpair'}</span>
              </button>
            </div>
          </div>
        )}

        {/* 4 LIVE WEARABLE TELEMETRY CARDS */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Sleep */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                <Moon className="h-4 w-4 text-indigo-400" />
                {isAr ? 'ساعات النوم' : 'Sleep'}
              </span>
              {bio.sleepHours > 0 && (
                <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-indigo-300">
                  {Math.min(98, Math.round((bio.sleepHours / 8) * 92))}%
                </span>
              )}
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-white">
              {bio.sleepHours} <span className="text-xs text-slate-400">{isAr ? 'ساعة' : 'hrs'}</span>
            </p>
            <div className="mt-2 flex items-center justify-between gap-1">
              <span className="text-[10px] text-slate-400">{isAr ? 'تعديل / تسجيل:' : 'Log:'}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => updateBio({ sleepHours: Number(Math.max(0, bio.sleepHours - 0.5).toFixed(1)) })}
                  className="rounded-lg bg-slate-800 px-2 py-0.5 text-xs font-black hover:bg-slate-700"
                >
                  -0.5h
                </button>
                <button
                  type="button"
                  onClick={() => updateBio({ sleepHours: Number(Math.min(14, bio.sleepHours + 0.5).toFixed(1)) })}
                  className="rounded-lg bg-indigo-500/30 px-2 py-0.5 text-xs font-black text-indigo-200 hover:bg-indigo-500/50"
                >
                  +0.5h
                </button>
              </div>
            </div>
          </div>

          {/* Water */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                <Droplets className="h-4 w-4 text-sky-400" />
                {isAr ? 'شرب المياه اليوم' : 'Water Today'}
              </span>
              <span className="font-mono text-[11px] font-black text-sky-300">
                {Math.min(100, Math.round((bio.waterMl / targets.waterTargetMl) * 100))}%
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-white">
              {bio.waterMl} <span className="text-xs text-slate-400">/ {targets.waterTargetMl} ml</span>
            </p>
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                onClick={() => updateBio({ waterMl: bio.waterMl + 250 })}
                className="flex-1 rounded-lg bg-sky-500/25 py-1 text-[11px] font-black text-sky-200 hover:bg-sky-500/40"
              >
                +250ml 💧
              </button>
              <button
                type="button"
                onClick={() => updateBio({ waterMl: bio.waterMl + 500 })}
                className="flex-1 rounded-lg bg-sky-500 py-1 text-[11px] font-black text-slate-950 hover:bg-sky-400"
              >
                +500ml 🍼
              </button>
            </div>
          </div>

          {/* Steps */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Footprints className="h-4 w-4 text-amber-400" />
                {isAr ? 'الخطوات اليوم' : 'Steps Today'}
              </span>
              <button
                type="button"
                onClick={() => updateBio({ stepsToday: bio.stepsToday + 1000 })}
                className="rounded-lg bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-300 hover:bg-amber-500/35"
              >
                +1,000
              </button>
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-white">
              {bio.stepsToday.toLocaleString()} <span className="text-xs text-slate-400">{isAr ? 'خطوة' : 'steps'}</span>
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              {isConnected ? (isAr ? 'متصل بمستشعر الحركة' : 'Connected to watch pedometer') : isAr ? 'اربط ساعتك للمزامنة التلقائية' : 'Pair watch for auto-count'}
            </p>
          </div>

          {/* Heart Rate */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                <HeartPulse className="h-4 w-4 text-rose-400" />
                {isAr ? 'نبض القلب' : 'Heart Rate'}
              </span>
              {bio.restingHeartRateBpm > 0 && (
                <span className="rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-rose-300">
                  LIVE
                </span>
              )}
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-white">
              {bio.restingHeartRateBpm > 0 ? bio.restingHeartRateBpm : '—'}{' '}
              <span className="text-xs text-slate-400">BPM</span>
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              {bio.restingHeartRateBpm > 0
                ? isAr
                  ? 'قراءة حية من الساعة'
                  : 'Live sensor reading'
                : isAr
                  ? 'يقرأ تلقائياً عند ربط الساعة'
                  : 'Reads automatically once paired'}
            </p>
          </div>
        </div>
      </div>

      {/* 2. PERSONAL BODY & GOAL DETAILS */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-white">
              <Target className="h-5 w-5 text-amber-500" />
              <span>{isAr ? 'بيانات جسمك وهدفك الشخصي' : 'Your Body Metrics & Goal'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'تُستخدم هذه البيانات مباشرة لحساب سعراتك ونصائح محلل الوجبات بالـ AI.'
                : 'Powers your daily macro targets and AI meal analysis.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs font-black">
            <span className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-amber-800 dark:text-amber-300">
              🎯 {targets.targetKcal} kcal
            </span>
            <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-emerald-800 dark:text-emerald-300">
              🥩 {targets.targetProteinG}g P
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="block text-[11px] font-bold text-slate-500">{isAr ? 'الوزن (كجم)' : 'Weight (kg)'}</label>
            <input
              type="number"
              value={bio.weightKg}
              onChange={(e) => updateBio({ weightKg: Number(e.target.value) || 70 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">{isAr ? 'الوزن المستهدف' : 'Goal Weight'}</label>
            <input
              type="number"
              value={bio.targetWeightKg}
              onChange={(e) => updateBio({ targetWeightKg: Number(e.target.value) || 70 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">{isAr ? 'الطول (سم)' : 'Height (cm)'}</label>
            <input
              type="number"
              value={bio.heightCm}
              onChange={(e) => updateBio({ heightCm: Number(e.target.value) || 170 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">{isAr ? 'السن' : 'Age'}</label>
            <input
              type="number"
              value={bio.age}
              onChange={(e) => updateBio({ age: Number(e.target.value) || 25 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">{isAr ? 'الهدف' : 'Goal'}</label>
            <select
              value={bio.goal}
              onChange={(e) => updateBio({ goal: e.target.value as TraineeFitnessGoal })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="CUT">{isAr ? '🔥 تخسيس وحرق دهون' : '🔥 Fat Loss'}</option>
              <option value="RECOMP">{isAr ? '⚡ تنشيف وبناء عضل' : '⚡ Recomp'}</option>
              <option value="BULK">{isAr ? '💪 ضخامة عضلية' : '💪 Bulk'}</option>
              <option value="MAINTAIN">{isAr ? '⚖️ ثبات ولياقة' : '⚖️ Maintain'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">{isAr ? 'النشاط' : 'Activity'}</label>
            <select
              value={bio.activityLevel}
              onChange={(e) => updateBio({ activityLevel: e.target.value as TraineeBiometricProfile['activityLevel'] })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="SEDENTARY">{isAr ? 'مكتبي خفيف' : 'Sedentary'}</option>
              <option value="MODERATE">{isAr ? 'تمرين 3-4 أيام' : 'Moderate'}</option>
              <option value="ACTIVE">{isAr ? 'نشيط 5 أيام' : 'Active'}</option>
              <option value="ATHLETE">{isAr ? 'رياضي يومي' : 'Athlete'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. REAL-APP SMARTWATCH & SMART RING PAIRING WIZARD MODAL */}
      {showPairModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
          onClick={() => setShowPairModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <Watch className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black">
                    {isAr ? 'إضافة وربط ساعة ذكية أو خاتم تتبع' : 'Pair Smartwatch or Smart Ring'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isAr ? 'اختر طريقة الربط المناسبة لجهازك وموبايلك' : 'Choose how to connect your wearable'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPairModal(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3 Pairing Method Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPairMethod('BLUETOOTH')}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-xs font-black transition ${
                  pairMethod === 'BLUETOOTH'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                }`}
              >
                <Bluetooth className="h-4 w-4" />
                <span>{isAr ? 'بلوتوث مباشر' : 'Bluetooth BLE'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPairMethod('APP_LINK')}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-xs font-black transition ${
                  pairMethod === 'APP_LINK'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                }`}
              >
                <Link2 className="h-4 w-4" />
                <span>{isAr ? 'ربط تطبيق الساعة' : 'Watch App Sync'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPairMethod('FILE_IMPORT')}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-xs font-black transition ${
                  pairMethod === 'FILE_IMPORT'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                }`}
              >
                <FileUp className="h-4 w-4" />
                <span>{isAr ? 'استيراد ملف صحة' : 'Import File'}</span>
              </button>
            </div>

            {pairMethod === 'BLUETOOTH' && (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  <p className="font-black text-sky-700 dark:text-sky-300">
                    📡 {isAr ? 'البحث المباشر عبر البلوتوث (Chrome / Android / Windows / Mac):' : 'Direct Web Bluetooth Pairing:'}
                  </p>
                  <p className="mt-1">
                    {isAr
                      ? '١. تأكد من تفعيل البلوتوث في جهازك وفتح شاشة ساعتك الذكية بالقرب منك.\n٢. اضغط الزر بالأسفل لفتح نافذة أجهزة البلوتوث الحقيقية واختيار ساعتك لقراءة البطارية ونبض القلب مباشرة.'
                      : 'Turn on Bluetooth on your phone/PC and wake your watch, then click Scan below.'}
                  </p>
                </div>

                {bleError && (
                  <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs font-bold text-amber-800 dark:text-amber-200">
                    <p>{bleError}</p>
                    <button
                      type="button"
                      onClick={() => setPairMethod('APP_LINK')}
                      className="mt-2 rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-black text-slate-950"
                    >
                      {isAr ? 'الانتقال للربط عبر تطبيق الساعة ←' : 'Switch to Watch App Sync →'}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleRealBluetoothScan}
                  disabled={bleScanning}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3.5 text-xs font-black text-slate-950 shadow-lg transition hover:bg-sky-400 disabled:opacity-60"
                >
                  <Bluetooth className={`h-4 w-4 ${bleScanning ? 'animate-ping' : ''}`} />
                  <span>
                    {bleScanning
                      ? isAr
                        ? 'جاري البحث عن الساعات والأساور القريبة...'
                        : 'Scanning nearby Bluetooth wearables...'
                      : isAr
                        ? '🔍 ابحث عن ساعتي بالبلوتوث واقترن الآن'
                        : '🔍 Scan & Pair Bluetooth Watch Now'}
                  </span>
                </button>
              </div>
            )}

            {pairMethod === 'APP_LINK' && (
              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 dark:text-slate-200">
                    {isAr ? '١. اختر نوع ساعتك أو خاتمك الذكي:' : '1. Choose your watch/ring brand:'}
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {WEARABLE_BRANDS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBrandId(b.id)}
                        className={`rounded-xl border p-2.5 text-start text-xs font-bold transition ${
                          selectedBrandId === b.id
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-black'
                            : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                        }`}
                      >
                        <span className="block truncate">{b.nameAr}</span>
                        <span className="text-[10px] text-slate-400">{b.appAr}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    {isAr ? '٢. اسم موديل ساعتك (اختياري):' : '2. Your watch model name (optional):'}
                  </label>
                  <input
                    type="text"
                    value={customModelName}
                    onChange={(e) => setCustomModelName(e.target.value)}
                    placeholder={isAr ? 'مثال: Apple Watch Series 10 أو Galaxy Watch 7' : 'e.g. Apple Watch Ultra 2'}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                {/* Personal Auto-Sync Webhook for iOS Shortcuts / Health Connect */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-[11px] font-black text-slate-700 dark:text-slate-200">
                    🔗 {isAr ? 'رابط المزامنة التلقائية لتطبيق صحتي (Apple Shortcuts / Health Sync):' : 'Auto-Sync Webhook URL:'}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <code className="flex-1 truncate rounded-lg bg-white px-2.5 py-1.5 font-mono text-[10px] text-slate-700 dark:bg-slate-900 dark:text-slate-300" dir="ltr">
                      {webhookUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(webhookUrl).catch(() => {});
                        showToast(isAr ? 'تم نسخ رابط المزامنة التلقائية!' : 'Copied webhook URL!');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{isAr ? 'نسخ' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="confirm-pair-watch-app-btn"
                  onClick={handlePairViaWatchApp}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3.5 text-xs font-black text-slate-950 shadow-lg transition hover:bg-emerald-400"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isAr ? '✅ إتمام ربط الساعة وتفعيل المزامنة التلقائية' : '✅ Connect Watch & Enable Auto-Sync'}</span>
                </button>
              </div>
            )}

            {pairMethod === 'FILE_IMPORT' && (
              <div className="mt-5 space-y-4">
                <input
                  ref={importFileRef}
                  type="file"
                  accept=".json,.csv,.xml,.txt"
                  onChange={handleHealthFileUpload}
                  className="hidden"
                />
                <div
                  onClick={() => importFileRef.current?.click()}
                  className="cursor-pointer rounded-2xl border-2 border-dashed border-emerald-500/40 bg-emerald-500/5 p-8 text-center transition hover:border-emerald-500 hover:bg-emerald-500/10"
                >
                  <FileUp className="mx-auto h-10 w-10 text-emerald-500" />
                  <p className="mt-2 text-sm font-black">
                    {isAr ? 'اضغط لرفع ملف بيانات تطبيق الساعة (JSON / CSV / XML)' : 'Upload Exported Health File (JSON / CSV / XML)'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {isAr
                      ? 'يستخرج ساعات النوم والخطوات وشرب المياه ونبض القلب تلقائياً'
                      : 'Automatically extracts sleep, steps, hydration & heart rate'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface MealAnalysisResponse {
  isFood: boolean;
  nonFoodReasonAr?: string;
  dishKey?: string;
  dishNameAr: string;
  dishNameEn: string;
  portionGrams: number;
  cookingStyle?: 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH';
  confidencePct?: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  glycemicIndex: 'LOW' | 'MEDIUM' | 'HIGH';
  componentsAr: string[];
  goalMatchScore: number;
  verdictAr: string;
  coachTipsAr: string[];
  engine: string;
}

function normalizeImageFileToJpeg(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl || typeof Image === 'undefined') {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const w = img.naturalWidth || img.width || 640;
          const h = img.naturalHeight || img.height || 480;
          const scale = Math.min(1, 640 / Math.max(w, h));
          const outW = Math.max(64, Math.round(w * scale));
          const outH = Math.max(64, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = outW;
          canvas.height = outH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, outW, outH);
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export function TraineeMealPhotoAiSection({
  memberId,
  gender = 'MALE',
  existingBiometrics,
}: {
  memberId: string;
  gender?: 'MALE' | 'FEMALE';
  existingBiometrics?: TraineeBiometricProfile;
}) {
  const { locale, isAiAllowed, showToast } = usePlatformStore();
  const isAr = locale === 'ar';
  const { bio, updateBio } = useResolvedMemberBiometrics(memberId, existingBiometrics);
  const targets = computeProfileTargets(bio, gender);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [lastVisionEmbedding, setLastVisionEmbedding] = useState<number[] | null>(null);
  const [mealHint, setMealHint] = useState<string>('');
  const [portionGrams, setPortionGrams] = useState<number>(380);
  const [cookingStyle, setCookingStyle] = useState<'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH'>('HOMESTYLE');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisStepAr, setAnalysisStepAr] = useState<string>('');
  const [result, setResult] = useState<MealAnalysisResponse | null>(null);

  const stopLiveCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (isAiAllowed) {
      void preloadClientMealVision();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isAiAllowed]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  const startLiveCamera = async (preferredFacing: 'environment' | 'user' = cameraFacing) => {
    setCameraError(null);
    stopLiveCamera();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        isAr
          ? 'متصفحك الحالي لا يدعم البث المباشر للكاميرا — يمكنك رفع صورة الوجبة من الزر بالأسفل.'
          : 'Live camera is not supported on this browser — please upload a meal photo below.',
      );
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: preferredFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      setCameraFacing(preferredFacing);
      setCameraActive(true);
    } catch {
      setCameraError(
        isAr
          ? 'يرجى السماح بصلاحية الكاميرا في المتصفح لتصوير الوجبة مباشرة، أو اختر صورة وجبتك من الجهاز.'
          : 'Please allow camera access in your browser, or choose a meal photo from your device.',
      );
    }
  };

  const consumedTodayKcal = (bio.scannedMealsToday || []).reduce((s, m) => s + m.calories, 0);
  const consumedTodayProtein = (bio.scannedMealsToday || []).reduce((s, m) => s + m.proteinG, 0);

  if (!isAiAllowed) {
    return (
      <div className="rounded-3xl border-2 border-amber-500/40 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 text-center text-white shadow-xl">
        <Crown className="mx-auto h-12 w-12 text-amber-400" />
        <h3 className="mt-3 text-xl font-black">
          {isAr
            ? '📸 كاميرا تحليل الوجبات بالذكاء الاصطناعي (متاحة في باقة Pro + AI)'
            : '📸 AI Meal Photo Vision (Available in Pro + AI)'}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-300">
          {isAr
            ? 'هذه الميزة حصرية للأندية المشتركة في باقة النمو الاحترافي (Pro + AI — 1,950 ج.م/شهر) وباقة النخبة (Enterprise).'
            : 'Available exclusively on Pro + AI and Enterprise club plans.'}
        </p>
      </div>
    );
  }

  const runAutonomousMealAnalysis = async (params: {
    img: string;
    existingEmbedding?: number[] | null;
    dishOverride?: string;
    gramsOverride?: number;
    cookOverride?: 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH';
    hintOverride?: string;
  }) => {
    setAnalyzing(true);
    setAnalysisStepAr(
      isAr
        ? '🔍 الذكاء الاصطناعي يفحص الصورة بصرياً للتأكد من الوجبة وتحديد مكوناتها...'
        : '🔍 AI Vision is inspecting your photo and identifying ingredients...',
    );

    try {
      const embedding =
        params.existingEmbedding !== undefined
          ? params.existingEmbedding
          : await extractClientMealVisionEmbedding(params.img);

      setLastVisionEmbedding(embedding);
      setAnalysisStepAr(
        isAr
          ? '⚖️ جاري حساب السعرات والماكروز ومقارنتها بوزنك وساعتك الذكية...'
          : '⚖️ Computing exact macros and matching against your biometric profile...',
      );

      const resp = await fetch('/api/ai/analyze-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: params.img,
          mimeType: 'image/jpeg',
          visionEmbedding: embedding,
          dishKey: params.dishOverride || '',
          mealHint: params.hintOverride ?? '',
          portionGrams: params.gramsOverride || 0,
          cookingStyle: params.cookOverride || '',
          profile: {
            weightKg: bio.weightKg,
            targetWeightKg: bio.targetWeightKg,
            heightCm: bio.heightCm,
            age: bio.age,
            gender,
            activityLevel: bio.activityLevel,
            goal: bio.goal,
            sleepHours: bio.sleepHours || 7.5,
            waterMl: bio.waterMl,
            waterTargetMl: targets.waterTargetMl,
            consumedKcalToday: consumedTodayKcal,
          },
        }),
      });
      const json = await resp.json();
      if (json.success) {
        setResult(json);
        if (json.isFood && json.portionGrams > 0) {
          setPortionGrams(json.portionGrams);
        }
        if (json.isFood && json.cookingStyle) {
          setCookingStyle(json.cookingStyle);
        }
      }
    } catch {
      showToast(isAr ? 'تعذر تحليل الصورة حالياً، حاول مرة أخرى' : 'Could not analyze image');
    } finally {
      setAnalyzing(false);
      setAnalysisStepAr('');
    }
  };

  const handleCaptureFromLiveVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const scale = Math.min(1, 640 / Math.max(vw, vh));
    const outW = Math.max(120, Math.round(vw * scale));
    const outH = Math.max(120, Math.round(vh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, outW, outH);
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.88);

    stopLiveCamera();
    setPhotoPreview(jpegDataUrl);
    setResult(null);
    setMealHint('');
    void runAutonomousMealAnalysis({ img: jpegDataUrl });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    stopLiveCamera();
    const normalizedJpeg = await normalizeImageFileToJpeg(file);
    if (!normalizedJpeg) return;
    setPhotoPreview(normalizedJpeg);
    setResult(null);
    setMealHint('');
    void runAutonomousMealAnalysis({ img: normalizedJpeg });
  };

  const handleLogMealToDiary = () => {
    if (!result || !result.isFood) return;
    const newEntry: ScannedMealLogItem = {
      id: `meal-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      dishNameAr: result.dishNameAr,
      dishNameEn: result.dishNameEn,
      portionGrams: result.portionGrams,
      calories: result.calories,
      proteinG: result.proteinG,
      carbsG: result.carbsG,
      fatsG: result.fatsG,
      fiberG: result.fiberG,
      verdictAr: result.verdictAr,
    };
    updateBio({
      scannedMealsToday: [newEntry, ...(bio.scannedMealsToday || [])],
    });
    showToast(
      isAr
        ? `✅ تم تسجيل "${result.dishNameAr}" (${result.calories} سعرة) في يومياتك!`
        : `✅ Logged "${result.dishNameEn}" (${result.calories} kcal)!`,
    );
  };

  return (
    <div data-testid="trainee-meal-photo-ai-section" className="space-y-6 pb-8">
      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-purple-500/30 bg-gradient-to-r from-slate-950 via-purple-950/40 to-slate-950 p-5 text-white sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-bold text-purple-300">
            {isAr ? 'هدفك الشخصي المسجل' : 'Your Active Goal'}
          </p>
          <p className="mt-1 text-sm font-black">
            {bio.goal === 'CUT'
              ? isAr
                ? `🔥 تخسيس (${bio.weightKg} ← ${bio.targetWeightKg} كجم)`
                : `🔥 Cut (${bio.weightKg} → ${bio.targetWeightKg} kg)`
              : bio.goal === 'BULK'
                ? isAr
                  ? `💪 تضخيم (${bio.weightKg} ← ${bio.targetWeightKg} كجم)`
                  : `💪 Bulk (${bio.weightKg} → ${bio.targetWeightKg} kg)`
                : isAr
                  ? '⚡ تنشيف وبناء عضل صافي'
                  : '⚡ Body Recomp'}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-amber-300">
            {isAr ? 'السعرات المستهلكة اليوم / الهدف' : 'Calories Consumed / Target'}
          </p>
          <p className="mt-1 font-mono text-lg font-black">
            {consumedTodayKcal} <span className="text-xs text-slate-400">/ {targets.targetKcal} kcal</span>
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-emerald-300">
            {isAr ? 'البروتين / النوم والمياه' : 'Protein & Wearable Context'}
          </p>
          <p className="mt-1 font-mono text-sm font-black text-emerald-300">
            {consumedTodayProtein}/{targets.targetProteinG}g P • 😴 {bio.sleepHours}h • 💧 {bio.waterMl}ml
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: LIVE CAMERA & IMAGE CAPTURE */}
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623] lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-400">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'كاميرا الرؤية الذكية لتحليل الوجبات' : 'Live AI Meal Vision Camera'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'افتح الكاميرا وصوّر طبقك — الذكاء الاصطناعي يتعرف على الأكل وحده تلقائياً'
                  : 'Open live camera & snap your plate — AI recognizes your food automatically'}
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          {/* LIVE CAMERA STREAM VIEWPORT */}
          {cameraActive ? (
            <div
              data-testid="live-camera-viewport"
              className="relative overflow-hidden rounded-2xl border-2 border-purple-500 bg-slate-950 shadow-xl"
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-64 w-full object-cover sm:h-72"
              />
              {/* AI Scanner Framing Corners */}
              <div className="pointer-events-none absolute inset-4 rounded-xl border border-white/25">
                <span className="absolute -top-0.5 -left-0.5 h-5 w-5 rounded-tl-lg border-t-4 border-l-4 border-amber-400" />
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-tr-lg border-t-4 border-r-4 border-amber-400" />
                <span className="absolute -bottom-0.5 -left-0.5 h-5 w-5 rounded-bl-lg border-b-4 border-l-4 border-amber-400" />
                <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-br-lg border-b-4 border-r-4 border-amber-400" />
              </div>

              <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 text-[10px] font-black text-white backdrop-blur-md">
                  <span className="h-2 w-2 animate-ping rounded-full bg-rose-500" />
                  {isAr ? 'بث مباشر — وجّه الكاميرا للوجبة' : 'LIVE — Point at your meal'}
                </span>
                <button
                  type="button"
                  onClick={stopLiveCamera}
                  className="rounded-full bg-slate-950/80 p-1.5 text-white hover:bg-rose-600"
                  title={isAr ? 'إغلاق الكاميرا' : 'Close camera'}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 bg-slate-950/95 p-3">
                <button
                  type="button"
                  onClick={() =>
                    void startLiveCamera(cameraFacing === 'environment' ? 'user' : 'environment')
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-[11px] font-bold text-slate-200 hover:bg-slate-800"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-amber-400" />
                  <span>{isAr ? 'تبديل العدسة' : 'Flip'}</span>
                </button>

                <button
                  type="button"
                  data-testid="capture-live-meal-btn"
                  onClick={handleCaptureFromLiveVideo}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-2.5 text-xs font-black text-slate-950 shadow-lg transition hover:brightness-110"
                >
                  <Camera className="h-4 w-4" />
                  <span>{isAr ? '📸 التقط وحلّل الوجبة فوراً' : '📸 Capture & Analyze Now'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {photoPreview ? (
                <div className="relative overflow-hidden rounded-2xl border border-purple-500/40 bg-slate-950">
                  <img
                    src={photoPreview}
                    alt="Captured meal"
                    className="h-52 w-full object-cover"
                  />
                  {analyzing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 p-4 text-center text-white backdrop-blur-xs">
                      <Sparkles className="h-8 w-8 animate-spin text-amber-400" />
                      <p className="mt-2 text-xs font-black">{analysisStepAr}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  onClick={() => void startLiveCamera('environment')}
                  className="cursor-pointer rounded-2xl border-2 border-dashed border-purple-400/50 bg-purple-500/5 p-6 text-center transition hover:border-purple-500 hover:bg-purple-500/10"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-lg">
                    <Camera className="h-7 w-7" />
                  </div>
                  <p className="mt-3 text-sm font-black text-slate-900 dark:text-white">
                    {isAr ? 'اضغط لفتح الكاميرا وتصوير طبقك مباشرة' : 'Tap to Open Live Camera & Snap Your Plate'}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {isAr
                      ? 'لا حاجة لاختيار اسم الوجبة يدوياً — الذكاء الاصطناعي سيتعرف على الأكل ومكوناته تلقائياً من الصورة!'
                      : 'No manual dropdown needed — AI visually detects your dish and macros on its own!'}
                  </p>
                </div>
              )}

              {cameraError && (
                <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs font-bold text-amber-800 dark:text-amber-200">
                  {cameraError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="open-live-camera-btn"
                  onClick={() => void startLiveCamera('environment')}
                  disabled={analyzing}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500 px-4 py-3 text-xs font-black text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>{isAr ? '📷 افتح الكاميرا الآن' : '📷 Open Live Camera'}</span>
                </button>

                <button
                  type="button"
                  data-testid="upload-meal-gallery-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={analyzing}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-black text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 disabled:opacity-60"
                >
                  <ImageIcon className="h-4 w-4 shrink-0 text-purple-500" />
                  <span>{isAr ? '🖼️ صورة من الجهاز' : '🖼️ From Gallery'}</span>
                </button>
              </div>
            </div>
          )}

          {/* OPTIONAL POST-RECOGNITION PORTION REFINEMENT (ONLY SHOWN AFTER REAL FOOD IS VERIFIED!) */}
          {result && result.isFood && photoPreview && !analyzing && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-[11px] font-black text-slate-700 dark:text-slate-200">
                {isAr
                  ? '⚖️ ضبط حجم حصتك الفعلي أو طريقة الطهي (اختياري بعد التعرف التلقائي):'
                  : '⚖️ Refine Portion Size or Cooking Method (Optional):'}
              </p>

              <div>
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-slate-600 dark:text-slate-300">
                    {isAr ? 'وزن الطبق التقريبي:' : 'Portion Weight:'}
                  </span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">{portionGrams} g</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={850}
                  step={25}
                  value={portionGrams}
                  onChange={(e) => setPortionGrams(Number(e.target.value))}
                  className="mt-1.5 w-full accent-amber-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'GRILLED_LIGHT' as const, ar: '🔥 مشوي / دايت', en: 'Grilled' },
                  { id: 'HOMESTYLE' as const, ar: '🍲 طبخ بيتي', en: 'Homestyle' },
                  { id: 'FRIED_RICH' as const, ar: '🍟 مقلي / دسم', en: 'Fried / Rich' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCookingStyle(c.id)}
                    className={`rounded-xl py-1.5 text-[11px] font-black transition ${
                      cookingStyle === c.id
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {isAr ? c.ar : c.en}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={mealHint}
                onChange={(e) => setMealHint(e.target.value)}
                placeholder={
                  isAr
                    ? 'ملاحظة إضافية للكوتش (مثال: بدون جلد / بنصف ملعقة زيت)'
                    : 'Optional note (e.g. skinless, no added oil)'
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              <button
                type="button"
                data-testid="recalculate-portion-btn"
                onClick={() =>
                  void runAutonomousMealAnalysis({
                    img: photoPreview,
                    existingEmbedding: lastVisionEmbedding,
                    dishOverride: result.dishKey || '',
                    gramsOverride: portionGrams,
                    cookOverride: cookingStyle,
                    hintOverride: mealHint,
                  })
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-black text-white transition hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{isAr ? 'تحديث الماكروز على الحصة المعدلة' : 'Update Macros for Adjusted Portion'}</span>
              </button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: AUTONOMOUS AI RESULT OR NON-FOOD REJECTION */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623] lg:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center space-y-3 p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-purple-500/15 text-purple-500">
                <Utensils className="h-8 w-8" />
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white">
                {isAr
                  ? 'صوّر وجبتك وسيتعرف عليها الذكاء الاصطناعي تلقائياً'
                  : 'Snap Your Meal for Instant Autonomous Recognition'}
              </h4>
              <p className="max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'بمجرد التقاط صورة الطبق بالكاميرا، يفحص نموذج الرؤية الذكي مكونات الأكل ويحسب السعرات والبروتين والكارب والدهون ويقدم نصيحة مخصصة لوزنك ونومك ومياهك.'
                  : 'Once you snap your plate, AI Vision identifies the dish, calculates macros, and coaches you based on your weight, sleep, and hydration.'}
              </p>
            </div>
          ) : !result.isFood ? (
            <div
              data-testid="meal-ai-non-food-alert"
              className="flex h-full min-h-[300px] flex-col items-center justify-center space-y-4 rounded-2xl border-2 border-rose-500/40 bg-rose-500/5 p-6 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-9 w-9" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-[11px] font-black text-rose-700 dark:text-rose-300">
                  {isAr ? '🛡️ فحص الرؤية البصرية الذكي' : '🛡️ AI Vision Verification'}
                </span>
                <h4 className="mt-2 text-lg font-black text-slate-900 dark:text-white">
                  {isAr
                    ? '⚠️ هذه الصورة لا تحتوي على وجبة طعام!'
                    : '⚠️ No Edible Meal Detected in This Image!'}
                </h4>
                <p className="mx-auto mt-2 max-w-md text-xs font-bold leading-relaxed text-rose-800 dark:text-rose-200">
                  {result.nonFoodReasonAr ||
                    (isAr
                      ? 'لم يكتشف الذكاء الاصطناعي أي طبق طعام أو مشروب في هذه الصورة.'
                      : 'AI Vision did not detect any food or beverage in this photo.')}
                </p>
                <p className="mx-auto mt-2 max-w-md text-[11px] text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'لضمان دقة سعراتك اليومية 100%، يرفض النظام حساب سعرات لأي صور أشخاص أو شاشات أو نصوص. افتح الكاميرا ووجّهها نحو طبق الطعام مباشرة.'
                    : 'To keep your calorie diary 100% accurate, non-food photos are rejected automatically.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void startLiveCamera('environment')}
                className="inline-flex items-center gap-2 rounded-2xl bg-purple-600 px-5 py-3 text-xs font-black text-white shadow-lg transition hover:bg-purple-500"
              >
                <Camera className="h-4 w-4" />
                <span>{isAr ? '📷 افتح الكاميرا وصوّر وجبة حقيقية' : '📷 Open Camera & Snap Real Meal'}</span>
              </button>
            </div>
          ) : (
            <div data-testid="meal-ai-result-card" className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-black text-purple-700 dark:text-purple-300">
                      <Bot className="h-3 w-3" />
                      {result.engine === 'GEMINI_VISION_PRO' || result.engine === 'MULTIMODAL_VISION_PRO'
                        ? 'Multimodal AI Vision Pro'
                        : 'MobileCLIP Neural Vision + USDA'}
                    </span>
                    {result.confidencePct ? (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                        {isAr
                          ? `تعرّف بصري تلقائي ${result.confidencePct}%`
                          : `${result.confidencePct}% Visual Match`}
                      </span>
                    ) : null}
                  </div>
                  <h4 className="mt-1.5 text-lg font-black text-slate-900 dark:text-white">
                    {isAr ? result.dishNameAr : result.dishNameEn}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {isAr ? `وزن الحصة المقدّر: ${result.portionGrams} جم` : `Estimated Portion: ${result.portionGrams}g`} • GI: {result.glycemicIndex}
                  </p>
                  {result.componentsAr && result.componentsAr.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {result.componentsAr.map((comp, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        >
                          ✓ {comp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-center">
                  <span className="block font-mono text-xl font-black text-emerald-700 dark:text-emerald-300">
                    {result.goalMatchScore}%
                  </span>
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400">
                    {isAr ? 'توافق مع هدفك' : 'Goal Fit'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-5">
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">{isAr ? 'السعرات' : 'Calories'}</span>
                  <p className="mt-1 font-mono text-xl font-black text-slate-900 dark:text-white">{result.calories}</p>
                  <span className="text-[10px] text-slate-500">kcal</span>
                </div>
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300">{isAr ? 'البروتين' : 'Protein'}</span>
                  <p className="mt-1 font-mono text-xl font-black text-emerald-700 dark:text-emerald-300">{result.proteinG}g</p>
                  <span className="text-[10px] text-slate-500">{result.proteinG * 4} kcal</span>
                </div>
                <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-3">
                  <span className="text-[10px] font-bold text-sky-800 dark:text-sky-300">{isAr ? 'الكارب' : 'Carbs'}</span>
                  <p className="mt-1 font-mono text-xl font-black text-sky-700 dark:text-sky-300">{result.carbsG}g</p>
                  <span className="text-[10px] text-slate-500">{result.carbsG * 4} kcal</span>
                </div>
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3">
                  <span className="text-[10px] font-bold text-rose-800 dark:text-rose-300">{isAr ? 'الدهون' : 'Fats'}</span>
                  <p className="mt-1 font-mono text-xl font-black text-rose-700 dark:text-rose-300">{result.fatsG}g</p>
                  <span className="text-[10px] text-slate-500">{result.fatsG * 9} kcal</span>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{isAr ? 'الألياف' : 'Fiber'}</span>
                  <p className="mt-1 font-mono text-xl font-black text-slate-900 dark:text-white">{result.fiberG}g</p>
                  <span className="text-[10px] text-slate-500">{isAr ? 'مشبعة' : 'Satiety'}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-bold leading-relaxed text-slate-900 dark:text-emerald-100">
                {result.verdictAr}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-black text-slate-900 dark:text-white">
                  {isAr ? '🧠 نصائح الكوتش حسب وزنك وساعتك الذكية:' : '🧠 Personalized Coaching:'}
                </p>
                {result.coachTipsAr.map((tip, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                  >
                    {tip}
                  </div>
                ))}
              </div>

              <button
                type="button"
                data-testid="log-scanned-meal-btn"
                onClick={handleLogMealToDiary}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-xs font-black text-white shadow-md transition hover:bg-emerald-500"
              >
                <Plus className="h-4 w-4" />
                <span>{isAr ? '+ سجل هذه الوجبة في سعراتي اليومية' : '+ Log Meal to Today’s Diary'}</span>
              </button>
            </div>
          )}

          {bio.scannedMealsToday && bio.scannedMealsToday.length > 0 && (
            <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <p className="text-xs font-black text-slate-900 dark:text-white">
                  {isAr ? `📋 وجباتك المسجلة اليوم (${bio.scannedMealsToday.length})` : `📋 Meals Logged Today (${bio.scannedMealsToday.length})`}
                </p>
                <button
                  type="button"
                  onClick={() => updateBio({ scannedMealsToday: [] })}
                  className="text-[11px] font-bold text-rose-500 hover:underline"
                >
                  {isAr ? 'مسح سجل اليوم' : 'Clear Today'}
                </button>
              </div>
              {bio.scannedMealsToday.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{isAr ? m.dishNameAr : m.dishNameEn}</p>
                    <p className="text-[10px] text-slate-500">
                      {m.timestamp} • {m.portionGrams}g • P: {m.proteinG}g / C: {m.carbsG}g / F: {m.fatsG}g
                    </p>
                  </div>
                  <span className="font-mono font-black text-amber-600 dark:text-amber-400">{m.calories} kcal</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
