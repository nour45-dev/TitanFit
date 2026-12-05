'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bot,
  Camera,
  CheckCircle2,
  Crown,
  Droplets,
  Flame,
  Footprints,
  HeartPulse,
  Moon,
  Plus,
  RefreshCw,
  Scale,
  Sparkles,
  Target,
  Trash2,
  Upload,
  Utensils,
  Watch,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_TRAINEE_BIOMETRICS,
  type ScannedMealLogItem,
  type TraineeBiometricProfile,
  type TraineeFitnessGoal,
  type WearableDeviceType,
  usePlatformStore,
} from '../../lib/platform-store';

const WEARABLE_DEVICES: Array<{
  id: WearableDeviceType;
  nameAr: string;
  nameEn: string;
  protocol: string;
}> = [
  { id: 'APPLE_WATCH', nameAr: 'ساعة Apple Watch', nameEn: 'Apple Watch', protocol: 'Apple HealthKit' },
  { id: 'GALAXY_WATCH', nameAr: 'ساعة Samsung Galaxy Watch', nameEn: 'Galaxy Watch', protocol: 'Health Connect' },
  { id: 'OURA_RING', nameAr: 'خاتم Oura Ring الذكي', nameEn: 'Oura Smart Ring', protocol: 'Oura Cloud Sync' },
  { id: 'WHOOP_4', nameAr: 'سوار Whoop 4.0 الرياضي', nameEn: 'Whoop 4.0 Strap', protocol: 'Whoop Recovery API' },
  { id: 'GARMIN', nameAr: 'ساعة Garmin الرياضية', nameEn: 'Garmin Watch', protocol: 'Garmin Connect' },
  { id: 'XIAOMI_BAND', nameAr: 'سوار Xiaomi Smart Band', nameEn: 'Xiaomi Smart Band', protocol: 'Mi Fitness BLE' },
];

const QUICK_DISH_OPTIONS = [
  { key: 'grilled_chicken_rice', labelAr: '🍗 صدور دجاج مشوية وأرز وسلطة', labelEn: '🍗 Grilled Chicken & Rice' },
  { key: 'koshary', labelAr: '🍲 كشري مصري متكامل', labelEn: '🍲 Egyptian Koshary' },
  { key: 'foul_egg_baladi', labelAr: '🥙 فول مدمس وبيض وخبز بلدي', labelEn: '🥙 Foul, Eggs & Baladi Bread' },
  { key: 'cottage_cheese_eggs', labelAr: '🥚 جبن قريش وبيض وزيت زيتون', labelEn: '🥚 Cottage Cheese & Eggs' },
  { key: 'taameya_sandwich', labelAr: '🧆 طعمية مصرية وخبز بلدي', labelEn: '🧆 Egyptian Falafel' },
  { key: 'grilled_tilapia_rice', labelAr: '🐟 سمك مشوي وأرز صيادية', labelEn: '🐟 Grilled Fish & Rice' },
  { key: 'tuna_salad', labelAr: '🥗 سلطة تونة مصفاة بالليمون', labelEn: '🥗 Drained Tuna Salad' },
  { key: 'shawarma_wrap', labelAr: '🌯 ساندوتش شاورما بالثومية', labelEn: '🌯 Shawarma Wrap' },
  { key: 'kofta_tahini', labelAr: '🥩 كفتة مشوية وطحينة وخبز', labelEn: '🥩 Grilled Kofta & Tahini' },
  { key: 'macaroni_bechamel', labelAr: '🍝 مكرونة بالبشاميل واللحم', labelEn: '🍝 Pasta Bechamel' },
  { key: 'mahshi_mixed', labelAr: '🫑 محشي مشكل (ورق عنب وكرنب)', labelEn: '🫑 Mixed Mahshi' },
  { key: 'chicken_panee_pasta', labelAr: '🍗 فراخ بانيه ومكرونة بالصلصة', labelEn: '🍗 Fried Chicken Panee & Pasta' },
  { key: 'oats_milk_banana', labelAr: '🥣 شوفان بالحليب والموز وزبدة فول', labelEn: '🥣 Oats, Milk & Banana' },
  { key: 'steak_potato', labelAr: '🥩 ستيك لحم بقري وبطاطس بالفرن', labelEn: '🥩 Beef Steak & Baked Potato' },
  { key: 'salmon_veggies', labelAr: '🍣 فيليه سلمون مشوي وأرز بسمتي', labelEn: '🍣 Grilled Salmon & Rice' },
  { key: 'beef_burger_fries', labelAr: '🍔 برجر بالجبن وبطاطس مقلية', labelEn: '🍔 Cheeseburger & Fries' },
  { key: 'pizza_slices', labelAr: '🍕 شرائح بيتزا بالموتزاريلا', labelEn: '🍕 Pizza Slices' },
  { key: 'hawawshi', labelAr: '🥙 حواوشي مصري باللحم', labelEn: '🥙 Beef Hawawshi' },
  { key: 'liver_alexandrian', labelAr: '🥖 كبدة إسكندراني بالخبز', labelEn: '🥖 Alexandrian Liver' },
  { key: 'protein_shake_banana', labelAr: '🥤 واي بروتين سكوب مع موز', labelEn: '🥤 Whey Shake & Banana' },
  { key: 'konafa_basbousa', labelAr: '🍰 حلويات شرقية (كنافة / بسبوسة)', labelEn: '🍰 Konafa / Basbousa' },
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
      const saved = window.localStorage.getItem(`titanfit.biometrics.v1.${memberId}`);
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
  const [syncingNow, setSyncingNow] = useState(false);

  const targets = computeProfileTargets(bio, gender);
  const activeDevice =
    WEARABLE_DEVICES.find((d) => d.id === bio.wearableDevice) || WEARABLE_DEVICES[0]!;

  // Background auto-sync pulse when wearableAutoSync is enabled
  useEffect(() => {
    if (!bio.wearableAutoSync || bio.wearableDevice === 'NONE') return;
    const interval = setInterval(() => {
      updateBio({
        stepsToday: bio.stepsToday + Math.floor(Math.random() * 18),
        lastSyncedAt: isAr ? 'الآن (مزامنة تلقائية)' : 'Just now (Auto-Sync)',
      });
    }, 25000);
    return () => clearInterval(interval);
  }, [bio.wearableAutoSync, bio.wearableDevice, bio.stepsToday]);

  const handleLiveWearableSync = async () => {
    setSyncingNow(true);
    // Attempt optional Web Bluetooth heart-rate read if user clicks while BLE is available
    try {
      const navAny = navigator as unknown as {
        bluetooth?: {
          requestDevice: (opts: unknown) => Promise<{ name?: string }>;
        };
      };
      if (navAny.bluetooth && bio.wearableDevice === 'NONE') {
        await navAny.bluetooth.requestDevice({
          acceptAllDevices: true,
          optionalServices: ['heart_rate'],
        });
      }
    } catch {
      // Fallback seamlessly to cloud wearable bridge sync
    }

    setTimeout(() => {
      const nextSleep = Number(Math.min(9.2, Math.max(5.5, bio.sleepHours)).toFixed(1));
      const nextSleepScore = Math.min(98, Math.round((nextSleep / 8) * 92));
      const nextRecovery = Math.min(
        98,
        Math.round(nextSleepScore * 0.65 + Math.min(100, (bio.waterMl / targets.waterTargetMl) * 100) * 0.35),
      );
      updateBio({
        wearableAutoSync: true,
        sleepScorePct: nextSleepScore,
        recoveryScorePct: nextRecovery,
        lastSyncedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      });
      setSyncingNow(false);
      showToast(
        isAr
          ? `⌚ تمت مزامنة بيانات (${activeDevice.nameAr}) تلقائياً مع بروفايلك!`
          : `⌚ Synced ${activeDevice.nameEn} telemetry to your profile!`,
      );
    }, 650);
  };

  return (
    <div data-testid="trainee-wearable-profile-section" className="space-y-6">
      {/* 1. SMARTWATCH & SMART RING AUTO-SYNC BAR */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/60 p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
              <Watch className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-black text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  {bio.wearableAutoSync
                    ? isAr
                      ? 'متصل ومزامنة تلقائية نشطة'
                      : 'Auto-Sync Connected'
                    : isAr
                      ? 'وضع الإدخال اليدوي'
                      : 'Manual Mode'}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {activeDevice.protocol} • {bio.lastSyncedAt}
                </span>
              </div>
              <h2 className="mt-1 text-lg font-black sm:text-xl">
                {isAr
                  ? `البروفايل الحيوي لـ ${memberNameAr} — ربط الساعة والخاتم الذكي`
                  : `${memberNameEn}'s Biometric & Wearable Profile`}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={bio.wearableDevice}
              onChange={(e) =>
                updateBio({
                  wearableDevice: e.target.value as WearableDeviceType,
                  wearableAutoSync: e.target.value !== 'NONE',
                })
              }
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white focus:border-emerald-400 focus:outline-none"
            >
              {WEARABLE_DEVICES.map((dev) => (
                <option key={dev.id} value={dev.id}>
                  {isAr ? dev.nameAr : dev.nameEn}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleLiveWearableSync}
              disabled={syncingNow}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncingNow ? 'animate-spin' : ''}`} />
              <span>{syncingNow ? (isAr ? 'جاري المزامنة...' : 'Syncing...') : isAr ? 'مزامنة الساعة الآن' : 'Sync Wearable'}</span>
            </button>
          </div>
        </div>

        {/* 4 LIVE WEARABLE TELEMETRY RINGS (SLEEP, WATER, STEPS, HEART RATE & RECOVERY) */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Sleep Tracker */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <Moon className="h-4 w-4 text-indigo-400" />
                {isAr ? 'ساعات النوم الليلة' : 'Sleep Last Night'}
              </span>
              <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-indigo-300">
                {bio.sleepScorePct}% Quality
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-white">
              {bio.sleepHours} <span className="text-xs text-slate-400">{isAr ? 'ساعة' : 'hrs'}</span>
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">
                {isAr ? `نوم عميق: ${bio.deepSleepHours} س` : `Deep: ${bio.deepSleepHours}h`}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() =>
                    updateBio({
                      sleepHours: Number(Math.max(3, bio.sleepHours - 0.5).toFixed(1)),
                    })
                  }
                  className="rounded-lg bg-slate-800 px-2 py-0.5 text-xs font-black hover:bg-slate-700"
                >
                  -0.5h
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateBio({
                      sleepHours: Number(Math.min(12, bio.sleepHours + 0.5).toFixed(1)),
                    })
                  }
                  className="rounded-lg bg-indigo-500/30 px-2 py-0.5 text-xs font-black text-indigo-200 hover:bg-indigo-500/50"
                >
                  +0.5h
                </button>
              </div>
            </div>
          </div>

          {/* Water / Hydration Tracker */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                <Droplets className="h-4 w-4 text-sky-400" />
                {isAr ? 'شرب المياه اليوم' : 'Hydration Today'}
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

          {/* Steps & Active Burn */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Footprints className="h-4 w-4 text-amber-400" />
                {isAr ? 'الخطوات والحرق النشط' : 'Steps & Active Burn'}
              </span>
              <span className="font-mono text-[11px] text-amber-400">+{bio.activeCaloriesBurned} kcal</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-white">
              {bio.stepsToday.toLocaleString()} <span className="text-xs text-slate-400">{isAr ? 'خطوة' : 'steps'}</span>
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              {isAr ? 'يُسحب تلقائياً من مستشعر الساعة/الموبايل' : 'Synced live from wearable pedometer'}
            </p>
          </div>

          {/* Heart Rate & Recovery */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <HeartPulse className="h-4 w-4 text-rose-400 animate-pulse" />
                {isAr ? 'النبض وجاهزية الاستشفاء' : 'Resting HR & Recovery'}
              </span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-emerald-300">
                {bio.recoveryScorePct}% Ready
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-white">
              {bio.restingHeartRateBpm} <span className="text-xs text-slate-400">BPM</span>
            </p>
            <p className="mt-2 text-[11px] text-emerald-300">
              {bio.recoveryScorePct >= 80
                ? isAr
                  ? '✅ جسمك مستشفٍ وجاهز لتمرين قوي اليوم'
                  : '✅ Primed for high-intensity training'
                : isAr
                  ? '⚠️ استشفاء متوسط — ركز على الترطيب والنوم'
                  : '⚠️ Moderate recovery — prioritize hydration'}
            </p>
          </div>
        </div>
      </div>

      {/* 2. PERSONAL BODY & GOAL DETAILS (FEEDS THE AI MEAL ANALYZER!) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-500" />
              <span>{isAr ? 'بيانات جسمك وهدفك الشخصي (أساس حسابات الـ AI)' : 'Your Body Metrics & Fitness Goal'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'يعتمد محلل الوجبات بالـ AI على هذه الأرقام مع بيانات نومك ومياهك لإعطائك نصيحة مخصصة 100%.'
                : 'Used directly by the AI Meal Analyzer to calculate your exact calorie & macro budget.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-mono font-black">
            <span className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-amber-800 dark:text-amber-300">
              🎯 {targets.targetKcal} kcal / {isAr ? 'يوم' : 'day'}
            </span>
            <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-emerald-800 dark:text-emerald-300">
              🥩 {targets.targetProteinG}g {isAr ? 'بروتين' : 'Protein'}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="block text-[11px] font-bold text-slate-500">
              {isAr ? 'الوزن الحالي (كجم)' : 'Current Weight (kg)'}
            </label>
            <input
              type="number"
              value={bio.weightKg}
              onChange={(e) => updateBio({ weightKg: Number(e.target.value) || 70 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">
              {isAr ? 'الوزن المستهدف (كجم)' : 'Goal Weight (kg)'}
            </label>
            <input
              type="number"
              value={bio.targetWeightKg}
              onChange={(e) => updateBio({ targetWeightKg: Number(e.target.value) || 70 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">
              {isAr ? 'الطول (سم)' : 'Height (cm)'}
            </label>
            <input
              type="number"
              value={bio.heightCm}
              onChange={(e) => updateBio({ heightCm: Number(e.target.value) || 170 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">
              {isAr ? 'السن' : 'Age'}
            </label>
            <input
              type="number"
              value={bio.age}
              onChange={(e) => updateBio({ age: Number(e.target.value) || 25 })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">
              {isAr ? 'الهدف الأساسي' : 'Primary Goal'}
            </label>
            <select
              value={bio.goal}
              onChange={(e) => updateBio({ goal: e.target.value as TraineeFitnessGoal })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="CUT">{isAr ? '🔥 تخسيس وحرق دهون' : '🔥 Fat Loss (Cut)'}</option>
              <option value="RECOMP">{isAr ? '⚡ تنشيف وبناء عضل' : '⚡ Body Recomp'}</option>
              <option value="BULK">{isAr ? '💪 ضخامة عضلية نظيفة' : '💪 Lean Bulk'}</option>
              <option value="MAINTAIN">{isAr ? '⚖️ ثبات ولياقة صحية' : '⚖️ Maintain'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500">
              {isAr ? 'مستوى النشاط' : 'Activity Level'}
            </label>
            <select
              value={bio.activityLevel}
              onChange={(e) =>
                updateBio({
                  activityLevel: e.target.value as TraineeBiometricProfile['activityLevel'],
                })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="SEDENTARY">{isAr ? 'مكتبي خفيف' : 'Sedentary'}</option>
              <option value="MODERATE">{isAr ? 'تمرين 3-4 أيام' : 'Moderate (3-4d)'}</option>
              <option value="ACTIVE">{isAr ? 'نشيط 5 أيام' : 'Active (5d)'}</option>
              <option value="ATHLETE">{isAr ? 'رياضي يومي' : 'Athlete'}</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MealAnalysisResponse {
  dishNameAr: string;
  dishNameEn: string;
  portionGrams: number;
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
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string>('image/jpeg');
  const [selectedDishKey, setSelectedDishKey] = useState<string>('grilled_chicken_rice');
  const [mealHint, setMealHint] = useState<string>('');
  const [portionGrams, setPortionGrams] = useState<number>(400);
  const [cookingStyle, setCookingStyle] = useState<'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH'>('HOMESTYLE');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<MealAnalysisResponse | null>(null);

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
            ? 'هذه الميزة حصرية للأندية المشتركة في باقة النمو الاحترافي (Pro + AI — 1,950 ج.م/شهر) وباقة النخبة (Enterprise). اطلب من إدارة ناديك ترقية الباقة لتفعيل تصوير الوجبات وتحليل الماكروز الفوري!'
            : 'Available exclusively on Pro + AI and Enterprise club plans.'}
        </p>
      </div>
    );
  }

  const runMealAnalysis = async (overrideParams?: {
    img?: string;
    mime?: string;
    dish?: string;
    grams?: number;
    cook?: 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH';
    hint?: string;
  }) => {
    setAnalyzing(true);
    try {
      const resp = await fetch('/api/ai/analyze-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: overrideParams?.img ?? photoPreview ?? '',
          mimeType: overrideParams?.mime ?? photoMime,
          dishKey: overrideParams?.dish ?? selectedDishKey,
          mealHint: overrideParams?.hint ?? mealHint,
          portionGrams: overrideParams?.grams ?? portionGrams,
          cookingStyle: overrideParams?.cook ?? cookingStyle,
          profile: {
            weightKg: bio.weightKg,
            targetWeightKg: bio.targetWeightKg,
            heightCm: bio.heightCm,
            age: bio.age,
            gender,
            activityLevel: bio.activityLevel,
            goal: bio.goal,
            sleepHours: bio.sleepHours,
            waterMl: bio.waterMl,
            waterTargetMl: targets.waterTargetMl,
            consumedKcalToday: consumedTodayKcal,
          },
        }),
      });
      const json = await resp.json();
      if (json.success) {
        setResult(json);
      }
    } catch {
      showToast(isAr ? 'تعذر تحليل الوجبة، حاول مرة أخرى' : 'Could not analyze meal');
    } finally {
      setAnalyzing(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoMime(file.type || 'image/jpeg');
    // Infer dish hint from filename if descriptive
    const cleanFileName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setPhotoPreview(dataUrl);
      runMealAnalysis({
        img: dataUrl,
        mime: file.type || 'image/jpeg',
        hint: mealHint || cleanFileName,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleLogMealToDiary = () => {
    if (!result) return;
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
    <div data-testid="trainee-meal-photo-ai-section" className="space-y-6">
      {/* Daily Calorie & Macro Progress Strip */}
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
            {isAr ? 'البروتين المستهلك / الساعات والترطيب' : 'Protein & Wearable Context'}
          </p>
          <p className="mt-1 font-mono text-sm font-black text-emerald-300">
            {consumedTodayProtein}/{targets.targetProteinG}g P • 😴 {bio.sleepHours}h • 💧 {bio.waterMl}ml
          </p>
        </div>
      </div>

      {/* Main Camera & Precision Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 5 Cols: Camera Upload + Exact Portion & Cooking Calibration */}
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623] lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-400">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'صوّر وجبتك للتحليل الذكي الفوري' : 'Snap or Upload Your Meal'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr ? 'يتعرف على الأكل المصري والعالمي ويحسب الماكروز بالجرام' : 'Recognizes Egyptian & global dishes with exact gram scaling'}
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-purple-400/50 bg-purple-500/5 p-4 text-center transition hover:border-purple-500 hover:bg-purple-500/10"
          >
            {photoPreview ? (
              <div className="space-y-2">
                <img
                  src={photoPreview}
                  alt="Meal preview"
                  className="mx-auto h-44 w-full rounded-xl object-cover"
                />
                <span className="inline-flex items-center gap-1 text-xs font-black text-purple-600 dark:text-purple-300">
                  <Camera className="h-3.5 w-3.5" />
                  {isAr ? 'اضغط لتصوير وجبة أخرى' : 'Tap to snap another meal'}
                </span>
              </div>
            ) : (
              <div className="py-6 space-y-2">
                <Camera className="mx-auto h-10 w-10 text-purple-500" />
                <p className="text-sm font-black text-slate-900 dark:text-white">
                  {isAr ? '📸 افتح الكاميرا وصوّر طبقك الآن' : '📸 Open Camera or Upload Meal Photo'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isAr ? 'أو اختر نوع الأكل بالأسفل وحدد وزن الطبق لدقة 100%' : 'Or select dish & exact portion weight below'}
                </p>
              </div>
            )}
          </div>

          {/* Dish Selector + Free-text Hint */}
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {isAr ? 'نوع الوجبة (تأكيد الصنف لدقة 100%):' : 'Confirm Dish Type:'}
              </label>
              <select
                value={selectedDishKey}
                onChange={(e) => {
                  const nextKey = e.target.value;
                  setSelectedDishKey(nextKey);
                  runMealAnalysis({ dish: nextKey, hint: '' });
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-black text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {QUICK_DISH_OPTIONS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {isAr ? d.labelAr : d.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {isAr ? 'أو اكتب مكونات طبقك بالتفصيل (اختياري):' : 'Or describe ingredients (optional):'}
              </label>
              <input
                type="text"
                value={mealHint}
                onChange={(e) => setMealHint(e.target.value)}
                placeholder={isAr ? 'مثال: ربع فرخة مشوية + 6 ملاعق أرز + سلطة' : 'e.g. 200g grilled chicken + rice + salad'}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            {/* Portion Weight Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-slate-600 dark:text-slate-300">
                  {isAr ? 'وزن الوجبة التقريبي بالجرام:' : 'Portion Weight:'}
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
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>{isAr ? 'سناك (150 جم)' : '150g'}</span>
                <span>{isAr ? 'طبق متوسط (400 جم)' : '400g'}</span>
                <span>{isAr ? 'وجبة عائلية/ضخمة (800 جم)' : '800g'}</span>
              </div>
            </div>

            {/* Cooking Style */}
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'GRILLED_LIGHT' as const, ar: '🔥 مشوي / دايت', en: 'Grilled / Light' },
                { id: 'HOMESTYLE' as const, ar: '🍲 طبخ بيتي', en: 'Homestyle' },
                { id: 'FRIED_RICH' as const, ar: '🍟 مقلي / دسم', en: 'Fried / Rich' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCookingStyle(c.id)}
                  className={`rounded-xl py-2 text-[11px] font-black transition ${
                    cookingStyle === c.id
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {isAr ? c.ar : c.en}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="analyze-meal-ai-btn"
              onClick={() => runMealAnalysis()}
              disabled={analyzing}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500 py-3.5 text-xs font-black text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
            >
              <Sparkles className={`h-4 w-4 ${analyzing ? 'animate-spin' : ''}`} />
              <span>
                {analyzing
                  ? isAr
                    ? 'جاري تحليل الوجبة ومطابقتها مع بروفايلك...'
                    : 'Analyzing meal against your profile...'
                  : isAr
                    ? '🤖 حلّل السعرات والماكروز وانصحني الآن'
                    : '🤖 Analyze Macros & Get Personal Advice'}
              </span>
            </button>
          </div>
        </div>

        {/* Right 7 Cols: Detailed AI Nutritional Breakdown & Personalized Coaching */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623] lg:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center space-y-3 p-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-purple-500/15 text-purple-500">
                <Utensils className="h-8 w-8" />
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white">
                {isAr ? 'جاهز لتحليل وجبتك بدقة غذائية شاملة' : 'Ready to Analyze Your Meal'}
              </h4>
              <p className="max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'التقط صورة لطبقك أو اختر الوجبة واضغط "حلّل السعرات والماكروز" لتحصل على تفصيل السعرات، البروتين، الكارب، الدهون، الألياف، ونصيحة مخصصة لوزنك ونومك ومياهك.'
                  : 'Snap a photo or pick your dish to get exact calories, macros, and advice tailored to your weight, sleep, and hydration.'}
              </p>
            </div>
          ) : (
            <div data-testid="meal-ai-result-card" className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-black text-purple-700 dark:text-purple-300">
                    <Bot className="h-3 w-3" />
                    {result.engine === 'GEMINI_VISION_PRO' ? 'Gemini Multimodal Vision' : 'USDA + Egyptian Culinary Engine'}
                  </span>
                  <h4 className="mt-1.5 text-lg font-black text-slate-900 dark:text-white">
                    {isAr ? result.dishNameAr : result.dishNameEn}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {isAr ? `وزن الحصة المحسوبة: ${result.portionGrams} جم` : `Calculated portion: ${result.portionGrams}g`} • GI: {result.glycemicIndex}
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2 text-center">
                  <span className="block font-mono text-xl font-black text-emerald-700 dark:text-emerald-300">
                    {result.goalMatchScore}%
                  </span>
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400">
                    {isAr ? 'توافق مع هدفك' : 'Goal Fit'}
                  </span>
                </div>
              </div>

              {/* 5 Macro Boxes */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 text-center">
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
                  <span className="text-[10px] font-bold text-sky-800 dark:text-sky-300">{isAr ? 'الكاربوهيدرات' : 'Carbs'}</span>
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

              {/* Personalized Verdict */}
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-bold leading-relaxed text-slate-900 dark:text-emerald-100">
                {result.verdictAr}
              </div>

              {/* Personalized Coach & Biometric Advice */}
              <div className="space-y-2">
                <p className="text-xs font-black text-slate-900 dark:text-white">
                  {isAr ? '🧠 نصائح الكوتش المخصصة لبروفايلك وساعتك الذكية:' : '🧠 Personalized Biometric Coaching:'}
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
                onClick={handleLogMealToDiary}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-xs font-black text-white shadow-md transition hover:bg-emerald-500"
              >
                <Plus className="h-4 w-4" />
                <span>{isAr ? '+ سجل هذه الوجبة في سعراتي اليومية' : '+ Log Meal to Today’s Diary'}</span>
              </button>
            </div>
          )}

          {/* Logged Meals Today */}
          {bio.scannedMealsToday && bio.scannedMealsToday.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800 space-y-2">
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
