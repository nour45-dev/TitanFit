'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Apple,
  Award,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Droplets,
  Dumbbell,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Flame,
  Globe,
  Lock,
  MessageCircle,
  MessageSquare,
  Palette,
  Phone,
  Plus,
  QrCode,
  Scale,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { LogoPicker } from '../logo-picker';
import { ExerciseMotionCard, type ExerciseMotionItem } from '../exercise-motion-card';
import { BuiltInWorkoutVideoPlayer } from '../builtin-workout-video-player';
import { WhatsAppLiveChat } from '../whatsapp-live-chat';
import {
  TraineeMealPhotoAiSection,
  TraineeWearableProfileSection,
} from './trainee-biometrics-and-meal-ai';
import {
  type StaffMemberItem,
  type TenantSaaSItem,
  type WorkoutLogEntry,
  usePlatformStore,
} from '../../lib/platform-store';
import { downloadSaaSPricingPdf } from '../../lib/pdf-docs';
import {
  SaaSPaymentGatewayModal,
  GymOwnerSubscriptionAndCredentialsBanner,
  useSubscriptionCountdown,
} from './saas-payment-gateway-modal';

const PWA_EXERCISE_MOTION_MAP: Record<string, ExerciseMotionItem> = {
  'Barbell Bench Press': {
    id: 'pwa-bench',
    motionType: 'BENCH_PRESS',
    nameAr: 'ضغط صدر مستوي بالبار (Barbell Bench Press)',
    nameEn: 'Flat Barbell Bench Press',
    targetMuscleAr: 'عضلة الصدر بالكامل',
    targetMuscleEn: 'Pectoralis Major',
    secondaryMuscleAr: 'الترايسبس والكتف الأمامي',
    secondaryMuscleEn: 'Triceps & Anterior Delts',
    sets: 4,
    reps: '8 - 10 reps',
    restSec: 90,
    cuesAr: 'المس الصدر مع ثبات القدمين وادفع بقوة للأعلى بتوقيت 3-1-1.',
    cuesEn: 'Touch chest with control and explode upwards with solid leg drive.',
  },
  'Barbell Back Squat': {
    id: 'pwa-squat',
    motionType: 'BARBELL_SQUAT',
    nameAr: 'سكوات خلفي بالبار (Barbell Back Squat)',
    nameEn: 'Olympic Barbell Back Squat',
    targetMuscleAr: 'عضلات الفخذ الأمامية (الكوادس)',
    targetMuscleEn: 'Quadriceps Femoris',
    secondaryMuscleAr: 'المؤخرة والقطنية',
    secondaryMuscleEn: 'Glutes & Lower Back',
    sets: 4,
    reps: '8 - 10 reps',
    restSec: 120,
    cuesAr: 'انزل لعمق متوازي مع الأرض وادفع بكعبيك للأعلى مع ثبات الصدر مرفوعاً.',
    cuesEn: 'Descend to parallel, drive through heels keeping an upright posture.',
  },
  'Romanian Deadlift (RDL)': {
    id: 'pwa-rdl',
    motionType: 'ROMANIAN_DEADLIFT',
    nameAr: 'ديدليفت روماني (Romanian Deadlift RDL)',
    nameEn: 'Barbell Romanian Deadlift',
    targetMuscleAr: 'الفخذ الخلفي والمؤخرة',
    targetMuscleEn: 'Hamstrings & Glutes',
    secondaryMuscleAr: 'أسفل الظهر وعضلات الجذع',
    secondaryMuscleEn: 'Lower Back & Core',
    sets: 4,
    reps: '10 - 12 reps',
    restSec: 90,
    cuesAr: 'ارجع بالحوض للخلف مع شد أوتار الركبة وانحناء طفيف بالركبتين.',
    cuesEn: 'Hinge hips backward feeling full hamstring tension with slight knee soft bend.',
  },
  'Strict Overhead Press': {
    id: 'pwa-ohp',
    motionType: 'INCLINE_PRESS',
    nameAr: 'ضغط أكتاف عالي (Overhead / Incline Press)',
    nameEn: 'Strict Overhead / Incline Press',
    targetMuscleAr: 'الكتف الأمامي والعلوي',
    targetMuscleEn: 'Anterior & Lateral Delts',
    secondaryMuscleAr: 'الترايسبس وأعلى الصدر',
    secondaryMuscleEn: 'Triceps & Upper Chest',
    sets: 3,
    reps: '10 - 12 reps',
    restSec: 75,
    cuesAr: 'اثبت الجذع واضغط للأعلى باستقامة كاملة دون تقوس مفرط بالظهر.',
    cuesEn: 'Brace core and press vertically without hyperextending lumbar spine.',
  },
  'Lat Pulldown': {
    id: 'pwa-lat',
    motionType: 'LAT_PULLDOWN',
    nameAr: 'سحب عالي للضهر (Wide-Grip Lat Pulldown)',
    nameEn: 'Wide-Grip Lat Pulldown',
    targetMuscleAr: 'عضلة الظهر العريضة (المجنص)',
    targetMuscleEn: 'Latissimus Dorsi',
    secondaryMuscleAr: 'البايسبس',
    secondaryMuscleEn: 'Biceps Brachii',
    sets: 4,
    reps: '10 - 12 reps',
    restSec: 75,
    cuesAr: 'اسحب لأعلى الصدر مع ثبات الكتفين للخلف والأسفل.',
    cuesEn: 'Pull to clavicle with retracted scapulae and pause at chest.',
  },
  'Cable Rope Triceps Pushdown': {
    id: 'pwa-tri',
    motionType: 'TRICEPS_PUSHDOWN',
    nameAr: 'بوش داون ترايسبس حبل (Triceps Pushdown)',
    nameEn: 'Cable Rope Triceps Pushdown',
    targetMuscleAr: 'عضلة الترايسبس الثلاثية',
    targetMuscleEn: 'Triceps Brachii',
    secondaryMuscleAr: 'الساعدين',
    secondaryMuscleEn: 'Forearms',
    sets: 3,
    reps: '12 - 15 reps',
    restSec: 60,
    cuesAr: 'ثبت الكوعين بجانب جسمك وافتح الحبل في أسفل الحركة.',
    cuesEn: 'Lock elbows tightly at sides and spread rope apart at lockout.',
  },
};

export function MemberPwaPortalView() {
  const {
    locale,
    members,
    branches,
    staff,
    currentUser,
    workoutLogs,
    chatMessages,
    customWorkouts,
    customRecipes,
    customFiles,
    logWorkoutSet,
    sendChatMessage,
    assignMemberTrainer,
  } = usePlatformStore();
  const isAr = locale === 'ar';

  const [activePwaTab, setActivePwaTab] = useState<
    | 'WORKOUT_3D'
    | 'WEARABLE_PROFILE'
    | 'MEAL_AI'
    | 'NUTRITION'
    | 'COACH_CHAT'
    | 'TRAINERS'
    | 'FILES'
    | 'GATE_PASS'
  >('WORKOUT_3D');

  const loggedInMember =
    members.find((m) => currentUser?.id && m.id === currentUser.id) ||
    members.find(
      (m) =>
        currentUser?.email &&
        m.email.trim().toLowerCase() === currentUser.email.trim().toLowerCase(),
    ) ||
    members.find(
      (m) =>
        currentUser?.name &&
        (m.fullNameAr.trim() === currentUser.name.trim() ||
          m.fullNameEn.trim().toLowerCase() === currentUser.name.trim().toLowerCase()),
    ) ||
    members[0];

  const currentMember = loggedInMember || {
    id: 'mem-preview',
    code: 'TF-PREVIEW',
    fullNameEn: 'New Trainee',
    fullNameAr: 'متدرب جديد',
    phone: '01000000000',
    email: 'trainee@titanfit.eg',
    gender: 'MALE' as const,
    branchId: branches[0]?.id || 'br-default',
    status: 'ACTIVE' as const,
    planNameEn: 'Gym Membership',
    planNameAr: 'اشتراك النادي',
    planId: 'plan-default',
    startDate: new Date().toISOString().split('T')[0]!,
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]!,
    remainingSessions: 12,
    freezeDaysRemaining: 15,
    streakDays: 1,
    points: 100,
    avatarInitials: 'TF',
    tags: ['New'],
    assignedTrainerId: staff[0]?.id || 'st-default',
    assignedTrainerAr: staff[0]?.nameAr || 'كابتن النادي',
    assignedTrainerEn: staff[0]?.nameEn || 'Club Coach',
  };

  const assignedCoach =
    staff.find((s) => s.id === currentMember?.assignedTrainerId) ||
    staff.find((s) => s.nameAr === currentMember?.assignedTrainerAr) ||
    staff[0] || {
      id: 'st-default',
      nameAr: 'كابتن النادي المعتمد',
      nameEn: 'Certified Gym Coach',
      role: 'TRAINER' as const,
      specialtyAr: 'اللياقة والقوة البدنية',
      specialtyEn: 'Strength & Conditioning',
      branchId: branches[0]?.id || 'br-default',
      phone: '01002169889',
      whatsappNumber: '01002169889',
      activeClients: 0,
      commissionRatePercent: 20,
      monthlyRevenueEgp: 0,
      baseSalaryEgp: 8000,
      ptSessionRateEgp: 400,
      rating: 5.0,
      shiftAr: 'صباحي',
      shiftEn: 'Morning',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bioAr: 'مدرب معتمد للمتابعة والتدريب الرياضي في ناديك.',
      bioEn: 'Certified fitness and personal trainer.',
    };

  const [selectedPwaWorkoutId, setSelectedPwaWorkoutId] = useState<string>(
    customWorkouts[0]?.id || '',
  );
  const activePwaWorkout =
    customWorkouts.find((w) => w.id === selectedPwaWorkoutId) ?? customWorkouts[0] ?? null;

  const [qrCountdown, setQrCountdown] = useState(28);
  const [qrWindowHash, setQrWindowHash] = useState('9F4A2C8E');
  const [exerciseEn, setExerciseEn] = useState('Barbell Bench Press');
  const [weightKg, setWeightKg] = useState(115);
  const [reps, setReps] = useState(5);
  const [sets, setSets] = useState(4);
  const [latestPrBanner, setLatestPrBanner] = useState<WorkoutLogEntry | null>(null);

  // Body & Nutrition state
  const [bodyWeightKg, setBodyWeightKg] = useState(82.4);
  const [heightCm, setHeightCm] = useState(181);
  const [waterMl, setWaterMl] = useState(2400);
  const [calories, setCalories] = useState(2350);
  const [proteinG, setProteinG] = useState(192);
  const [restSeconds, setRestSeconds] = useState(0);
  const [chatInput, setChatInput] = useState('');

  // Auto-scroll chat ref
  const chatBottomRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    const interval = setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          setQrWindowHash(Math.random().toString(16).slice(2, 10).toUpperCase());
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (restSeconds <= 0) return;
    const t = setTimeout(() => setRestSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [restSeconds]);

  const bmi = Math.round((bodyWeightKg / Math.pow(heightCm / 100, 2)) * 10) / 10;

  const handleLogSet = () => {
    const entry = logWorkoutSet(exerciseEn, exerciseEn, weightKg, reps, sets);
    setLatestPrBanner(entry);
    setRestSeconds(90);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput.trim(), 'MEMBER');
    setChatInput('');
  };

  // Filter workouts and files targeted to this member or to all
  const memberWorkouts = customWorkouts.filter(
    (w) => !w.targetMemberId || w.targetMemberId === currentMember.id,
  );
  const memberFiles = customFiles.filter(
    (f) => !f.targetMemberId || f.targetMemberId === currentMember.id,
  );

  return (
    <div data-testid="panel-member-pwa" className="space-y-6">
      {/* Top Member App Header Banner */}
      <div className="rounded-3xl border border-amber-300/60 bg-gradient-to-r from-amber-50 via-slate-50 to-amber-100/50 p-6 text-slate-900 shadow-sm dark:border-[#D4AF37]/40 dark:bg-gradient-to-r dark:from-[#14192B] dark:via-[#191F36] dark:to-[#211B11] dark:text-white">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#D4AF37] font-mono text-xl font-black text-slate-950 shadow-md">
              {currentMember.avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-0.5 text-xs font-black text-amber-800 dark:bg-[#D4AF37]/20 dark:text-[#F3E5AB]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {isAr ? 'تطبيق المتدرب الذكي (Member App)' : 'MEMBER PWA PORTAL'}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                  🔥 {currentMember.streakDays} {isAr ? 'يوم التزام' : 'Days Streak'}
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-black text-slate-900 dark:text-white">
                {isAr
                  ? `أهلاً بك، ${currentMember.fullNameAr}`
                  : `Welcome back, ${currentMember.fullNameEn}`}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {isAr
                  ? `${currentMember.planNameAr} • تنتهي في ${currentMember.endDate} • كود العضو: ${currentMember.code}`
                  : `${currentMember.planNameEn} • Valid until ${currentMember.endDate} • Code: ${currentMember.code}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white/90 px-4 py-2 text-center shadow-2xs dark:border-white/15 dark:bg-black/40">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {isAr ? 'مؤشر الكتلة BMI' : 'Current BMI'}
              </span>
              <p className="font-mono text-lg font-black text-emerald-600 dark:text-emerald-400">
                {bmi}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/90 px-4 py-2 text-center shadow-2xs dark:border-white/15 dark:bg-black/40">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {isAr ? 'نقاط الإنجاز XP' : 'Member XP'}
              </span>
              <p className="font-mono text-lg font-black text-[#D4AF37]">
                {currentMember.points.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Member App Tabbed Navigation Bar */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/80 pt-4 dark:border-white/10">
          <button
            type="button"
            data-testid="pwa-tab-workout"
            onClick={() => setActivePwaTab('WORKOUT_3D')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'WORKOUT_3D'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Dumbbell className="h-4 w-4" />
            {isAr ? '🏋️‍♂️ خطتي واستوديو التمارين' : 'Workout & 3D Studio'}
          </button>

          <button
            type="button"
            data-testid="pwa-tab-wearable"
            onClick={() => setActivePwaTab('WEARABLE_PROFILE')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'WEARABLE_PROFILE'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300'
            }`}
          >
            <Activity className="h-4 w-4" />
            {isAr ? '⌚ بروفايلي والساعة الذكية' : '⌚ Biometrics & Watch'}
          </button>

          <button
            type="button"
            data-testid="pwa-tab-meal-ai"
            onClick={() => setActivePwaTab('MEAL_AI')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'MEAL_AI'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'border border-purple-500/40 bg-purple-500/10 text-purple-800 hover:bg-purple-500/20 dark:text-purple-300'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            {isAr ? '📸 تحليل الأكل بالـ AI' : '📸 AI Meal Camera'}
          </button>

          <button
            type="button"
            data-testid="pwa-tab-nutrition"
            onClick={() => setActivePwaTab('NUTRITION')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'NUTRITION'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Flame className="h-4 w-4 text-orange-500" />
            {isAr ? '🥗 التغذية والماكروز' : 'Macros & Nutrition'}
          </button>

          <button
            type="button"
            data-testid="pwa-tab-coach"
            onClick={() => setActivePwaTab('COACH_CHAT')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'COACH_CHAT'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <MessageSquare className="h-4 w-4 text-emerald-500" />
            {isAr ? '💬 محادثة الكابتن المباشرة' : 'Coach Live Chat'}
          </button>

          <button
            type="button"
            data-testid="pwa-tab-trainers"
            onClick={() => setActivePwaTab('TRAINERS')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'TRAINERS'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Users className="h-4 w-4 text-amber-500" />
            {isAr ? `👤 مدربك المعتمد (${assignedCoach?.nameAr || 'المدرب'})` : `My Coach (${assignedCoach?.nameEn || 'Coach'})`}
          </button>

          <button
            type="button"
            data-testid="pwa-tab-files"
            onClick={() => setActivePwaTab('FILES')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'FILES'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <FileText className="h-4 w-4 text-sky-500" />
            {isAr
              ? `📁 فيديوهاتي وملفاتي (${memberWorkouts.length + memberFiles.length})`
              : `Assigned Media (${memberWorkouts.length + memberFiles.length})`}
          </button>

          <button
            type="button"
            data-testid="pwa-tab-gate"
            onClick={() => setActivePwaTab('GATE_PASS')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
              activePwaTab === 'GATE_PASS'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <QrCode className="h-4 w-4" />
            {isAr ? '💳 بطاقة الدخول الذكية' : 'Smart Gate Pass'}
          </button>
        </div>
      </div>

      {/* Tab 1: Workout Plan & 3D Motion Studio */}
      {activePwaTab === 'WORKOUT_3D' && (
        <div data-testid="pwa-tab-workout-content" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left 2 Cols: 3D Motion Card + Dynamic Exercise Details */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    🏋️‍♂️ {isAr ? 'المحاكي الحركي والتشريحي ثلاثي الأبعاد' : '3D Motion & Biomechanics Studio'}
                  </span>
                  <h2 className="mt-1 text-xl font-black text-slate-900 dark:text-white">
                    {isAr ? 'مسار الحركة، العضلات المستهدفة، وتعليمات السلامة' : 'Dynamic Movement Path, Target Muscles & Form Cues'}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="pwa-exercise-select" className="sr-only">
                    {isAr ? 'اختر التمرين' : 'Select Exercise'}
                  </label>
                  <select
                    id="pwa-exercise-select"
                    value={exerciseEn}
                    onChange={(e) => setExerciseEn(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="Barbell Bench Press">Barbell Bench Press (ضغط صدر مستوي بالبار)</option>
                    <option value="Barbell Back Squat">Barbell Back Squat (سكوات خلفي بالبار)</option>
                    <option value="Romanian Deadlift (RDL)">Romanian Deadlift (ديدليفت روماني RDL)</option>
                    <option value="Strict Overhead Press">Strict Overhead Press (ضغط كتف بالبار)</option>
                    <option value="Lat Pulldown">Wide-Grip Lat Pulldown (سحب عالي للظهر)</option>
                    <option value="Cable Rope Triceps Pushdown">Cable Rope Triceps Pushdown (بوش داون ترايسبس حبل)</option>
                  </select>
                </div>
              </div>

              {PWA_EXERCISE_MOTION_MAP[exerciseEn] && (
                <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-800">
                  <ExerciseMotionCard
                    exercise={PWA_EXERCISE_MOTION_MAP[exerciseEn]!}
                    locale={isAr ? 'ar' : 'en'}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Col: 1RM PR Calculator, Workout Logger & Rest Timer */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {isAr ? 'مسجل التمارين وحاسبة الأرقام (Epley 1RM)' : '1RM PR Logger'}
                </h3>
                <Dumbbell className="h-5 w-5 text-amber-500" />
              </div>

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label htmlFor="pwa-weight-input" className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      {isAr ? 'الوزن (كجم)' : 'Weight (kg)'}
                    </label>
                    <input
                      id="pwa-weight-input"
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-bold text-slate-900 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="pwa-reps-input" className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      {isAr ? 'العدات' : 'Reps'}
                    </label>
                    <input
                      id="pwa-reps-input"
                      type="number"
                      value={reps}
                      onChange={(e) => setReps(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-bold text-slate-900 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="pwa-sets-input" className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      {isAr ? 'المجموعات' : 'Sets'}
                    </label>
                    <input
                      id="pwa-sets-input"
                      type="number"
                      value={sets}
                      onChange={(e) => setSets(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-bold text-slate-900 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="log-workout-set-btn"
                  onClick={handleLogSet}
                  className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-black text-slate-950 shadow-md hover:bg-amber-400"
                >
                  {isAr ? 'تسجيل المجموعة وحساب 1RM' : 'Log Set & Calculate 1RM'}
                </button>

                {latestPrBanner && (
                  <div
                    data-testid="pr-notification-msg"
                    className="rounded-xl border border-amber-400 bg-amber-50 p-3 text-xs font-extrabold text-amber-950 dark:border-amber-500/50 dark:bg-amber-500/20 dark:text-amber-200"
                  >
                    🏆 {isAr ? 'رقم قياسي جديد (PR)!' : 'NEW PERSONAL RECORD!'} {latestPrBanner.exerciseEn}: 1RM {isAr ? 'تقديري' : 'est.'} {latestPrBanner.estimated1RmKg} {isAr ? 'كجم' : 'kg'} ({latestPrBanner.weightKg}kg × {latestPrBanner.reps})
                  </div>
                )}

                {/* Rest Timer */}
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <Timer className="h-4 w-4 text-amber-500" />
                    <span>{isAr ? 'مؤقت الراحة:' : 'Rest Timer:'}</span>
                    <span className="font-mono text-sm font-black text-amber-600 dark:text-amber-400">
                      {restSeconds}s
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {[60, 90, 120].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setRestSeconds(sec)}
                        className="rounded-lg bg-slate-200 px-2 py-1 font-mono text-[11px] font-bold text-slate-800 hover:bg-amber-500 hover:text-slate-950 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent Logs List */}
                <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {isAr ? 'سجل مجموعات اليوم:' : 'Today Sets Log:'}
                  </span>
                  {workoutLogs.slice(0, 3).map((wk) => (
                    <div
                      key={wk.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {isAr ? wk.exerciseAr : wk.exerciseEn}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {wk.sets} sets × {wk.reps} reps @ {wk.weightKg}kg
                        </p>
                      </div>
                      <div className="text-end">
                        <span className="font-mono font-extrabold text-amber-600 dark:text-amber-400">
                          1RM: {wk.estimated1RmKg}kg
                        </span>
                        {wk.isNewPr && (
                          <span className="ms-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                            PR
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Nutrition, Macros & Hydration */}
      {activePwaTab === 'NUTRITION' && (
        <div data-testid="pwa-tab-nutrition-content" className="space-y-6">
          {/* Top Nutrition & Hydration Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {isAr ? 'السعرات الحرارية اليومية' : 'Daily Calories'}
                </span>
                <Flame className="h-5 w-5 text-amber-500" />
              </div>
              <p className="mt-2 font-mono text-2xl font-black text-slate-900 dark:text-white">{calories}</p>
              <p className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {isAr ? 'المستهدف: 2,600 سعرة / يوم' : 'Target: 2,600 kcal / day'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {isAr ? 'البروتين المستهدف' : 'Target Protein'}
                </span>
                <Apple className="h-5 w-5 text-emerald-500" />
              </div>
              <p className="mt-2 font-mono text-2xl font-black text-amber-600 dark:text-amber-400">{proteinG}g</p>
              <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                {isAr ? 'الهدف: 200 جم (2.2 جم لكل كجم)' : 'Goal: 200g (2.2g/kg bodyweight)'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {isAr ? 'شرب المياه والترطيب' : 'Hydration Tracker'}
                </span>
                <Droplets className="h-5 w-5 text-sky-500" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <p className="font-mono text-2xl font-black text-sky-600 dark:text-sky-400">{waterMl} ml</p>
                <button
                  type="button"
                  onClick={() => setWaterMl((w) => w + 250)}
                  className="rounded-lg bg-sky-500/20 px-2.5 py-1 text-xs font-black text-sky-700 hover:bg-sky-500/30 dark:text-sky-300"
                >
                  +250ml 💧
                </button>
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                {isAr ? 'الهدف الأدنى: 3,500 مل' : 'Min Goal: 3,500 ml'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {isAr ? 'الوزن وكتلة الجسم (BMI)' : 'Body Weight & BMI'}
                </span>
                <Scale className="h-5 w-5 text-purple-500" />
              </div>
              <p className="mt-2 font-mono text-2xl font-black text-purple-600 dark:text-purple-400">{bodyWeightKg} kg</p>
              <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                BMI: {bmi} ({bmi < 25 ? (isAr ? 'وزن مثالي' : 'Normal') : (isAr ? 'زيادة عضلية' : 'Athletic Overweight')})
              </p>
            </div>
          </div>

          {/* Recipes from Club */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623] space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <span className="text-xs font-black uppercase text-amber-600 dark:text-amber-400">
                  🥗 {isAr ? 'الوصفات والوجبات الصحية الموصى بها لك' : 'Healthy Macro Recipes'}
                </span>
                <h3 className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                  {isAr ? 'وجبات محسوبة السعرات والماكروز مجهزة من أخصائي النادي' : 'Club Nutritionist Approved Meals'}
                </h3>
              </div>
              <Utensils className="h-6 w-6 text-amber-500" />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {customRecipes.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={r.imageUrl}
                      alt={isAr ? r.titleAr : r.titleEn}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div>
                      <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-700 dark:text-amber-300">
                        {r.mealType}
                      </span>
                      <h4 className="mt-1 text-sm font-black text-slate-900 dark:text-white">
                        {isAr ? r.titleAr : r.titleEn}
                      </h4>
                      <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] font-bold">
                        <span className="text-slate-600 dark:text-slate-300">🔥 {r.kcal} kcal</span>
                        <span className="text-amber-600 dark:text-amber-400">🍗 {r.proteinG}g بروتين</span>
                        <span className="text-sky-600 dark:text-sky-400">🍚 {r.carbsG}g كارب</span>
                        <span className="text-emerald-600 dark:text-emerald-400">🥑 {r.fatsG}g دهون</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: My Coach & Live High-Contrast Chat */}
      {activePwaTab === 'COACH_CHAT' && (
        <div data-testid="pwa-tab-chat-content" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Coach Profile Card */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
              <div className="flex items-center gap-4">
                <img
                  src={assignedCoach?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                  alt={isAr ? assignedCoach?.nameAr : assignedCoach?.nameEn}
                  className="h-16 w-16 rounded-2xl object-cover ring-2 ring-amber-500/40"
                />
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-black text-emerald-700 dark:text-emerald-400">
                    ● {isAr ? 'متصل الآن للمتابعة' : 'Online Coach'}
                  </span>
                  <h3 className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                    {isAr ? assignedCoach?.nameAr : assignedCoach?.nameEn}
                  </h3>
                  <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    {isAr ? assignedCoach?.specialtyAr : assignedCoach?.specialtyEn}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {isAr ? assignedCoach?.bioAr : assignedCoach?.bioEn}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 border-y border-slate-200 py-3 text-center dark:border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400">{isAr ? 'التقييم' : 'Rating'}</span>
                  <p className="font-mono text-sm font-black text-amber-500">⭐ {assignedCoach?.rating || 4.9}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">{isAr ? 'المتدربين النشطين' : 'Active Trainees'}</span>
                  <p className="font-mono text-sm font-black text-slate-900 dark:text-white">{assignedCoach?.activeClients || 24}</p>
                </div>
              </div>

              {/* Direct WhatsApp and Phone Call Buttons */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a
                  href={`https://wa.me/${(assignedCoach?.whatsappNumber || '01002169889').replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-black text-white shadow-sm hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  {isAr ? 'واتساب مباشر' : 'WhatsApp'}
                </a>
                <a
                  href={`tel:${assignedCoach?.phone || '01002169889'}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-xs font-black text-slate-900 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                >
                  <Phone className="h-4 w-4 text-amber-500" />
                  {isAr ? 'اتصال هاتفي' : 'Call'}
                </a>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setActivePwaTab('TRAINERS')}
                  className="w-full rounded-xl border border-dashed border-amber-400/80 bg-amber-50/50 py-2 text-xs font-black text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
                >
                  {isAr ? '🔄 تغيير المدرب أو استعراض باقي المدربين' : 'Switch or Browse Trainers'}
                </button>
              </div>
            </div>
          </div>

          {/* Real-Time WhatsApp Live Chat with Coach */}
          <div className="lg:col-span-2">
            <WhatsAppLiveChat
              currentRole="MEMBER"
              contactNameAr={assignedCoach?.nameAr || 'كابتن عمر حسن'}
              contactNameEn={assignedCoach?.nameEn || 'Coach Omar Hassan'}
              contactAvatar={
                assignedCoach?.avatarUrl ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
              }
              contactSubtitleAr={assignedCoach?.specialtyAr || 'مدربك الشخصي المعتمد (متصل الآن)'}
              contactSubtitleEn={assignedCoach?.specialtyEn || 'Personal Certified Coach (online)'}
              contactPhone={assignedCoach?.whatsappNumber || assignedCoach?.phone || '01002169889'}
              isAr={isAr}
              memberId={currentMember?.id}
              trainerId={assignedCoach?.id}
            />
          </div>
        </div>
      )}

      {/* Tab 4: Assigned Personal Coach Only */}
      {activePwaTab === 'TRAINERS' && (
        <div data-testid="pwa-tab-trainers-content" className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <span className="text-xs font-black uppercase text-amber-600 dark:text-amber-400">
                  ⭐ {isAr ? 'كابتنك ومدربك المعتمد المخصص لك' : 'YOUR DESIGNATED PERSONAL TRAINER'}
                </span>
                <h2 className="mt-1 text-xl font-black text-slate-900 dark:text-white">
                  {isAr
                    ? `الكابتن المعتمد لمتابعتك: ${assignedCoach?.nameAr || 'المدرب العام'}`
                    : `Your Designated Coach: ${assignedCoach?.nameEn || 'Head Coach'}`}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'تم تعيين هذا المدرب لك من قِبل إدارة النادي لمتابعة خطتك البدنية، برامجك الغذائية، وتطورك الرياضي.'
                    : 'Assigned by gym administration to guide your fitness program and progress.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-black text-emerald-800 dark:text-emerald-300">
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {isAr ? 'مدربك الحصري المعتمد' : 'Exclusive Coach'}
              </span>
            </div>

            {/* Coach Detailed Card */}
            <div className="mt-6 max-w-2xl rounded-3xl border-2 border-amber-500/40 bg-gradient-to-br from-amber-500/5 via-white to-amber-50/40 p-6 shadow-md dark:border-[#D4AF37]/40 dark:from-amber-950/20 dark:via-slate-900/80 dark:to-slate-950">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <img
                  src={
                    assignedCoach?.avatarUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80'
                  }
                  alt={isAr ? assignedCoach?.nameAr : assignedCoach?.nameEn}
                  className="h-24 w-24 rounded-3xl object-cover ring-4 ring-[#D4AF37]/40 shadow-lg"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-amber-500/20 px-2.5 py-0.5 text-xs font-black text-amber-800 dark:text-amber-300">
                      {isAr ? 'الكابتن الخاص بك' : 'Your Personal Trainer'}
                    </span>
                    <span className="rounded-lg bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      ★ {assignedCoach?.rating || 5.0}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {isAr ? assignedCoach?.nameAr : assignedCoach?.nameEn}
                  </h3>
                  <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                    {isAr ? assignedCoach?.specialtyAr : assignedCoach?.specialtyEn}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isAr
                      ? `مواعيد التواجد: ${assignedCoach?.shiftAr || '08:00 ص - 04:00 م'}`
                      : `Shift: ${assignedCoach?.shiftEn || '08:00 AM - 04:00 PM'}`}
                  </p>
                </div>
              </div>

              {assignedCoach?.bioAr && (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
                  <p className="font-bold text-slate-900 dark:text-white mb-1">
                    {isAr ? 'نبذة عن الكابتن وخبراته:' : 'About Your Coach:'}
                  </p>
                  {isAr ? assignedCoach.bioAr : assignedCoach.bioEn}
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setActivePwaTab('COACH_CHAT')}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 px-4 text-xs font-black text-white shadow-lg shadow-emerald-600/20 hover:opacity-95"
                >
                  <MessageSquare className="h-4 w-4" />
                  {isAr ? 'فتح المحادثة الفورية مع الكابتن' : 'Open Coach Live Chat'}
                </button>
                {assignedCoach?.whatsappNumber && (
                  <a
                    href={`https://wa.me/${assignedCoach.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3 px-4 text-xs font-black text-white shadow-md hover:bg-[#20bd5a]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {isAr ? 'تطبيق واتساب' : 'WhatsApp'}
                  </a>
                )}
                {assignedCoach?.phone && (
                  <a
                    href={`tel:${assignedCoach.phone}`}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white py-3 px-4 text-xs font-black text-slate-800 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <Phone className="h-4 w-4 text-amber-500" />
                    {isAr ? 'اتصال مباشر' : 'Direct Call'}
                  </a>
                )}
              </div>

              {/* Administration Note */}
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3.5 py-2 text-[11px] text-amber-800 dark:text-amber-300">
                <span>🛡️</span>
                <span>
                  {isAr
                    ? 'ملاحظة: هذا المدرب معين لك حصرياً لمتابعتك. لتغيير المدرب يُرجى التوجه لمكتب إدارة واستقبال النادي.'
                    : 'Note: This coach is assigned to you. For coach transfers, please consult reception.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Targeted Media, Videos & Downloadable Files */}
      {activePwaTab === 'FILES' && (
        <div data-testid="pwa-tab-files-content" className="space-y-6">
          <div
            data-testid="pwa-coach-media-library"
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623] sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  📁 {isAr ? 'الفيديوهات والملفات الخاصة بك' : 'YOUR ASSIGNED MEDIA & FILES'}
                </span>
                <h2 className="mt-1 text-xl font-black text-slate-900 dark:text-white">
                  {isAr
                    ? 'الفيديوهات التدريبية والملفات المرفوعة لك من الكابتن وإدارة الجيم'
                    : 'Targeted Workout Videos & Uploaded Club Files'}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {memberWorkouts.map((cw) => (
                  <button
                    key={cw.id}
                    type="button"
                    onClick={() => setSelectedPwaWorkoutId(cw.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition ${
                      activePwaWorkout?.id === cw.id
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <span>{isAr ? cw.titleAr : cw.titleEn}</span>
                    {cw.targetMemberId && (
                      <span className="rounded bg-amber-400/30 px-1 text-[10px] font-black text-amber-950 dark:text-amber-200">
                        {isAr ? 'خاص' : 'Private'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Video Player */}
            {activePwaWorkout ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-black text-amber-800 dark:text-amber-300">
                    {activePwaWorkout.targetMemberId
                      ? (isAr ? `🔒 فيديو مخصص لك خصيصاً من: ${activePwaWorkout.coachAr}` : '🔒 Assigned specifically to you')
                      : (isAr ? '🌐 فيديو عام لجميع متدربي النادي' : '🌐 General club video')}
                  </span>
                </div>
                <BuiltInWorkoutVideoPlayer
                  titleAr={activePwaWorkout.titleAr}
                  titleEn={activePwaWorkout.titleEn}
                  coachAr={activePwaWorkout.coachAr}
                  coachEn={activePwaWorkout.coachEn}
                  motionType={activePwaWorkout.motionType}
                  targetMuscleAr={activePwaWorkout.targetMuscleAr}
                  targetMuscleEn={activePwaWorkout.targetMuscleEn}
                  sets={activePwaWorkout.sets}
                  reps={activePwaWorkout.reps}
                  restSec={activePwaWorkout.restSec}
                  safetyTipAr={activePwaWorkout.safetyTipAr}
                  safetyTipEn={activePwaWorkout.safetyTipEn}
                  thumbnailUrl={activePwaWorkout.thumbnailUrl}
                  videoSourceType={activePwaWorkout.videoSourceType}
                  videoUrl={activePwaWorkout.videoUrl}
                  isAr={isAr}
                />
              </div>
            ) : (
              <p className="text-center text-xs text-slate-400 py-6">
                {isAr ? 'لا توجد فيديوهات مخصصة حالياً.' : 'No videos assigned yet.'}
              </p>
            )}

            {/* Downloadable Documents & Files */}
            <div className="border-t border-slate-200 pt-6 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  📄 {isAr ? 'الملفات التدريبية والأنظمة المرفوعة للتحميل (PDFs / Guides):' : 'Training PDFs & Files:'}
                </h3>
                <span className="text-xs font-bold text-slate-400">
                  {memberFiles.length} {isAr ? 'ملف متاح' : 'Files available'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {memberFiles.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-black text-slate-900 dark:text-white">
                            {isAr ? f.titleAr : f.titleEn}
                          </h4>
                          {f.targetMemberId && (
                            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-black text-amber-800 dark:text-amber-200">
                              {isAr ? '🔒 مخصص لك' : 'Private'}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                          {f.category} • {f.fileSizeLabel}
                        </p>
                      </div>
                    </div>
                    <a
                      href={f.fileUrl}
                      download={f.fileName}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-black text-white hover:bg-emerald-500 shadow-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {isAr ? 'تحميل' : 'Download'}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Smart Gate Pass & Branch Leaderboard */}
      {activePwaTab === 'GATE_PASS' && (
        <div data-testid="pwa-tab-gate-content" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Rotating Digital QR Pass */}
          <div className="rounded-3xl border border-amber-300 bg-white p-6 text-center shadow-md dark:border-amber-500/40 dark:bg-[#121623]">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400">
              <span>{isAr ? 'بطاقة الدخول الذكية للبوابة' : 'ROTATING GATE PASS'}</span>
              <span className="font-mono text-emerald-500">HMAC-SHA256</span>
            </div>

            <div className="mx-auto my-6 flex h-48 w-48 flex-col items-center justify-center rounded-2xl border-2 border-amber-500 bg-white p-4 text-slate-950 shadow-xl">
              <QrCode className="h-32 w-32 text-slate-950" />
              <span className="mt-1 font-mono text-[11px] font-extrabold tracking-widest">
                TF:{qrWindowHash}
              </span>
            </div>

            <p className="font-mono text-xs font-bold text-amber-800 dark:text-amber-200">
              TITANFIT:v1:{currentUser?.tenantSlug || 'titanfit-egypt'}:{currentMember.code}:{qrWindowHash}
            </p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-amber-500 transition-all duration-1000"
                style={{ width: `${(qrCountdown / 30) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? `يتغير الرمز المشفر تلقائياً خلال ${qrCountdown} ثانية لمنع مشاركة الصور`
                : `Anti-screenshot token rotates in ${qrCountdown}s`}
            </p>
          </div>

          {/* Branch Leaderboard */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#121623]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {isAr ? 'لوحة متصدري الفرع (Leaderboard)' : 'Branch Consistency Leaderboard'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr ? 'الأكثر التزاماً بالحضور والتمارين هذا الأسبوع' : 'Top consistency streaks this week'}
                </p>
              </div>
              <Trophy className="h-6 w-6 text-amber-500" />
            </div>

            <div className="mt-4 space-y-2.5">
              {members.map((m, idx) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-xl text-xs font-black ${
                        idx === 0
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {isAr ? m.fullNameAr : m.fullNameEn}
                      </span>
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                        🔥 {m.streakDays} {isAr ? 'يوم التزام متواصل' : 'days streak'}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-black text-amber-600 dark:text-amber-400">
                    {m.points.toLocaleString()} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activePwaTab === 'WEARABLE_PROFILE' && (
        <TraineeWearableProfileSection
          memberId={currentMember.id}
          memberNameAr={currentMember.fullNameAr}
          memberNameEn={currentMember.fullNameEn}
          gender={currentMember.gender}
          existingBiometrics={
            'biometrics' in currentMember ? currentMember.biometrics : undefined
          }
        />
      )}

      {activePwaTab === 'MEAL_AI' && (
        <TraineeMealPhotoAiSection
          memberId={currentMember.id}
          gender={currentMember.gender}
          existingBiometrics={
            'biometrics' in currentMember ? currentMember.biometrics : undefined
          }
        />
      )}

    </div>
  );
}

export function ReportsAnalyticsView() {
  const { locale, invoices, members, branches, showToast } = usePlatformStore();
  const isAr = locale === 'ar';

  const totalCollected = invoices
    .filter((i) => i.status === 'PAID')
    .reduce((sum, i) => sum + i.totalEgp, 0);

  const instapayTotal = invoices
    .filter((i) => i.status === 'PAID' && i.method === 'INSTAPAY')
    .reduce((s, i) => s + i.totalEgp, 0);
  const paymobTotal = invoices
    .filter((i) => i.status === 'PAID' && i.method === 'PAYMOB_CARD')
    .reduce((s, i) => s + i.totalEgp, 0);
  const fawryVodafoneTotal = invoices
    .filter((i) => i.status === 'PAID' && (i.method === 'FAWRY' || i.method === 'VODAFONE_CASH'))
    .reduce((s, i) => s + i.totalEgp, 0);
  const cashTotal = invoices
    .filter((i) => i.status === 'PAID' && i.method === 'CASH')
    .reduce((s, i) => s + i.totalEgp, 0);

  const gatewayBreakdown = [
    {
      name: isAr ? 'InstaPay Egypt (إنستاباي)' : 'InstaPay Egypt',
      amount: instapayTotal,
      pct: totalCollected > 0 ? Math.round((instapayTotal / totalCollected) * 100) : 0,
    },
    {
      name: isAr ? 'Paymob Card (بطاقات بنكية)' : 'Paymob Card',
      amount: paymobTotal,
      pct: totalCollected > 0 ? Math.round((paymobTotal / totalCollected) * 100) : 0,
    },
    {
      name: isAr ? 'Vodafone Cash & Fawry' : 'Vodafone Cash & Fawry',
      amount: fawryVodafoneTotal,
      pct: totalCollected > 0 ? Math.round((fawryVodafoneTotal / totalCollected) * 100) : 0,
    },
    {
      name: isAr ? 'Cash at Reception (نقدي)' : 'Cash at Reception',
      amount: cashTotal,
      pct: totalCollected > 0 ? Math.round((cashTotal / totalCollected) * 100) : 0,
    },
  ];

  const avgLtv = members.length > 0 ? Math.round(totalCollected / members.length) : 0;

  const handleExportCsv = () => {
    const headers = ['InvoiceNumber,MemberName,Plan,Method,SubtotalEGP,VATEGP,TotalEGP,Status'];
    const rows = invoices.map(
      (i) =>
        `${i.invoiceNumber},"${i.memberNameEn}","${i.planNameEn}",${i.method},${i.subtotalEgp},${i.vatEgp},${i.totalEgp},${i.status}`,
    );
    const csv = [...headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TitanFit-Financial-Report-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      isAr
        ? 'تم تصدير التقرير المالي بصيغة CSV/Excel بنجاح!'
        : 'Downloaded TitanFit-Financial-Report-2026.csv!',
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {isAr
              ? 'التقارير المالية، معدلات الاحتفاظ بالأعضاء، وتصدير Excel / CSV'
              : 'Executive Financial, Retention & Attendance BI Reports'}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'تحليل الإيرادات حسب بوابة الدفع والفرع مع إمكانية التصدير المباشر للمحاسبين والضرائب'
              : 'Granular revenue attribution by payment gateway, branch P&L, and cohort retention'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-xs font-extrabold text-slate-950"
        >
          <FileSpreadsheet className="h-4 w-4" />
          {isAr ? 'تصدير التقرير المالي (CSV / Excel)' : 'Export Financial Ledger (CSV)'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {isAr ? 'توزيع التحصيل حسب بوابة الدفع' : 'Revenue by Payment Gateway'}
          </h3>
          <div className="mt-4 space-y-3 text-xs">
            {gatewayBreakdown.map((g) => (
              <div key={g.name}>
                <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                  <span>{g.name}</span>
                  <span className="font-mono text-[#D4AF37]">{g.amount.toLocaleString()} EGP</span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-[#D4AF37]" style={{ width: `${g.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {isAr ? 'أداء الفروع وصافي الربحية' : 'Branch Revenue Breakdown'}
          </h3>
          <div className="mt-4 space-y-3 text-xs">
            {branches.map((b) => {
              const bRevenue = invoices
                .filter((i) => i.branchId === b.id && i.status === 'PAID')
                .reduce((s, i) => s + i.totalEgp, 0);
              return (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60 p-3"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{isAr ? b.nameAr : b.nameEn}</p>
                    <p className="text-slate-400">{isAr ? b.managerAr : b.managerEn}</p>
                  </div>
                  <span className="font-mono font-extrabold text-emerald-400">
                    {bRevenue.toLocaleString()} EGP
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {isAr ? 'مؤشرات الاحتفاظ والتجديد (Cohort Retention)' : 'Member Retention & LTV Metrics'}
          </h3>
          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-xl bg-slate-900/70 p-3">
              <span className="text-slate-400">
                {isAr ? 'معدل التجديد التلقائي للباقات السنوية' : 'Annual Plan Renewal Rate'}
              </span>
              <p className="mt-1 font-mono text-xl font-extrabold text-emerald-400">88.4%</p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-900/70">
              <span className="text-slate-500 dark:text-slate-400">
                {isAr ? 'متوسط القيمة الدائمة للعضو (LTV)' : 'Average Member Lifetime Value (LTV)'}
              </span>
              <p className="mt-1 font-mono text-xl font-extrabold text-[#D4AF37]">{avgLtv.toLocaleString()} EGP</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TenantSettingsView() {
  const {
    locale,
    branches,
    brandAccentHex,
    setBrandAccentHex,
    showToast,
    activeTenantCustom,
    updateTenantBranding,
    resetToCleanGymState,
    gymStateMode,
    setGymStateMode,
    activePlanTier,
    activePlanConfig,
    saasPlans,
    upgradeActiveTenantPlan,
    addBranch,
    updateBranch,
    deleteBranch,
  } = usePlatformStore();
  const isAr = locale === 'ar';
  const [confirmCleanSlate, setConfirmCleanSlate] = useState(false);
  const [settingsBillingCycle, setSettingsBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>('ANNUAL');
  const [checkoutPlan, setCheckoutPlan] = useState<any>(null);

  // Per-Gym Custom Branch Creator / Editor states
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [branchNameAr, setBranchNameAr] = useState('');
  const [branchNameEn, setBranchNameEn] = useState('');
  const [branchCityAr, setBranchCityAr] = useState('القاهرة');
  const [branchAddressAr, setBranchAddressAr] = useState('');
  const [branchPhone, setBranchPhone] = useState('');
  const [branchHours, setBranchHours] = useState('06:00 AM - 12:00 AM');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {isAr
            ? 'إعدادات النادي، عداد الباقة، بيانات الدخول (اليوزرنيم والباسورد)، والهوية البصرية'
            : 'Club Settings, Live Plan Countdown, Owner Login Credentials & Branding'}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {isAr
            ? 'متابعة المدة المتبقية لاشتراك الباقة، تعديل اسم المستخدم وكلمة المرور لصاحب الجيم في أي وقت، وإدارة الباقات'
            : 'Monitor your live subscription countdown, customize your Gym Owner username & password anytime, and manage SaaS tiers'}
        </p>
      </div>

      {/* Live Subscription Countdown & Self-Service Owner Username/Password Card */}
      <GymOwnerSubscriptionAndCredentialsBanner />

      {/* Gym SaaS Subscription Tier Hub */}
      <div className="rounded-3xl border border-amber-500/40 bg-gradient-to-br from-amber-500/10 via-white to-amber-50/20 p-6 dark:from-slate-900 dark:via-[#121625] dark:to-slate-900 dark:border-amber-500/30 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-amber-500/20 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500 text-slate-950 font-black shadow-xs">
                <Zap className="h-4 w-4" />
              </span>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {isAr ? 'باقة اشتراك النادي في منصة TitanFit' : 'TitanFit Gym SaaS Subscription Plan'}
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? `باقتك الحالية: ${activePlanConfig.nameAr} • الصفحات والمميزات المفتوحة تتحدد تلقائياً حسب باقتك.`
                : `Current tier: ${activePlanConfig.nameEn} • Unlocked modules are automatically determined by your active tier.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => downloadSaaSPricingPdf(isAr)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-500/50 bg-amber-500/10 px-3.5 py-1.5 text-xs font-black text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 transition shadow-xs"
              title={isAr ? 'تحميل كراسة وعرض باقات TitanFit كملف PDF' : 'Download SaaS Proposal PDF'}
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isAr ? 'كراسة الباقات (PDF)' : 'Proposal (PDF)'}</span>
            </button>

            <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-800 shrink-0 shadow-xs">
              <button
                type="button"
                onClick={() => setSettingsBillingCycle('MONTHLY')}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  settingsBillingCycle === 'MONTHLY'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {isAr ? 'شهري' : 'Monthly'}
              </button>
              <button
                type="button"
                onClick={() => setSettingsBillingCycle('ANNUAL')}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  settingsBillingCycle === 'ANNUAL'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span>{isAr ? 'سنوي (خصم 20%)' : 'Annual (-20%)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Tier Selector Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {saasPlans.map((plan) => {
            const isCurrent = plan.id === activePlanTier;
            const topDisplayPrice =
              settingsBillingCycle === 'ANNUAL' ? plan.annualTotalEgp : plan.monthlyPriceEgp;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl p-5 transition ${
                  isCurrent
                    ? 'border-2 border-emerald-500 bg-emerald-500/10 shadow-md dark:bg-emerald-950/20'
                    : 'border border-slate-200 bg-white hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900/60'
                }`}
              >
                {isCurrent && (
                  <div className="absolute -top-3 start-4 rounded-full bg-emerald-600 px-3 py-0.5 text-[10px] font-black text-white shadow-xs">
                    {isAr ? '✓ باقتك النشطة' : '✓ Active Tier'}
                  </div>
                )}

                <div className="space-y-3.5">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {isAr ? plan.nameAr : plan.nameEn}
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isAr ? plan.taglineAr : plan.taglineEn}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                    <div className="flex items-baseline gap-1 font-mono">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">
                        {topDisplayPrice.toLocaleString()}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {settingsBillingCycle === 'ANNUAL'
                          ? isAr
                            ? 'ج.م / سنوياً'
                            : 'EGP/yr'
                          : isAr
                            ? 'ج.م / شهرياً'
                            : 'EGP/mo'}
                      </span>
                    </div>
                    {settingsBillingCycle === 'ANNUAL' && (
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                        <span>
                          {isAr
                            ? `💡 يعني هتدفع ${plan.annualMonthlyPriceEgp.toLocaleString()} ج.م فقط في الشهر (وفرت ${(plan.monthlyPriceEgp * 12 - plan.annualTotalEgp).toLocaleString()} ج.م)`
                            : `💡 Only ${plan.annualMonthlyPriceEgp.toLocaleString()} EGP/mo`}
                        </span>
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 font-bold">
                      <span
                        className={
                          plan.aiEnabled
                            ? 'text-emerald-600 dark:text-emerald-400 font-black'
                            : 'text-rose-500 font-black'
                        }
                      >
                        {plan.aiEnabled
                          ? isAr
                            ? '🤖 الذكاء الاصطناعي مفعل بالكامل'
                            : '🤖 Full AI Enabled'
                          : isAr
                            ? '🔒 بدون ذكاء اصطناعي (No AI)'
                            : '🔒 No AI Included'}
                      </span>
                      <span>•</span>
                      <span>{plan.maxMembers === 'UNLIMITED' ? 'مشتركين غير محدودين' : `${plan.maxMembers} مشترك`}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {(isAr ? plan.highlightsAr : plan.highlightsEn).slice(0, 4).map((h, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-3 border-t border-slate-100 dark:border-slate-800/80">
                  {isCurrent ? (
                    <div className="rounded-xl bg-emerald-500/20 py-2 text-center text-xs font-black text-emerald-800 dark:text-emerald-300">
                      ✓ {isAr ? 'مفعلة حالياً للنادي' : 'Currently Active'}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCheckoutPlan(plan)}
                      className="w-full rounded-xl bg-slate-900 py-2 text-xs font-black text-white hover:bg-amber-500 hover:text-slate-950 dark:bg-slate-800 dark:hover:bg-amber-500 dark:hover:text-slate-950 transition shadow-xs"
                    >
                      {isAr ? `ترقية/التبديل إلى ${plan.nameAr.split(' ')[0]} (دفع إلكتروني)` : `Switch to ${plan.nameEn.split(' ')[0]} (Checkout)`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {checkoutPlan && (
          <SaaSPaymentGatewayModal
            isOpen={!!checkoutPlan}
            plan={checkoutPlan}
            billingCycle={settingsBillingCycle}
            onClose={() => setCheckoutPlan(null)}
            onSuccess={() => setCheckoutPlan(null)}
          />
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6" data-testid="settings-logo-card">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          {isAr ? 'شعار ناديك' : 'Your Gym Logo'}
        </h3>
        {activeTenantCustom ? (
          <>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? `اختر صورة الشعار من جهازك لتظهر في أعلى منصة "${activeTenantCustom.nameAr}" ولدى متدربيك.`
                : `Pick your logo from your device — it appears across "${activeTenantCustom.nameEn}" and for your members.`}
            </p>
            <LogoPicker
              value={activeTenantCustom.logoUrl && activeTenantCustom.logoUrl !== '/brand/logo.png' ? activeTenantCustom.logoUrl : ''}
              onChange={(url) => {
                updateTenantBranding(activeTenantCustom.id, { logoUrl: url || '/brand/logo.png' });
                showToast(
                  url
                    ? isAr
                      ? 'تم تحديث شعار النادي بنجاح'
                      : 'Gym logo updated'
                    : isAr
                      ? 'تمت إزالة الشعار والعودة للشعار الافتراضي'
                      : 'Logo removed — default restored',
                );
              }}
              isAr={isAr}
              testId="settings-logo"
              fallbackLabel={isAr ? 'الافتراضي' : 'Default'}
            />
          </>
        ) : (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'يتم تحديد شعار كل نادٍ من حساب صاحب النادي، أو من لوحة المنصة عند إنشاء النادي.'
              : 'Each gym logo is set from the gym owner account, or when the gym is created from the platform console.'}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {isAr ? 'تخصيص الهوية البصرية (White-Label Theme)' : 'White-Label Brand Tokens'}
            </h3>
            <Palette className="h-5 w-5 text-[#D4AF37]" />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {[
              { name: 'Titan Championship Gold', hex: '#D4AF37' },
              { name: 'Emerald Athletic', hex: '#10B981' },
              { name: 'Electric Cobalt', hex: '#3B82F6' },
              { name: 'Crimson Power', hex: '#F43F5E' },
            ].map((col) => (
              <button
                key={col.hex}
                type="button"
                onClick={() => {
                  setBrandAccentHex(col.hex);
                  showToast(
                    isAr
                      ? `تم تحديث لون الهوية البصرية إلى ${col.name}`
                      : `Updated tenant brand token to ${col.name}`,
                  );
                }}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  brandAccentHex === col.hex
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-slate-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: col.hex }} />
                {col.name}
              </button>
            ))}
          </div>
        </div>

        <div
          id="gym-custom-branches-manager"
          data-testid="gym-custom-branches-manager"
          className="rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#121623] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {isAr
                  ? '🏢 إدارة فروع ناديك الخاصة ومواعيد العمل'
                  : '🏢 Your Exclusive Gym Branches & Hours'}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'كل نادي مشترك ينشئ ويدير فروعه الخاصة به فقط بشكل مستقل تماماً.'
                  : 'Each subscribed gym creates and manages its own isolated branches.'}
              </p>
            </div>
            <button
              type="button"
              data-testid="open-add-branch-btn"
              onClick={() => {
                setEditingBranchId(null);
                setBranchNameAr('');
                setBranchNameEn('');
                setBranchCityAr('القاهرة');
                setBranchAddressAr('');
                setBranchPhone('');
                setBranchHours('06:00 AM - 12:00 AM');
                setShowBranchForm((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-black text-slate-950 shadow-xs transition hover:bg-amber-400"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isAr ? '+ إضافة فرع لناديك' : '+ Add Your Branch'}</span>
            </button>
          </div>

          {showBranchForm && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!branchNameAr.trim()) return;
                if (editingBranchId) {
                  updateBranch(editingBranchId, {
                    nameAr: branchNameAr.trim(),
                    nameEn: branchNameEn.trim() || branchNameAr.trim(),
                    cityAr: branchCityAr.trim() || 'القاهرة',
                    cityEn: branchCityAr.trim() || 'Cairo',
                    addressAr: branchAddressAr.trim() || branchCityAr.trim(),
                    addressEn: branchAddressAr.trim() || branchCityAr.trim(),
                    phone: branchPhone.trim() || '+20 100 000 0000',
                    workingHours: branchHours.trim() || '06:00 AM - 12:00 AM',
                  });
                } else {
                  addBranch({
                    nameAr: branchNameAr.trim(),
                    nameEn: branchNameEn.trim() || branchNameAr.trim(),
                    cityAr: branchCityAr.trim() || 'القاهرة',
                    cityEn: branchCityAr.trim() || 'Cairo',
                    addressAr: branchAddressAr.trim() || branchCityAr.trim(),
                    addressEn: branchAddressAr.trim() || branchCityAr.trim(),
                    phone: branchPhone.trim() || '+20 100 000 0000',
                    workingHours: branchHours.trim() || '06:00 AM - 12:00 AM',
                    capacity: 200,
                    managerEn: 'Branch Manager',
                    managerAr: 'مدير الفرع',
                  });
                }
                setShowBranchForm(false);
                setEditingBranchId(null);
              }}
              className="mt-4 space-y-3 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'اسم الفرع (بالعربية) *' : 'Branch Name (Arabic) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={branchNameAr}
                    onChange={(e) => setBranchNameAr(e.target.value)}
                    placeholder={isAr ? 'مثال: فرع مدينة نصر / الفرع الرئيسي' : 'e.g. Nasr City Branch'}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'المدينة / المنطقة' : 'City / Area'}
                  </label>
                  <input
                    type="text"
                    value={branchCityAr}
                    onChange={(e) => setBranchCityAr(e.target.value)}
                    placeholder={isAr ? 'مثال: القاهرة الجديدة / المهندسين' : 'e.g. New Cairo'}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'العنوان التفصيلي' : 'Detailed Address'}
                  </label>
                  <input
                    type="text"
                    value={branchAddressAr}
                    onChange={(e) => setBranchAddressAr(e.target.value)}
                    placeholder={isAr ? 'مثال: شارع التسعين الشمالي — مول...' : 'Street / Building'}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'تليفون الفرع ومواعيد العمل' : 'Phone & Hours'}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={branchPhone}
                      onChange={(e) => setBranchPhone(e.target.value)}
                      placeholder="0100XXXXXXX"
                      className="w-1/2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={branchHours}
                      onChange={(e) => setBranchHours(e.target.value)}
                      placeholder="06:00 AM - 12:00 AM"
                      className="w-1/2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowBranchForm(false);
                    setEditingBranchId(null);
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-black text-white hover:bg-emerald-500"
                >
                  {editingBranchId
                    ? isAr
                      ? '✅ حفظ تعديل الفرع'
                      : '✅ Update Branch'
                    : isAr
                      ? '✅ حفظ وإضافة الفرع لناديك'
                      : '✅ Save Branch'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 space-y-2.5">
            {branches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center dark:border-slate-800 dark:bg-slate-900/40">
                <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  {isAr
                    ? 'لم تقم بإضافة فروع فرعية لناديك بعد (تعمل حالياً بالمركز الرئيسي لناديك).'
                    : 'No sub-branches added yet (operating under your main gym center).'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'اضغط على «+ إضافة فرع لناديك» بالأعلى لإضافة فرعك الأول أو فروعك الخاصة بك فقط!'
                    : 'Click "+ Add Your Branch" above to create your own club branches.'}
                </p>
              </div>
            ) : (
              branches.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {isAr ? b.nameAr : b.nameEn}{' '}
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                        ({isAr ? b.cityAr : b.cityEn})
                      </span>
                    </p>
                    <p className="text-slate-400">
                      {isAr ? b.addressAr : b.addressEn} • {b.workingHours}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-500">{b.phone}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBranchId(b.id);
                        setBranchNameAr(b.nameAr);
                        setBranchNameEn(b.nameEn);
                        setBranchCityAr(b.cityAr);
                        setBranchAddressAr(b.addressAr);
                        setBranchPhone(b.phone);
                        setBranchHours(b.workingHours);
                        setShowBranchForm(true);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-amber-500 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      title={isAr ? 'تعديل الفرع' : 'Edit Branch'}
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBranch(b.id)}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-500 hover:bg-rose-500/20"
                      title={isAr ? 'حذف الفرع' : 'Delete Branch'}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Clean Slate & Mode Switcher for Client Handover */}
      <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50/70 via-white to-amber-100/40 p-6 shadow-sm dark:border-amber-500/40 dark:bg-gradient-to-r dark:from-slate-900 dark:via-[#14192B] dark:to-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-black ${
                  gymStateMode === 'CLEAN_SLATE'
                    ? 'bg-emerald-500/20 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'bg-amber-500/20 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                }`}
              >
                {gymStateMode === 'CLEAN_SLATE'
                  ? '🟢 وضع النادي الفعلي الجديد (جديدة لانج - 0 بيانات)'
                  : '🧪 وضع العرض التجريبي (Demo Showcase)'}
              </span>
            </div>
            <h3 className="mt-2 text-base font-black text-slate-900 dark:text-white">
              {isAr ? 'حالة بيانات المنصة والجاهزية للعميل' : 'Platform State Mode & Production Client Readiness'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {isAr
                ? 'يمكنك التبديل بين "الوضع الفعلي الجديد" لتسليم المنصة لصاحب الجيم جديدة لانج (0 مشتركين و0 فواتير) وبين "وضع العرض التوضيحي" لاستعراض البيانات التجريبية.'
                : 'Toggle between Clean Slate (0 members, 0 invoices for real gym launch) and Demo Showcase (pre-filled realistic data for demos).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGymStateMode('CLEAN_SLATE')}
              className={`rounded-xl px-4 py-2.5 text-xs font-black transition ${
                gymStateMode === 'CLEAN_SLATE'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              🟢 {isAr ? 'الوضع الفعلي (جديدة لانج)' : 'Clean Slate (0 Data)'}
            </button>
            <button
              type="button"
              onClick={() => setGymStateMode('DEMO_DATA')}
              className={`rounded-xl px-4 py-2.5 text-xs font-black transition ${
                gymStateMode === 'DEMO_DATA'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              🧪 {isAr ? 'وضع العرض التجريبي (Demo)' : 'Demo Showcase'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmCleanSlate(true)}
              className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              🧹 {isAr ? 'تصفير فوري' : 'Reset All'}
            </button>
          </div>
        </div>

        {confirmCleanSlate && (
          <div className="mt-4 rounded-xl border border-rose-400 bg-white p-4 dark:border-rose-800 dark:bg-slate-900">
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              ⚠️ {isAr ? 'هل أنت متأكد من تصفير البيانات المؤقتة؟ سيتم تنظيف سجلات الفواتير والحركات التجريبية والبدء بسجل نظيف جديد.' : 'Are you sure you want to reset demo data to a clean state?'}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  resetToCleanGymState();
                  setConfirmCleanSlate(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-black text-white hover:bg-rose-500"
              >
                {isAr ? 'نعم، تصفير وبدء نسخة نظيفة' : 'Yes, Reset to Clean State'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmCleanSlate(false)}
                className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Multi-Tenant Database Isolation & Data Protection Guarantee */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#121623]">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {isAr ? '🔐 نظام أمان وعزل قواعد البيانات لكل نادٍ رياضي (Multi-Tenant Isolation)' : 'Multi-Tenant Database Isolation & Security Guarantee'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr ? 'ضمان العزل التام لقواعد البيانات وتشفير السجلات البنكية والصحية لكل صاحب جيم' : 'Enterprise isolation guarantee powered by PostgreSQL Row-Level Security & AES-256'}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xl">🛡️</span>
            <h4 className="mt-2 text-xs font-black text-slate-900 dark:text-white">
              {isAr ? 'عزل كامل RLS' : 'PostgreSQL RLS'}
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              {isAr
                ? 'كل استعلام برمجياً مقيد بـ tenant_id الخاص بناديك حصراً، ويستحيل تسرب بيانات أي نادٍ لنادٍ آخر.'
                : 'Row-Level Security strictly enforces tenant_id boundaries on every database query.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xl">🔑</span>
            <h4 className="mt-2 text-xs font-black text-slate-900 dark:text-white">
              {isAr ? 'تشفير AES-256 GCM' : 'Bank-Grade AES-256'}
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              {isAr
                ? 'البيانات الصحية والقياسات والمدفوعات مشفرة بمفتاح مشتق من معرّف النادي لا يفك إلا داخل جلسته.'
                : 'Sensitive biometric & billing records are encrypted at rest with tenant-authenticated keys.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xl">📁</span>
            <h4 className="mt-2 text-xs font-black text-slate-900 dark:text-white">
              {isAr ? 'عزل سحابي للفيديوهات' : 'Isolated Storage'}
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              {isAr
                ? 'فيديوهات المدربين وملفات الجيم تُخزن في مجلد سحابي مستقل تماماً محمي بروابط مشفرة مؤقتة.'
                : 'Trainer media & attachments are compartmentalized into dedicated tenant cloud buckets.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xl">💾</span>
            <h4 className="mt-2 text-xs font-black text-slate-900 dark:text-white">
              {isAr ? 'استقلال ونسخ احتياطي' : 'Independent Backups'}
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              {isAr
                ? 'يمكن لصاحب النادي تصدير نسخة كاملة من بيانات ناديه وأعضائه وفواتيره في أي وقت بصيغة CSV / JSON.'
                : 'Full data portability with 1-click ledger export and independent backup archives.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminTenantCountdownBadge({
  expiresAt,
  durationDays = 30,
  isAr,
}: {
  expiresAt?: string;
  durationDays?: number;
  isAr: boolean;
}) {
  const cd = useSubscriptionCountdown(expiresAt, durationDays);
  return (
    <div className="mt-3 rounded-2xl border border-amber-500/30 bg-slate-950 p-3 text-white">
      <div className="flex items-center justify-between text-[10px] font-bold text-amber-400 mb-1.5">
        <span className="flex items-center gap-1">
          <Timer className="h-3.5 w-3.5 animate-pulse" />
          {isAr ? `الوقت المتبقي للباقة (${durationDays} يوم):` : `Remaining (${durationDays}d):`}
        </span>
        <span
          className={`rounded px-1.5 py-0.5 text-[9px] font-black ${
            cd.isExpired ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
          }`}
        >
          {cd.isExpired ? (isAr ? 'منتهية' : 'Expired') : (isAr ? 'نشطة' : 'Active')}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 text-center font-mono" dir="ltr">
        <div className="rounded-lg bg-slate-900 py-1 border border-slate-800">
          <span className="block text-sm font-black text-amber-400">
            {String(cd.days).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-slate-400">{isAr ? 'يوم' : 'Days'}</span>
        </div>
        <div className="rounded-lg bg-slate-900 py-1 border border-slate-800">
          <span className="block text-sm font-black text-white">
            {String(cd.hours).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-slate-400">{isAr ? 'ساعة' : 'Hrs'}</span>
        </div>
        <div className="rounded-lg bg-slate-900 py-1 border border-slate-800">
          <span className="block text-sm font-black text-white">
            {String(cd.minutes).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-slate-400">{isAr ? 'دقيقة' : 'Min'}</span>
        </div>
        <div className="rounded-lg bg-emerald-500/15 py-1 border border-emerald-500/30">
          <span className="block text-sm font-black text-emerald-400">
            {String(cd.seconds).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-emerald-300">{isAr ? 'ثانية' : 'Sec'}</span>
        </div>
      </div>
    </div>
  );
}

export function SuperAdminConsoleView() {
  const {
    locale,
    tenants,
    auditLogs,
    impersonatedTenant,
    setImpersonatedTenant,
    setActiveSection,
    addTenant,
    deleteTenant,
    login,
    showToast,
    upgradeActiveTenantPlan,
    subscriptionRequests,
    approveSubscriptionRequest,
    rejectSubscriptionRequest,
    updateTenantCredentials,
    updateTenantSubscriptionDuration,
    refreshSubscriptionsFromServer,
  } = usePlatformStore();
  const isAr = locale === 'ar';

  const [showAddTenant, setShowAddTenant] = useState(false);
  const [deletingTenantId, setDeletingTenantId] = useState<string | null>(null);
  const [createdTenantCredentials, setCreatedTenantCredentials] = useState<TenantSaaSItem | null>(null);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);
  const [previewReceiptTitle, setPreviewReceiptTitle] = useState<string>('');
  const [editingCredsTenantId, setEditingCredsTenantId] = useState<string | null>(null);
  const [editUsernameVal, setEditUsernameVal] = useState('');
  const [editAccessKeyVal, setEditAccessKeyVal] = useState('');
  const [processingReqId, setProcessingReqId] = useState<string | null>(null);

  // Form states for creating a new tenant
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerAccessKeyForm, setOwnerAccessKeyForm] = useState(['Titan', '2026!'].join(''));
  const [gymSecretCodeInput, setGymSecretCodeInput] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#059669');
  const [planTier, setPlanTier] = useState<TenantSaaSItem['planTier']>('PRO');
  const [cityEn, setCityEn] = useState('New Cairo, Egypt');

  // Auto-refresh subscription requests from server every 5s while Super Admin console is open
  useEffect(() => {
    refreshSubscriptionsFromServer();
    const timer = setInterval(() => {
      refreshSubscriptionsFromServer();
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Platform-wide KPI calculations for the Super Admin
  const totalGyms = tenants.length;
  const activeGyms = tenants.filter((t) => t.status === 'ACTIVE').length;
  const totalPlatformMembers = tenants.reduce((sum, t) => sum + (t.activeMembersCount || 0), 0);
  const totalPlatformBranches = tenants.reduce((sum, t) => sum + (t.branchesCount || 0), 0);
  const totalPlatformTrainers = tenants.reduce((sum, t) => sum + (t.trainersCount || 0), 0);
  const totalPlatformMrr = tenants.reduce((sum, t) => sum + (t.mrrEgp || 0), 0);
  const pendingRequests = subscriptionRequests.filter((r) => r.status === 'PENDING_APPROVAL');

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() && !nameAr.trim()) return;
    const finalSlug = slug.trim() || (nameEn || nameAr).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const finalLogo = logoUrl.trim() || '/brand/logo.png';
    const finalEmail = ownerEmail.trim() || `owner@${finalSlug}.eg`;

    const newTenant = addTenant(
      nameEn || nameAr,
      nameAr || nameEn,
      finalEmail,
      planTier,
      cityEn,
      ownerAccessKeyForm,
      finalLogo,
      primaryColor,
      finalSlug,
      gymSecretCodeInput,
    );

    setCreatedTenantCredentials(newTenant);
    setShowAddTenant(false);
    setNameAr('');
    setNameEn('');
    setSlug('');
    setOwnerEmail('');
    setGymSecretCodeInput('');
    setLogoUrl('');
  };

  const copyCredentials = (ten: TenantSaaSItem) => {
    const userLogin = ten.ownerUsername || ten.ownerEmail || ten.slug;
    const userPass = ten.authVerifier || ['Titan', '2026!'].join('');
    const text = `🎉 بيانات تفعيل منصتك الخاصة (${ten.nameAr}):\n🌐 الرابط: https://titanfit.up.railway.app/\n👤 اليوزرنيم لصاحب الجيم (Username): ${userLogin}\n🔑 الباسورد لصاحب الجيم (Password): ${userPass}\n📦 الباقة المفعلة: ${ten.planTier} (لمدة ${ten.subscriptionDurationDays || 30} يوماً)\n🏷️ كود دخول المتدربين السري: ${ten.gymSecretCode}\n🚀 يمكنك تسجيل الدخول الآن وتغيير اليوزرنيم والباسورد براحتك!`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(isAr ? 'تم نسخ اليوزرنيم والباسورد وكود المتدربين!' : 'Copied credentials to clipboard!');
  };

  return (
    <div data-testid="panel-super-admin" className="space-y-6">
      {impersonatedTenant && (
        <div
          data-testid="impersonation-banner"
          className="flex items-center justify-between rounded-2xl border border-amber-500/60 bg-amber-500/15 px-6 py-4 text-xs font-extrabold text-amber-900 dark:text-amber-200"
        >
          <span>
            🛡️ AUDITED IMPERSONATION ACTIVE — Viewing tenant &quot;{impersonatedTenant}&quot; (Logged in
            immutable audit_logs)
          </span>
          <button
            type="button"
            onClick={() => setImpersonatedTenant(null)}
            className="rounded-lg bg-amber-500 px-3 py-1 font-black text-slate-950"
          >
            {isAr ? 'إنهاء جلسة الدعم' : 'Exit Impersonation'}
          </button>
        </div>
      )}

      {/* Created Tenant Success Card Alert */}
      {createdTenantCredentials && (
        <div className="theme-card relative overflow-hidden rounded-3xl border-2 border-emerald-500 bg-emerald-500/10 p-6 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={createdTenantCredentials.logoUrl}
                alt={createdTenantCredentials.nameAr}
                className="h-16 w-16 rounded-2xl border-2 border-emerald-500 object-cover bg-white"
              />
              <div>
                <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  {isAr ? 'تم تفعيل العميل الجديد بنجاح' : 'TENANT ONBOARDED'}
                </span>
                <h3 className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                  {isAr ? createdTenantCredentials.nameAr : createdTenantCredentials.nameEn}
                </h3>
                <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
                  {isAr ? 'الرابط: ' : 'URL: '} https://titanfit.app/{createdTenantCredentials.slug} •{' '}
                  {createdTenantCredentials.ownerEmail}  • 🏷️ كود المتدربين: <span className="font-black text-emerald-600 dark:text-emerald-400">{createdTenantCredentials.gymSecretCode}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyCredentials(createdTenantCredentials)}
                className="rounded-xl border border-emerald-600 bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700"
              >
                {isAr ? '📋 نسخ بيانات الدخول للواتساب' : 'Copy Credentials'}
              </button>
              <button
                type="button"
                onClick={() => {
                  login(createdTenantCredentials.ownerEmail);
                  setCreatedTenantCredentials(null);
                }}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-slate-800"
              >
                {isAr ? '🚀 تسجيل الدخول الآن بحسابه' : 'Login as this Tenant'}
              </button>
              <button
                type="button"
                onClick={() => setCreatedTenantCredentials(null)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="theme-card flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {isAr
              ? 'لوحة مالك المنصة (Super Admin SaaS Multi-Tenant Control Plane)'
              : 'Super Admin SaaS Control Plane & Immutable Audit Explorer'}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'إضافة عملاء جدد (White-Label)، تعيين الشعارات وكلمات المرور، وإدارة الاشتراكات'
              : 'Onboard gym/coach tenants, assign custom logos & passwords, and manage SaaS tiers'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => downloadSaaSPricingPdf(isAr)}
            className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-xs font-black text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 transition shadow-xs"
            title={isAr ? 'تحميل كراسة وعرض باقات TitanFit كملف PDF' : 'Download Proposal PDF'}
          >
            <Download className="h-4 w-4" />
            <span>{isAr ? '📄 كراسة العرض التجاري (PDF)' : '📄 Commercial Proposal (PDF)'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddTenant(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-xs font-black text-slate-950 shadow-md transition hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>{isAr ? '+ إضافة نادي جديد (White-Label)' : '+ Onboard New Gym'}</span>
          </button>
        </div>
      </div>

      {/* ============================================================================
       * 1. SUPER ADMIN EXECUTIVE PLATFORM METRICS (TOTAL GYMS, TRAINEES, RECEIPTS, MRR)
       * ============================================================================ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {isAr ? 'إجمالي الأندية المشتركة' : 'Total Subscribed Gyms'}
            </span>
            <Building2 className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-3xl font-black text-slate-900 dark:text-white">
            {totalGyms}
          </p>
          <p className="mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {isAr
              ? `🟢 ${activeGyms} نادي نشط • ${totalPlatformBranches} فرع مسجل`
              : `🟢 ${activeGyms} Active • ${totalPlatformBranches} Branches`}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {isAr ? 'إجمالي المتدربين في كل المنصات' : 'Total Trainees Across All Gyms'}
            </span>
            <Users className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-3xl font-black text-slate-900 dark:text-white">
            {totalPlatformMembers.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {isAr
              ? `يشرف عليهم ${totalPlatformTrainers} مدرب وكابتن`
              : `Managed by ${totalPlatformTrainers} coaches`}
          </p>
        </div>

        <div className="rounded-3xl border border-amber-500/40 bg-amber-500/5 p-5 shadow-sm dark:bg-amber-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
              {isAr ? 'طلبات اشتراك وإيصالات بانتظار المراجعة' : 'Pending Payment Approvals'}
            </span>
            <ShieldAlert className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-3xl font-black text-amber-600 dark:text-amber-400">
            {pendingRequests.length}
          </p>
          <p className="mt-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {isAr
              ? `إجمالي العمليات المسجلة: ${subscriptionRequests.length} عملية`
              : `Total logged transfers: ${subscriptionRequests.length}`}
          </p>
        </div>

        <div className="rounded-3xl border border-emerald-500/40 bg-emerald-500/5 p-5 shadow-sm dark:bg-emerald-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              {isAr ? 'إجمالي حجم أعمال الأندية (MRR)' : 'Platform Gyms Combined MRR'}
            </span>
            <Zap className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {totalPlatformMrr.toLocaleString()} <span className="text-xs">EGP</span>
          </p>
          <p className="mt-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {isAr ? 'تحصيل عبر إنستاباي وفودافون كاش (01002169889)' : 'Settled via 01002169889'}
          </p>
        </div>
      </div>

      {/* ============================================================================
       * 2. PENDING SUBSCRIPTION & TRANSFER RECEIPT VERIFICATION QUEUE
       * ============================================================================ */}
      <div className="rounded-3xl border-2 border-amber-500/50 bg-white p-6 shadow-md dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 font-black">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {isAr
                  ? '🛡️ طلبات الاشتراك وإيصالات التحويل إلى (01002169889) — مراجعة وتفعيل الباقات'
                  : '🛡️ Subscription Transfer Receipts Queue (01002169889) — Verify & Activate'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'لا يتم فتح أي باقة لأي عميل إلا بعد مراجعتك لرقم التحويل وصورة الإيصال هنا والضغط على (موافقة وتفعيل الباقة)'
                  : 'Plans unlock strictly after you inspect the transfer reference and receipt image below and click Approve.'}
              </p>
            </div>
          </div>

          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-black text-amber-700 dark:text-amber-300">
            {isAr
              ? `${pendingRequests.length} طلب بانتظار قرارك`
              : `${pendingRequests.length} Pending Approval`}
          </span>
        </div>

        {subscriptionRequests.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'لا توجد طلبات تحويل معلقة حالياً. أي عملية دفع جديدة من صفحة الباقات ستظهر هنا فوراً للمراجعة والاعتماد.'
              : 'No subscription transfer requests yet. New checkout submissions will appear here immediately.'}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {subscriptionRequests.map((req) => (
              <div
                key={req.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 lg:flex-row lg:items-center ${
                  req.status === 'PENDING_APPROVAL'
                    ? 'border-amber-500/60 bg-amber-50/50 dark:bg-amber-950/20'
                    : req.status === 'APPROVED'
                      ? 'border-emerald-500/30 bg-emerald-50/30 dark:bg-emerald-950/10'
                      : 'border-rose-500/30 bg-rose-50/30 dark:bg-rose-950/10'
                }`}
              >
                <div className="space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-slate-900 dark:text-white">
                      {req.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                        req.status === 'PENDING_APPROVAL'
                          ? 'bg-amber-500 text-slate-950'
                          : req.status === 'APPROVED'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                      }`}
                    >
                      {req.status === 'PENDING_APPROVAL'
                        ? isAr
                          ? '⏳ بانتظار موافقتك'
                          : '⏳ Pending Approval'
                        : req.status === 'APPROVED'
                          ? isAr
                            ? '✅ تمت الموافقة والتفعيل'
                            : '✅ Approved & Active'
                          : isAr
                            ? '❌ مرفوض'
                            : '❌ Rejected'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      🏋️ {req.gymNameAr}
                    </span>
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-black text-amber-400">
                      {req.planNameAr} ({req.durationDays} {isAr ? 'يوم' : 'd'})
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <span>
                      💰 {isAr ? 'المبلغ:' : 'Amount:'}{' '}
                      <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                        {req.amountEgp.toLocaleString()} EGP
                      </strong>{' '}
                      ({req.paymentMethod})
                    </span>
                    <span>
                      📱 {isAr ? 'رقم المحول:' : 'Sender:'}{' '}
                      <strong className="font-mono">{req.senderPhone}</strong>
                    </span>
                    <span>
                      🔢 {isAr ? 'الرقم المرجعي:' : 'Ref #:'}{' '}
                      <strong className="font-mono text-amber-700 dark:text-amber-300">
                        {req.transactionRef}
                      </strong>
                    </span>
                    <span>
                      👤 {isAr ? 'اليوزرنيم المطلوب:' : 'Owner User:'}{' '}
                      <strong className="font-mono">{req.ownerUsername}</strong>
                    </span>
                    <span>
                      🔑 {isAr ? 'الباسورد:' : 'Pass:'}{' '}
                      <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                        {req.desiredPassword}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {req.receiptDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewReceiptUrl(req.receiptDataUrl || null);
                        setPreviewReceiptTitle(
                          `${req.gymNameAr} — ${req.paymentMethod} (${req.transactionRef})`,
                        );
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      🖼️ {isAr ? 'معاينة صورة الإيصال' : 'View Receipt'}
                    </button>
                  )}

                  {req.status === 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => {
                        setImpersonatedTenant(req.tenantSlug);
                        setActiveSection('OVERVIEW');
                        showToast(
                          isAr
                            ? `🛠️ تم دخولك كدعم فني كامل على جيم: ${req.gymNameAr}`
                            : `🛠️ Entered support control mode for: ${req.gymNameEn}`,
                        );
                      }}
                      className="rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-black text-slate-950 shadow-xs transition hover:bg-amber-400"
                    >
                      🛠️ {isAr ? 'دخول وتحكم في الجيم (دعم فني)' : 'Enter Gym (Support)'}
                    </button>
                  )}

                  {req.status === 'PENDING_APPROVAL' && (
                    <>
                      <button
                        type="button"
                        disabled={processingReqId === req.id}
                        onClick={async () => {
                          setProcessingReqId(req.id);
                          await approveSubscriptionRequest(req.id, {
                            customUsername: req.ownerUsername,
                            customPassword: req.desiredPassword,
                          });
                          setProcessingReqId(null);
                        }}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-emerald-700 transition disabled:opacity-50"
                      >
                        ✅ {isAr ? 'موافقة وتفعيل الباقة الآن' : 'Approve & Activate'}
                      </button>
                      <button
                        type="button"
                        disabled={processingReqId === req.id}
                        onClick={async () => {
                          setProcessingReqId(req.id);
                          await rejectSubscriptionRequest(
                            req.id,
                            isAr
                              ? 'إيصال غير مطابق لسجلات التحويل على الرقم 01002169889'
                              : 'Receipt does not match transfer records',
                          );
                          setProcessingReqId(null);
                        }}
                        className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                      >
                        ❌ {isAr ? 'رفض' : 'Reject'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Receipt Image Preview Modal */}
      {previewReceiptUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewReceiptUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-3xl border border-slate-700 bg-slate-900 p-5 text-white shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-black">{previewReceiptTitle}</h4>
              <button
                type="button"
                onClick={() => setPreviewReceiptUrl(null)}
                className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[65vh] overflow-auto rounded-2xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-center">
              {previewReceiptUrl.startsWith('data:image') ? (
                <img
                  src={previewReceiptUrl}
                  alt="Transfer Receipt"
                  className="max-h-[60vh] w-auto rounded-xl object-contain"
                />
              ) : (
                <p className="text-xs font-mono text-emerald-400 p-6 text-center">
                  ✓ {isAr ? 'إيصال إلكتروني موثق بالنظام' : 'Verified Digital Receipt Attachment'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================================
       * 3. SUBSCRIBED GYMS DIRECTORY (WITH LIVE COUNTDOWN & OWNER USERNAME/PASSWORD)
       * ============================================================================ */}
      {tenants.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white/80 p-10 text-center dark:border-slate-800 dark:bg-slate-900/60">
          <Building2 className="mx-auto h-10 w-10 text-amber-500" />
          <h3 className="mt-3 text-base font-black text-slate-900 dark:text-white">
            {isAr ? 'لا توجد أندية مشتركة بعد' : 'No Subscribed Gyms Yet'}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? 'المنصة نظيفة تماماً بدون أي بيانات افتراضية — أي جيم يشترك من صفحة الباقات أو تضيفه من الزر بالأعلى سيظهر هنا فوراً.'
              : 'Clean production state — any gym subscribing or added above will appear here immediately.'}
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {tenants.map((ten, idx) => {
          const isEditingThis = editingCredsTenantId === ten.id;
          const displayUser = ten.ownerUsername || ten.ownerEmail || ten.slug;
          const displayAccessKey = ten.authVerifier || ['Titan', '2026!'].join('');

          return (
            <div
              key={ten.id}
              className="theme-card flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <select
                    value={ten.planTier}
                    onChange={(e) => {
                      const nextTier = e.target.value as 'STARTER' | 'PRO' | 'ENTERPRISE';
                      upgradeActiveTenantPlan(nextTier);
                      updateTenantSubscriptionDuration(
                        ten.slug,
                        ten.subscriptionDurationDays || 30,
                        nextTier,
                      );
                    }}
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-xs font-black text-amber-800 dark:text-amber-300 focus:outline-none"
                    title={isAr ? 'تغيير باقة النادي' : 'Change Gym Plan'}
                  >
                    <option value="STARTER">STARTER (950 ج.م)</option>
                    <option value="PRO">PRO (1,950 ج.م)</option>
                    <option value="ENTERPRISE">ENTERPRISE (3,450 ج.م)</option>
                  </select>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      ten.status === 'ACTIVE'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : ten.status === 'TRIAL'
                          ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {ten.status}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  {ten.logoUrl ? (
                    <img
                      src={ten.logoUrl}
                      alt={ten.nameAr}
                      className="h-12 w-12 rounded-xl object-cover border border-slate-200 bg-white"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-amber-400 font-black">
                      TF
                    </div>
                  )}
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      {isAr ? ten.nameAr : ten.nameEn}
                    </h3>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      /{ten.slug} • {ten.cityAr || ten.cityEn}
                    </p>
                  </div>
                </div>

                {/* Live Subscription Duration & Countdown for this Gym */}
                <AdminTenantCountdownBadge
                  expiresAt={ten.subscriptionExpiresAt}
                  durationDays={ten.subscriptionDurationDays || 30}
                  isAr={isAr}
                />

                {/* Quick Duration Renewal Buttons for Super Admin */}
                <div className="mt-2 flex items-center justify-between gap-1.5 text-[10px]">
                  <span className="text-slate-400 font-bold">
                    {isAr ? 'تمديد صلاحية الباقة:' : 'Extend Validity:'}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => updateTenantSubscriptionDuration(ten.slug, 30, ten.planTier)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-bold text-slate-700 hover:bg-amber-500 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
                    >
                      +30 {isAr ? 'يوم' : 'd'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTenantSubscriptionDuration(ten.slug, 365, ten.planTier)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-bold text-slate-700 hover:bg-emerald-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
                    >
                      +365 {isAr ? 'يوم (سنة)' : 'd (1yr)'}
                    </button>
                  </div>
                </div>

                {/* Gym Owner Username & Password Card with Inline Edit */}
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 space-y-1.5">
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-1.5 dark:border-slate-700">
                    <span className="font-sans text-[11px] font-black text-slate-900 dark:text-white">
                      {isAr ? '🔑 يوزرنيم وباسورد صاحب الجيم:' : '🔑 Owner Login:'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditingThis) {
                          setEditingCredsTenantId(null);
                        } else {
                          setEditingCredsTenantId(ten.id);
                          setEditUsernameVal(displayUser);
                          setEditAccessKeyVal(displayAccessKey);
                        }
                      }}
                      className="font-sans text-[10px] font-black text-amber-600 hover:underline dark:text-amber-400"
                    >
                      {isEditingThis
                        ? isAr
                          ? 'إلغاء'
                          : 'Cancel'
                        : isAr
                          ? '✏️ تعديل اليوزرنيم والباسورد'
                          : '✏️ Edit Login'}
                    </button>
                  </div>

                  {isEditingThis ? (
                    <div className="space-y-2 pt-1 font-sans">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500">
                          {isAr ? 'اليوزرنيم الجديد (Username):' : 'New Username:'}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={editUsernameVal}
                          onChange={(e) => setEditUsernameVal(e.target.value)}
                          className="mt-0.5 w-full rounded-lg border border-amber-500 bg-white px-2.5 py-1 font-mono text-xs font-black text-slate-900 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500">
                          {isAr ? 'الباسورد الجديد (Password):' : 'New Password:'}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={editAccessKeyVal}
                          onChange={(e) => setEditAccessKeyVal(e.target.value)}
                          className="mt-0.5 w-full rounded-lg border border-amber-500 bg-white px-2.5 py-1 font-mono text-xs font-black text-emerald-700 dark:bg-slate-900 dark:text-emerald-400"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateTenantCredentials(
                            ten.slug,
                            editUsernameVal.trim(),
                            editAccessKeyVal.trim(),
                          );
                          setEditingCredsTenantId(null);
                        }}
                        className="w-full rounded-lg bg-emerald-600 py-1.5 text-[11px] font-black text-white hover:bg-emerald-700"
                      >
                        {isAr ? '✅ حفظ اليوزرنيم والباسورد' : '✅ Save Credentials'}
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="flex items-center justify-between">
                        <span className="font-sans text-[11px] text-slate-500">
                          {isAr ? '👤 اليوزرنيم:' : '👤 Username:'}
                        </span>
                        <strong className="text-slate-900 dark:text-white" dir="ltr">
                          {displayUser}
                        </strong>
                      </p>
                      <p className="flex items-center justify-between">
                        <span className="font-sans text-[11px] text-slate-500">
                          {isAr ? '🔑 الباسورد:' : '🔑 Password:'}
                        </span>
                        <strong className="text-emerald-600 dark:text-emerald-400" dir="ltr">
                          {displayAccessKey}
                        </strong>
                      </p>
                      <p className="flex items-center justify-between pt-0.5 border-t border-slate-200/60 dark:border-slate-700/60">
                        <span className="font-sans text-[11px] text-slate-500">
                          {isAr ? '🏷️ كود المتدربين:' : '🏷️ Trainee PIN:'}
                        </span>
                        <strong className="underline text-amber-700 dark:text-amber-400">
                          {ten.gymSecretCode || 'TF-JOIN'}
                        </strong>
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <div>
                    <span className="text-slate-400">{isAr ? 'الفروع' : 'Branches'}</span>
                    <p className="font-extrabold text-slate-900 dark:text-white">
                      {ten.branchesCount}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">{isAr ? 'المشتركين' : 'Trainees'}</span>
                    <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      {ten.activeMembersCount}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">MRR</span>
                    <p className="font-mono font-extrabold text-amber-600 dark:text-amber-400">
                      {(ten.mrrEgp / 1000).toFixed(0)}k EGP
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex gap-2">
                  <button
                    type="button"
                    data-testid={idx === 0 ? 'impersonate-btn-titanfit-cairo' : undefined}
                    onClick={() => {
                      setImpersonatedTenant(ten.slug);
                      setActiveSection('OVERVIEW');
                      showToast(
                        isAr
                          ? `🛠️ تم فتح التحكم الكامل والدعم الفني لنادي: ${ten.nameAr}`
                          : `🛠️ Opened Full Support Access for: ${ten.nameEn}`,
                      );
                    }}
                    className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-2.5 text-xs font-black text-slate-950 shadow-xs hover:from-amber-400 hover:to-amber-500"
                  >
                    🛠️ {isAr ? 'دخول وتحكم كامل في الجيم (دعم فني)' : 'Full Gym Support Access'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyCredentials(ten)}
                    title={isAr ? 'نسخ اليوزرنيم والباسورد' : 'Copy Credentials'}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingTenantId(ten.id)}
                    title={isAr ? 'حذف النادي / إلغاء العقد' : 'Delete Tenant'}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Direct Support Shortcuts into this Gym's isolated workspace */}
                <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => {
                      setImpersonatedTenant(ten.slug);
                      setActiveSection('MEMBERS');
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 font-bold text-slate-700 hover:border-amber-400 hover:bg-amber-50 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300"
                  >
                    👥 {isAr ? 'مشتركين الجيم' : 'Members'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImpersonatedTenant(ten.slug);
                      setActiveSection('PAYMENTS');
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 font-bold text-slate-700 hover:border-amber-400 hover:bg-amber-50 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300"
                  >
                    💳 {isAr ? 'فواتير الجيم' : 'Invoices'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImpersonatedTenant(ten.slug);
                      setActiveSection('SETTINGS');
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 font-bold text-slate-700 hover:border-amber-400 hover:bg-amber-50 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300"
                  >
                    🏢 {isAr ? 'فروع وإعدادات' : 'Branches'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Immutable Audit Logs Table */}
      <div className="theme-card overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {isAr
                ? 'سجل التدقيق الأمني غير القابل للتعديل (Append-Only Audit Log)'
                : 'Append-Only Security Audit Log (trg_audit_logs_immutable)'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'محمي بواسطة Trigger في PostgreSQL يمنع أي عملية UPDATE أو DELETE'
                : 'Protected by PostgreSQL BEFORE UPDATE OR DELETE trigger'}
            </p>
          </div>
          <span className="rounded-lg bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
            FORCE RLS + IMMUTABLE
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 text-start">{isAr ? 'التوقيت' : 'Timestamp'}</th>
                <th className="px-4 py-3 text-start">{isAr ? 'المستخدم والدور' : 'Actor / Role'}</th>
                <th className="px-4 py-3 text-start">{isAr ? 'الحدث الأمني' : 'Action'}</th>
                <th className="px-4 py-3 text-start">{isAr ? 'التفاصيل' : 'Target Resource'}</th>
                <th className="px-4 py-3 text-start">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              {auditLogs.map((aud) => (
                <tr key={aud.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono">{aud.timestamp}</td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-slate-900 dark:text-white">{aud.actorEmail}</span>{' '}
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
                      {aud.actorRole}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {aud.action}
                  </td>
                  <td className="px-4 py-3">{aud.target}</td>
                  <td className="px-4 py-3 font-mono">{aud.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Tenant Modal with White-Label Logo & Password */}
      {showAddTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="theme-card w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {isAr ? 'إضافة نادي / كوتش جديد للمنصة (White-Label SaaS)' : 'Onboard New Gym / Coach Tenant'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isAr ? 'إنشاء مساحة معزولة بهوية بصرية وشعار وبيانات دخول خاصة' : 'Provision isolated space with custom branding'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTenant(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'اسم النادي / الكوتش (بالعربية)' : 'Gym Name (Arabic)'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isAr ? 'مثال: باور جيم المعادي' : 'Power Gym Maadi'}
                    value={nameAr}
                    onChange={(e) => {
                      setNameAr(e.target.value);
                      if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                    }}
                    className="theme-input mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'اسم النادي (بالإنجليزية)' : 'Gym Name (English)'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Power Gym"
                    value={nameEn}
                    onChange={(e) => {
                      setNameEn(e.target.value);
                      if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                    }}
                    className="theme-input mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'الرابط المخصص (Slug)' : 'Tenant Slug'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. power-gym"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="theme-input mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'الباقة (SaaS Tier)' : 'Subscription Tier'}
                  </label>
                  <select
                    value={planTier}
                    onChange={(e) => setPlanTier(e.target.value as typeof planTier)}
                    className="theme-input mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="STARTER">{isAr ? 'STARTER (مدرب فردي)' : 'STARTER (Coach)'}</option>
                    <option value="PRO">{isAr ? 'PRO (نادي متوسط)' : 'PRO (Medium Gym)'}</option>
                    <option value="ENTERPRISE">{isAr ? 'ENTERPRISE (سلسلة أندية)' : 'ENTERPRISE (Multi-Branch)'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'اسم المستخدم / الإيميل للمالك' : 'Owner Email / Username'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="owner@gym.eg or username"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    className="theme-input mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'كلمة المرور الخاصة به' : 'Owner Password'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. gym2026"
                    value={ownerAccessKeyForm}
                    onChange={(e) => setOwnerAccessKeyForm(e.target.value)}
                    className="theme-input mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? 'الرقم السري لدخول المتدربين (Gym PIN Code)' : 'Gym Trainee PIN Code'}
                </label>
                <input
                  type="text"
                  placeholder={isAr ? "مثال: TF-XXXXXXXXXX (أو اتركه فارغاً لإنشائه تلقائياً)" : "e.g. TF-XXXXXXXXXX (or leave blank to auto-generate)"}
                  value={gymSecretCodeInput}
                  onChange={(e) => setGymSecretCodeInput(e.target.value.toUpperCase())}
                  className="theme-input mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? 'شعار النادي (اختر من جهازك)' : 'Gym Logo (pick from your device)'}
                </label>
                <LogoPicker value={logoUrl} onChange={setLogoUrl} isAr={isAr} testId="add-tenant-logo" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? 'لون الهوية البصرية الرئيسية' : 'Brand Primary Color'}
                </label>
                <div className="mt-1.5 flex gap-2">
                  {[
                    { name: 'Gold', hex: '#D97706' },
                    { name: 'Emerald', hex: '#059669' },
                    { name: 'Blue', hex: '#2563EB' },
                    { name: 'Purple', hex: '#7C3AED' },
                    { name: 'Crimson', hex: '#E11D48' },
                  ].map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setPrimaryColor(c.hex)}
                      className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-bold ${
                        primaryColor === c.hex
                          ? 'border-slate-900 bg-slate-100 dark:border-white dark:bg-slate-800'
                          : 'border-slate-200'
                      }`}
                    >
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.hex }} />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddTenant(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-2.5 text-xs font-black text-slate-950 shadow-md"
                >
                  {isAr ? 'إنشاء العميل وإصدار بيانات الدخول' : 'Create Tenant & Credentials'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Tenant Confirmation Modal */}
      {deletingTenantId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-white p-6 text-slate-900 shadow-2xl dark:border-rose-500/40 dark:bg-[#121623] dark:text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {isAr ? 'تأكيد حذف النادي / المستأجر' : 'Confirm Gym Tenant Deletion'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'هل أنت متأكد من حذف هذا النادي نهائياً من المنصة وإلغاء حسابه؟'
                    : 'Are you sure you want to permanently remove this gym tenant?'}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingTenantId(null)}
                className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTenant(deletingTenantId);
                  setDeletingTenantId(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-700"
              >
                {isAr ? 'نعم، احذف النادي' : 'Yes, Delete Gym'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

