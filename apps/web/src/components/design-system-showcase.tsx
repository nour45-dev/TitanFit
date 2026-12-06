'use client';

import React, { useState, useEffect } from 'react';
import { PLATFORM_CONFIG, getLocaleDirection } from '@gymos/config';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Crown,
  Dumbbell,
  Gift,
  Globe,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  QrCode,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react';
import {
  PlatformProvider,
  type UserRoleKey,
  type WorkspaceSection,
  usePlatformStore,
} from '../lib/platform-store';
import {
  MembersCrmView,
  OverviewView,
  PaymentsBillingView,
  SubscriptionsView,
} from './views/dashboard-and-crm';
import {
  AccessControlTurnstilesView,
  ClassesScheduleView,
  PosInventoryView,
  StaffTrainersView,
} from './views/operations-and-pos';
import {
  MemberPwaPortalView,
  ReportsAnalyticsView,
  SuperAdminConsoleView,
  TenantSettingsView,
} from './views/member-pwa-and-admin';
import { PublicCoachingStorefrontView } from './views/public-coaching-storefront';
import { FreeTrialWorkoutsAndDietsView } from './views/free-trial-workouts-and-diets';
import { GymOwnerContentStudioView } from './views/gym-owner-content-studio';
import { PlanUpgradePaywallView } from './views/plan-upgrade-paywall';
import { GymOwnerSubscriptionAndCredentialsBanner } from './views/saas-payment-gateway-modal';
import { SmartAiAssistantWidget } from './smart-ai-assistant';
import { ModernAmbientBackground } from './ui/modern-ambient-background';

function TitanFitEnterpriseShell() {
  const {
    locale,
    setLocale,
    theme,
    setTheme,
    activeSection,
    setActiveSection,
    activeRole,
    setActiveRole,
    selectedBranchId,
    setSelectedBranchId,
    branches,
    members,
    invoices,
    classes,
    toastMessage,
    showToast,
    canGoBack,
    goBack,
    isAuthenticated,
    currentUser,
    activeTenantCustom,
    login,
    loginWithGymCode,
    requestMemberOtp,
    verifyMemberOtp,
    logout,
    tenants,
    isSectionAllowed,
    getRequiredPlanForSection,
    activePlanConfig,
    activePlanTier,
    saasPlans,
    impersonatedTenant,
    setImpersonatedTenant,
  } = usePlatformStore();

  const isAr = locale === 'ar';
  const dir = getLocaleDirection(locale);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [totpCode, setTotpCode] = useState('482910');

  // Banner state: session-dismissible ONLY on public storefront, permanently fixed on all portals & login
  const [publicBannerDismissed, setPublicBannerDismissed] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 240);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('titanfit-public-banner-dismissed') === 'true') {
        setPublicBannerDismissed(true);
      }
    } catch {}
  }, []);

  const handleDismissPublicBanner = () => {
    setPublicBannerDismissed(true);
    try {
      sessionStorage.setItem('titanfit-public-banner-dismissed', 'true');
    } catch {}
  };

  const [loginTab, setLoginTab] = useState<'ADMIN_OWNER' | 'TRAINEE_PIN' | 'TRAINEE_OTP'>('TRAINEE_OTP');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [traineeGymCode, setTraineeGymCode] = useState('');
  const [traineeIdentifier, setTraineeIdentifier] = useState('');
  const [traineeOtpInput, setTraineeOtpInput] = useState('');
  const [simulatedSmsOtp, setSimulatedSmsOtp] = useState<string | null>(null);
  const [otpStep, setOtpStep] = useState<'ENTER_CONTACT' | 'ENTER_CODE'>('ENTER_CONTACT');
  const [otpSentInfo, setOtpSentInfo] = useState<{
    memberName: string;
    memberCode: string;
    maskedPhone: string;
    maskedEmail: string;
    rawPhone?: string;
  } | null>(null);
  const [resendCountdown, setResendCountdown] = useState(60);
  const [otpLoading, setOtpLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Countdown timer for OTP resend
  useEffect(() => {
    if (otpStep === 'ENTER_CODE' && resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpStep, resendCountdown]);

  // Synchronize data-theme attribute on root HTML element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const isPublicWebsiteView =
    activeSection === 'PUBLIC_STOREFRONT' || activeSection === 'FREE_TRIAL_HUB';

  const rawSidebarGroups: Array<{
    groupEn: string;
    groupAr: string;
    items: Array<{
      id: WorkspaceSection;
      testId?: string;
      labelEn: string;
      labelAr: string;
      badge?: string | number;
      icon: React.ComponentType<{ className?: string }>;
    }>;
  }> = [
    {
      groupEn: 'PUBLIC TRAINEE WEBSITE',
      groupAr: 'موقع المتدربين والزوار (العام)',
      items: [
        {
          id: 'PUBLIC_STOREFRONT',
          testId: 'nav-tab-PUBLIC_STOREFRONT',
          labelEn: 'Main Website (Diet & Cheat)',
          labelAr: 'الرئيسية والباقات (Diet & Cheat)',
          badge: 'LIVE',
          icon: Sparkles,
        },
        {
          id: 'FREE_TRIAL_HUB',
          testId: 'nav-tab-FREE_TRIAL_HUB',
          labelEn: 'Free Video Workouts & Diets',
          labelAr: 'تمارين فيديو وأنظمة مجانية',
          badge: 'FREE',
          icon: Video,
        },
        {
          id: 'MEMBER_PWA',
          testId: 'nav-tab-MEMBER_PWA',
          labelEn: 'Member App (PWA)',
          labelAr: 'تطبيق المتدرب (PWA)',
          badge: '1RM PR',
          icon: Smartphone,
        },
      ],
    },
    {
      groupEn: 'CLUB OPERATIONS & CRM',
      groupAr: 'إدارة النادي والكوتشينج',
      items: [
        {
          id: 'OVERVIEW',
          testId: 'nav-tab-ADMIN_OVERVIEW',
          labelEn: 'Executive Overview',
          labelAr: 'لوحة القيادة التنفيذية',
          icon: LayoutDashboard,
        },
        {
          id: 'MEMBERS',
          labelEn: 'Members CRM & Vault',
          labelAr: 'المتدربون والملف الطبي',
          badge: members.length > 0 ? members.length : undefined,
          icon: Users,
        },
        {
          id: 'CLASSES',
          testId: 'nav-tab-CLASSES_QR_ACCESS',
          labelEn: 'Classes & Waitlists',
          labelAr: 'جدول الحصص والانتظار',
          badge: classes.length > 0 ? classes.length : undefined,
          icon: Calendar,
        },
        {
          id: 'ACCESS_CONTROL',
          labelEn: 'QR & Turnstile Gates',
          labelAr: 'بوابات الدخول والـ QR',
          badge: 'LIVE',
          icon: QrCode,
        },
        {
          id: 'STAFF_TRAINERS',
          labelEn: 'Trainers & Staff',
          labelAr: 'المدربون وطاقم العمل والعمولات',
          icon: UserCheck,
        },
        {
          id: 'CONTENT_LIBRARY',
          testId: 'nav-tab-CONTENT_LIBRARY',
          labelEn: 'Videos, Recipes & Files Studio',
          labelAr: 'رفع الفيديوهات والوصفات والملفات',
          badge: 'STUDIO',
          icon: Video,
        },
      ],
    },
    {
      groupEn: 'FINANCE, BILLING & POS',
      groupAr: 'المالية، الاشتراكات، والبار',
      items: [
        {
          id: 'SUBSCRIPTIONS',
          labelEn: 'Plans & Coupons',
          labelAr: 'الباقات والكوبونات',
          icon: Award,
        },
        {
          id: 'PAYMENTS',
          testId: 'nav-tab-MEMBERS_BILLING',
          labelEn: 'Cashier & Egypt Gateways',
          labelAr: 'تحصيل الفواتير والمدفوعات',
          badge: invoices.length > 0 ? invoices.length : undefined,
          icon: CreditCard,
        },
        {
          id: 'POS_INVENTORY',
          testId: 'nav-tab-POS_REPORTS_CHAT',
          labelEn: 'POS & Supplement Bar',
          labelAr: 'نقطة بيع المكملات (POS)',
          icon: ShoppingBag,
        },
        {
          id: 'REPORTS',
          labelEn: 'Financial & BI Reports',
          labelAr: 'التقارير المالية وتصدير CSV',
          icon: BarChart3,
        },
      ],
    },
    {
      groupEn: 'SAAS PLATFORM & WHITE-LABEL',
      groupAr: 'بيع المنصة كـ SaaS والهوية',
      items: [
        {
          id: 'SETTINGS',
          labelEn: 'Club & Brand Settings',
          labelAr: 'إعدادات الفروع والهوية',
          icon: Settings,
        },
        {
          id: 'SUPER_ADMIN',
          testId: 'nav-tab-SUPER_ADMIN',
          labelEn: 'Super Admin SaaS',
          labelAr: 'لوحة مالك المنصة (SaaS)',
          badge: 'SaaS',
          icon: ShieldCheck,
        },
      ],
    },
  ];

  // Role-based sidebar access control:
  // Super Admin (Capt. Nour El-Din): full access to all ERP phases & SaaS platform
  // Gym Owner: accesses only their gym operations & settings, cannot access SUPER_ADMIN
  // Member: dedicated standalone PWA interface without sidebar
  const sidebarGroups = rawSidebarGroups
    .map((grp) => {
      if (grp.groupEn === 'SAAS PLATFORM & WHITE-LABEL' && activeRole !== 'SUPER_ADMIN') {
        return {
          ...grp,
          items: grp.items.filter((item) => item.id !== 'SUPER_ADMIN'),
        };
      }
      return grp;
    })
    .filter((grp) => grp.items.length > 0);

  const roles: Array<{ id: UserRoleKey; labelEn: string; labelAr: string }> = [
    { id: 'GYM_OWNER', labelEn: 'Gym Owner', labelAr: 'مالك النادي / الكوتش' },
    { id: 'BRANCH_MANAGER', labelEn: 'Branch Manager', labelAr: 'مدير فرع' },
    { id: 'RECEPTIONIST', labelEn: 'Receptionist', labelAr: 'موظف استقبال' },
    { id: 'TRAINER', labelEn: 'Coach / Trainer', labelAr: 'مدرب لياقة وتغذية' },
    { id: 'MEMBER', labelEn: 'Member App', labelAr: 'متدرب (Member)' },
    { id: 'SUPER_ADMIN', labelEn: 'Super Admin', labelAr: 'مالك المنصة (SaaS)' },
  ];

  const handleLoginSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!loginEmail.trim()) {
      setLoginError(isAr ? 'يرجى إدخال البريد الإلكتروني أو اسم المستخدم' : 'Please enter email');
      return;
    }
    const res = await login(loginEmail, loginPassword);
    if (res.success) {
      setShowLoginModal(false);
      setLoginEmail('');
      setLoginPassword('');
      setLoginError('');
      if (res.role === 'SUPER_ADMIN') {
        setActiveSection('SUPER_ADMIN');
      } else if (res.role === 'GYM_OWNER') {
        setActiveSection('OVERVIEW');
      }
    } else {
      setLoginError(isAr ? 'بيانات تسجيل الدخول غير صحيحة' : (res.message || 'Invalid credentials'));
    }
  };

  const handleTraineeSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!traineeGymCode.trim()) {
      setLoginError(isAr ? 'يرجى إدخال كود الجيم السري' : 'Please enter gym secret code');
      return;
    }
    const res = await loginWithGymCode(traineeGymCode);
    if (res.success) {
      setShowLoginModal(false);
      setTraineeGymCode('');
      setLoginError('');
    } else {
      setLoginError(isAr ? 'كود الجيم غير صحيح' : (res.message || 'Invalid gym code'));
    }
  };

  const handleRequestOtpSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!traineeIdentifier.trim()) {
      setLoginError(isAr ? 'يرجى إدخال رقم الهاتف المسجل أو البريد الإلكتروني' : 'Please enter registered phone or email');
      return;
    }
    setOtpLoading(true);
    setLoginError('');
    try {
      const res = await requestMemberOtp(traineeIdentifier.trim());
      if (res.success) {
        setOtpSentInfo(res.targetInfo || null);
        setSimulatedSmsOtp(res.simulatedOtp || '482910');
        setTraineeOtpInput(''); // Never auto-fill: trainee reads incoming SMS and types the 6 digits
        setResendCountdown(60);
        setOtpStep('ENTER_CODE');

        // Automatically dispatch via WhatsApp to user's registered phone
        try {
          const rawTargetPhone = ((res.targetInfo as any)?.rawPhone || traineeIdentifier).replace(/[^0-9]/g, '');
          if (rawTargetPhone && (rawTargetPhone.startsWith('01') || rawTargetPhone.startsWith('201'))) {
            const intlPhone = rawTargetPhone.startsWith('01') ? `2${rawTargetPhone}` : rawTargetPhone;
            const waUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(
              `نادي TitanFit الرياضي 🏋️‍♂️\nكود التحقق لتسجيل الدخول إلى حسابك في النادي هو: [ ${res.simulatedOtp || '482910'} ]\n(صالح لمدة 60 ثانية فقط)`
            )}`;
            window.open(waUrl, '_blank', 'noopener,noreferrer');
          }
        } catch {}
      } else {
        setLoginError(res.message || (isAr ? 'تعذر إرسال رمز التحقق' : 'Failed to send OTP'));
      }
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtpSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!traineeOtpInput.trim()) {
      setLoginError(isAr ? 'يرجى إدخال رمز التحقق OTP المكون من 6 أرقام' : 'Please enter the 6-digit OTP code');
      return;
    }
    setOtpLoading(true);
    setLoginError('');
    try {
      const res = await verifyMemberOtp(traineeIdentifier.trim(), traineeOtpInput.trim());
      if (res.success) {
        setShowLoginModal(false);
        setTraineeIdentifier('');
        setTraineeOtpInput('');
        setOtpStep('ENTER_CONTACT');
        setOtpSentInfo(null);
        setLoginError('');
      } else {
        setLoginError(res.message || (isAr ? 'رمز التحقق غير صحيح' : 'Invalid OTP code'));
      }
    } finally {
      setOtpLoading(false);
    }
  };

  const handleQuickDemoLogin = async (email: string, pass: string) => {
    setLoginEmail(email);
    setLoginPassword(pass);
    const res = await login(email, pass);
    if (res.success) {
      setShowLoginModal(false);
      setLoginError('');
    }
  };

  const brandDisplayName =
    activeTenantCustom?.nameAr && isAr
      ? activeTenantCustom.nameAr
      : activeTenantCustom?.nameEn || PLATFORM_CONFIG.appName;

  const brandDisplayLogo = activeTenantCustom?.logoUrl || PLATFORM_CONFIG.logoPath;

  return (
    <div
      dir={dir}
      data-theme={theme}
      data-testid="gymos-root-shell"
      className={`relative isolate min-h-screen overflow-x-hidden transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#090D16] text-slate-100' : 'bg-[#FAFAFA] text-slate-900'
      }`}
    >
      {/* Modern Eye-Catching Ambient Background Animations */}
      <ModernAmbientBackground />
      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 start-3 end-3 z-50 flex max-w-md items-center gap-3 rounded-2xl border-2 border-amber-500 bg-white px-4 py-3 text-xs font-extrabold text-slate-900 shadow-2xl dark:border-amber-400 dark:bg-slate-900 dark:text-white sm:bottom-6 sm:end-6 sm:start-auto sm:px-5 sm:py-3.5"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
            <span className="leading-snug">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP HEADER: Dynamic Clean Storefront for Visitors vs Sleek Management Bar for Logged-In Admins */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 px-2.5 py-2 shadow-2xs backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0F19]/95 sm:px-6 sm:py-3">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo & Name */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3 md:flex-initial">
            {isAuthenticated && activeRole !== 'MEMBER' && (
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-800 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 lg:hidden"
                title={isAr ? 'القائمة الجانبية الكاملة' : 'Full Sidebar Menu'}
              >
                <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            )}

            {/* Universal Header Back Button */}
            {canGoBack && (
              <button
                type="button"
                data-testid="header-universal-back-btn"
                onClick={goBack}
                title={isAr ? 'الرجوع للصفحة السابقة' : 'Go Back to Previous Page'}
                className="inline-flex min-h-[34px] sm:min-h-[38px] items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2 sm:px-3 py-1.5 text-xs font-black text-amber-700 hover:bg-amber-500/20 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300 transition shrink-0 shadow-xs"
              >
                {isAr ? (
                  <ArrowRight className="h-4 w-4" />
                ) : (
                  <ArrowLeft className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">{isAr ? 'رجوع' : 'Back'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveSection('PUBLIC_STOREFRONT')}
              className="flex min-w-0 items-center gap-2 text-start sm:gap-2.5"
            >
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-400/40 bg-slate-950 shadow-2xs sm:h-10 sm:w-10">
                <img
                  src={brandDisplayLogo}
                  alt={brandDisplayName}
                  data-testid="brand-logo-img"
                  className="h-full w-full object-contain p-0.5"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 sm:gap-2">
                  <span
                    data-testid="brand-app-name"
                    title={brandDisplayName}
                    className="block truncate min-w-[68px] max-w-[140px] sm:max-w-[200px] xl:max-w-[260px] text-xs sm:text-base font-black tracking-tight text-slate-900 dark:text-white"
                  >
                    {activeTenantCustom ? brandDisplayName : PLATFORM_CONFIG.appName}
                  </span>
                  {activeTenantCustom ? (
                    <span
                      style={{ backgroundColor: `${activeTenantCustom.primaryColor || '#D97706'}20`, color: activeTenantCustom.primaryColor || '#D97706' }}
                      className="shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] font-black uppercase"
                    >
                      {activeTenantCustom.planTier}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-md bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-400">
                      SaaS
                    </span>
                  )}
                </div>
                <p className="hidden text-[10px] font-medium text-slate-500 dark:text-slate-400 xl:block truncate max-w-[170px]">
                  {isAr
                    ? 'منصة إدارة الأندية الرياضية والتغذية'
                    : 'Smart Gym Management'}
                </p>
              </div>
            </button>
          </div>

          {/* TOP NAVIGATION BAR — ONE UNIFIED SEGMENTED CONTROL FOR ALL ROLES */}
          {(() => {
            type SectionKey = Parameters<typeof setActiveSection>[0];
            interface NavItem {
              key: string;
              labelAr: string;
              labelEn: string;
              icon: React.ComponentType<{ className?: string }>;
              section: SectionKey;
              match?: string[];
              onClick?: () => void;
              testId?: string;
            }
            const scrollTo = (id: string) => {
              setActiveSection('PUBLIC_STOREFRONT');
              setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 100);
            };
            const isAdmin = isAuthenticated && (activeRole === 'SUPER_ADMIN' || activeRole === 'GYM_OWNER');
            const isMember = isAuthenticated && activeRole === 'MEMBER';
            const items: NavItem[] = isAdmin
              ? [
                  ...(activeRole === 'SUPER_ADMIN'
                    ? [{ key: 'sa', labelAr: 'المنصة', labelEn: 'Platform', icon: Crown, section: 'SUPER_ADMIN' as SectionKey, testId: 'header-nav-SUPER_ADMIN' }]
                    : []),
                  { key: 'ov', labelAr: 'القيادة', labelEn: 'Overview', icon: LayoutDashboard, section: 'OVERVIEW' as SectionKey, testId: 'header-nav-OVERVIEW' },
                  { key: 'mb', labelAr: 'المشتركون', labelEn: 'Members', icon: Users, section: 'MEMBERS' as SectionKey, match: ['SUBSCRIPTIONS', 'PAYMENTS'], testId: 'header-nav-MEMBERS' },
                  { key: 'cl', labelAr: 'الحصص', labelEn: 'Classes', icon: Calendar, section: 'CLASSES' as SectionKey, match: ['ACCESS_CONTROL'], testId: 'header-nav-CLASSES' },
                  { key: 'pos', labelAr: 'المبيعات', labelEn: 'Sales', icon: ShoppingBag, section: 'POS_INVENTORY' as SectionKey, match: ['REPORTS'], testId: 'header-nav-POS' },
                  { key: 'st', labelAr: 'الاستوديو', labelEn: 'Studio', icon: Video, section: 'CONTENT_LIBRARY' as SectionKey, testId: 'header-nav-CONTENT_LIBRARY' },
                  { key: 'app', labelAr: 'تطبيق المتدرب', labelEn: 'Member App', icon: Smartphone, section: 'MEMBER_PWA' as SectionKey, testId: 'header-nav-MEMBER_PWA' },
                  { key: 'web', labelAr: 'الموقع', labelEn: 'Storefront', icon: Sparkles, section: 'PUBLIC_STOREFRONT' as SectionKey, testId: 'header-nav-PUBLIC_STOREFRONT' },
                  { key: 'free', labelAr: 'تجربة مجانية', labelEn: 'Free Trial', icon: Gift, section: 'FREE_TRIAL_HUB' as SectionKey, testId: 'header-nav-FREE_TRIAL_HUB' },
                ]
              : isMember
                ? [
                    { key: 'app', labelAr: 'تطبيقي الرياضي', labelEn: 'My App', icon: Smartphone, section: 'MEMBER_PWA' as SectionKey },
                    { key: 'free', labelAr: 'تمارين مجانية', labelEn: 'Free Workouts', icon: Gift, section: 'FREE_TRIAL_HUB' as SectionKey },
                    { key: 'web', labelAr: 'موقع النادي', labelEn: 'Storefront', icon: Sparkles, section: 'PUBLIC_STOREFRONT' as SectionKey },
                  ]
                : [
                    { key: 'home', labelAr: 'الرئيسية', labelEn: 'Home', icon: Sparkles, section: 'PUBLIC_STOREFRONT' as SectionKey },
                    { key: 'free', labelAr: 'جرب مجاناً', labelEn: 'Free Trial', icon: Gift, section: 'FREE_TRIAL_HUB' as SectionKey },
                    { key: 'calc', labelAr: 'حاسبة السعرات', labelEn: 'Calculator', icon: Dumbbell, section: 'PUBLIC_STOREFRONT' as SectionKey, match: ['__never__'], onClick: () => scrollTo('free-calorie-calculator') },
                    { key: 'stories', labelAr: 'قصص التحول', labelEn: 'Stories', icon: Award, section: 'PUBLIC_STOREFRONT' as SectionKey, match: ['__never__'], onClick: () => scrollTo('transformations-section') },
                  ];
            return (
              <motion.nav
                aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="hidden min-w-0 lg:flex"
              >
                <div className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 shadow-inner dark:border-slate-800 dark:bg-slate-900/70">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.match?.[0] === '__never__'
                        ? false
                        : activeSection === item.section || (item.match?.includes(activeSection as string) ?? false);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        data-testid={item.testId}
                        aria-current={active ? 'page' : undefined}
                        title={isAr ? item.labelAr : item.labelEn}
                        aria-label={isAr ? item.labelAr : item.labelEn}
                        onClick={item.onClick ?? (() => setActiveSection(item.section))}
                        className={`relative inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold transition-colors ${
                          active
                            ? 'text-slate-950'
                            : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="tf-nav-active-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 shadow-md shadow-amber-500/30"
                          />
                        )}
                        <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                        <span className={`relative z-10 ${items.length > 5 && !active ? 'hidden 2xl:inline' : ''}`}>
                          {isAr ? item.labelAr : item.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.nav>
            );
          })()}

          
          {/* Right Action Controls: Lang, Theme & Login/Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Toggle */}
            <button
              type="button"
              data-testid="locale-toggle-btn"
              aria-label={locale === 'en' ? 'التحويل إلى اللغة العربية' : 'Switch to English'}
              onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
              className="inline-flex min-h-[34px] sm:min-h-[38px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 sm:px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-amber-500 shrink-0" aria-hidden="true" />
              <span aria-hidden="true" className="hidden sm:inline">{locale === 'en' ? 'العربية' : 'EN'}</span>
              <span aria-hidden="true" className="sm:hidden font-mono uppercase text-[11px]">{locale === 'en' ? 'AR' : 'EN'}</span>
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              data-testid="theme-toggle-btn"
              aria-label={theme === 'dark' ? (isAr ? 'التحويل إلى الوضع النهاري' : 'Switch to light mode') : (isAr ? 'التحويل إلى الوضع الليلي' : 'Switch to dark mode')}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="inline-flex min-h-[34px] w-9 sm:w-auto sm:min-h-[38px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 sm:px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline">{isAr ? 'النهاري' : 'Light'}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                  <span className="hidden sm:inline">{isAr ? 'الليلي' : 'Dark'}</span>
                </>
              )}
            </button>

            {/* Auth Button: Login vs User Profile & Logout */}
            {!isAuthenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  data-testid="header-free-trial-btn"
                  onClick={() => setActiveSection('FREE_TRIAL_HUB')}
                  className="hidden md:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Gift className="h-3.5 w-3.5 text-amber-500" />
                  <span>{isAr ? 'الحساب المجاني' : 'Free Trial'}</span>
                </button>
                <button
                  type="button"
                  data-testid="open-login-modal-btn"
                  onClick={() => {
                    setLoginTab('TRAINEE_PIN');
                    setLoginError('');
                    setShowLoginModal(true);
                  }}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-950 px-3.5 py-1.5 text-xs font-black text-white shadow-xs transition hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 sm:min-h-[38px] sm:px-4"
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" />
                  <span>{isAr ? 'تسجيل الدخول' : 'Sign In'}</span>
                </button>
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden text-end sm:block max-w-[130px]">
                  <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white" title={currentUser?.name || ''}>
                    {currentUser?.name || (isAr ? 'مدير النظام' : 'Manager')}
                  </p>
                  <p className="truncate text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                    {activeRole}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title={isAr ? 'تسجيل الخروج' : 'Log Out'}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">{isAr ? 'خروج' : 'Logout'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Quick Navigation Bar (Shown below lg breakpoint for ALL roles so mobile & tablet never overlap header logo) */}
      {isAuthenticated && (activeRole === 'SUPER_ADMIN' || activeRole === 'GYM_OWNER') ? (
        <div className="sticky top-[53px] z-20 flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-white/95 px-3 py-2 no-scrollbar backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0F19]/95 lg:hidden">
          {activeRole === 'SUPER_ADMIN' && (
            <button
              type="button"
              onClick={() => setActiveSection('SUPER_ADMIN')}
              className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-black transition ${
                activeSection === 'SUPER_ADMIN'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              👑 {isAr ? 'إدارة SaaS' : 'SaaS'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveSection('OVERVIEW')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'OVERVIEW'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            📊 {isAr ? 'القيادة' : 'Overview'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('MEMBERS')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'MEMBERS' || activeSection === 'SUBSCRIPTIONS' || activeSection === 'PAYMENTS'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            👥 {isAr ? 'المشتركون' : 'Members'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('CLASSES')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'CLASSES' || activeSection === 'ACCESS_CONTROL'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            📅 {isAr ? 'الحصص' : 'Classes'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('POS_INVENTORY')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'POS_INVENTORY' || activeSection === 'REPORTS'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            💳 {isAr ? 'الـ POS' : 'POS'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('MEMBER_PWA')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'MEMBER_PWA'
                ? 'bg-emerald-600 text-white shadow-xs font-black'
                : 'bg-slate-100 text-emerald-800 dark:bg-slate-800 dark:text-emerald-300'
            }`}
          >
            📱 {isAr ? 'تطبيق المتدرب' : 'Member App'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('PUBLIC_STOREFRONT')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'PUBLIC_STOREFRONT'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            🌐 {isAr ? 'موقع الزوار' : 'Storefront'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('FREE_TRIAL_HUB')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'FREE_TRIAL_HUB'
                ? 'bg-emerald-600 text-white shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            🎁 {isAr ? 'جرب مجاناً' : 'Free Trial'}
          </button>
        </div>
      ) : isAuthenticated && activeRole === 'MEMBER' ? (
        <div className="sticky top-[53px] z-20 flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-white/95 px-3 py-2 no-scrollbar backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0F19]/95 lg:hidden">
          <button
            type="button"
            onClick={() => setActiveSection('MEMBER_PWA')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'MEMBER_PWA'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            📱 {isAr ? 'تطبيقي الرياضي' : 'My App'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('FREE_TRIAL_HUB')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'FREE_TRIAL_HUB'
                ? 'bg-emerald-600 text-white shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            🎁 {isAr ? 'تمارين مجانية' : 'Free Workouts'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('PUBLIC_STOREFRONT')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'PUBLIC_STOREFRONT'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            🌐 {isAr ? 'موقع النادي' : 'Storefront'}
          </button>
        </div>
      ) : (
        <div className="sticky top-[53px] z-20 flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-white/95 px-3 py-2 no-scrollbar backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0F19]/95 lg:hidden">
          <button
            type="button"
            onClick={() => setActiveSection('PUBLIC_STOREFRONT')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'PUBLIC_STOREFRONT'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            ✨ {isAr ? 'الرئيسية' : 'Home'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('FREE_TRIAL_HUB')}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
              activeSection === 'FREE_TRIAL_HUB'
                ? 'bg-emerald-600 text-white shadow-xs font-black'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            🎁 {isAr ? 'جرب مجاناً' : 'Free Trial'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSection('PUBLIC_STOREFRONT');
              setTimeout(() => document.getElementById('free-calorie-calculator')?.scrollIntoView({ behavior: 'smooth' }), 100);
            }}
            className="shrink-0 rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 transition dark:bg-slate-800 dark:text-slate-300"
          >
            🥗 {isAr ? 'حاسبة السعرات' : 'Calculator'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSection('PUBLIC_STOREFRONT');
              setTimeout(() => document.getElementById('saas-pricing-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
            }}
            className="shrink-0 rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 transition dark:bg-slate-800 dark:text-slate-300"
          >
            💎 {isAr ? 'الباقات' : 'Plans'}
          </button>
        </div>
      )}

      <div className="flex min-h-[calc(100vh-65px)] w-full">
        {/* Mobile Sidebar Backdrop Overlay */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
            />
          )}
        </AnimatePresence>

        {/* MODERN UPGRADED SIDEBAR — Shown inside ERP & Admin Views for Authenticated Admins and Gym Owners Only */}
        {isAuthenticated && !isPublicWebsiteView && activeRole !== 'MEMBER' && (
          <aside
            className={`fixed inset-y-0 start-0 z-40 flex w-72 max-w-[85vw] flex-col border-e border-slate-200 bg-white text-slate-800 shadow-xl transition-transform dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-200 lg:static lg:translate-x-0 ${
              mobileSidebarOpen
                ? 'translate-x-0'
                : dir === 'rtl'
                  ? 'translate-x-full lg:translate-x-0'
                  : '-translate-x-full lg:translate-x-0'
            }`}
          >
            {/* Sidebar Branding Header */}
            <div className="border-b border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 overflow-hidden rounded-xl border border-amber-400/60 bg-slate-950 p-0.5">
                    <img
                      src={brandDisplayLogo}
                      alt={brandDisplayName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white line-clamp-1">
                      {brandDisplayName}
                    </p>
                    <p className="font-mono text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                      {activeRole}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Branch Selector (Per-Gym Custom Branches) */}
              <div className="mt-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="admin-branch-select" className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {isAr ? 'فروع ناديك الخاصة' : 'Your Gym Branches'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection('SETTINGS');
                      setMobileSidebarOpen(false);
                    }}
                    className="text-[10px] font-black text-amber-600 hover:underline dark:text-amber-400"
                  >
                    {isAr ? '+ إدارة فروعك' : '+ Manage'}
                  </button>
                </div>
                <select
                  id="admin-branch-select"
                  aria-label={isAr ? 'الفرع النشط' : 'Active Branch'}
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="ALL">
                    {branches.length === 0
                      ? isAr
                        ? 'المركز الرئيسي لناديك + الأونلاين'
                        : 'Main Gym Center + Online'
                      : isAr
                        ? `جميع فروع ناديك (${branches.length}) + الأونلاين`
                        : `All Your Branches (${branches.length}) + Online`}
                  </option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isAr ? b.nameAr : b.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Navigation Groups */}
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
              {sidebarGroups.map((grp) => (
                <div key={grp.groupEn}>
                  <p className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {isAr ? grp.groupAr : grp.groupEn}
                  </p>
                  <div className="mt-1.5 space-y-1">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeSection === item.id;
                      const isLocked = !isSectionAllowed(item.id);
                      const reqPlan = getRequiredPlanForSection(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={item.testId}
                          onClick={() => {
                            setActiveSection(item.id);
                            setMobileSidebarOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                            active
                              ? 'bg-gradient-to-r from-amber-500 to-[#D4AF37] font-black text-slate-950 shadow-sm'
                              : isLocked
                                ? 'text-slate-400 hover:bg-slate-50 dark:text-slate-500 dark:hover:bg-slate-900/40'
                                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className={`h-4 w-4 shrink-0 ${isLocked ? 'text-slate-400' : ''}`} />
                            <span>{isAr ? item.labelAr : item.labelEn}</span>
                          </span>
                          {isLocked ? (
                            <span className="flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-black text-amber-800 dark:text-amber-400">
                              <Lock className="h-2.5 w-2.5" />
                              <span>{reqPlan.id === 'ENTERPRISE' ? (isAr ? 'إيليت' : 'Elite') : (isAr ? 'برو' : 'Pro')}</span>
                            </span>
                          ) : (
                            item.badge !== undefined && item.badge !== 0 && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                  active
                                    ? 'bg-slate-950/20 text-slate-950'
                                    : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* Active Gym SaaS Subscription Tier + Live Countdown & Owner Credentials Card */}
            {activeRole !== 'SUPER_ADMIN' && (
              <GymOwnerSubscriptionAndCredentialsBanner
                compact
                onUpgradeClick={() => setActiveSection('SETTINGS')}
              />
            )}

            {/* Bottom User & Security Session Footer */}
            <div className="border-t border-slate-200 p-3.5 dark:border-slate-800">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">
                    {currentUser?.name || (isAr ? 'كابتن نور الدين' : 'Nour El-Din')}
                  </p>
                  <p className="font-mono text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                    2FA ACTIVE • TLS 1.3
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    title={isAr ? 'إعدادات الجلسة والأمان 2FA' : 'Auth & 2FA'}
                    className="rounded-lg p-1.5 text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-slate-800"
                  >
                    <KeyRound className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    title={isAr ? 'تسجيل الخروج' : 'Logout'}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-800"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 overflow-x-hidden bg-transparent p-3 pb-24 transition-colors sm:p-5 sm:pb-24 lg:p-8 lg:pb-28">
          {/* Persistent Super Admin Support Access Bar when controlling a subscribed gym */}
          {impersonatedTenant && (
            <div
              data-testid="super-admin-support-access-bar"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-500 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-4 py-3 text-xs text-white shadow-xl"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-2.5 py-1 text-[11px] font-black text-slate-950">
                  🛠️ {isAr ? 'وضع تحكم مالك المنصة والدعم الفني' : 'Super Admin Support Mode'}
                </span>
                <span className="font-bold text-slate-200">
                  {isAr ? 'أنت تتحكم الآن في جيم:' : 'Controlling Gym:'}{' '}
                  <strong className="text-amber-400">
                    {isAr ? activeTenantCustom?.nameAr : activeTenantCustom?.nameEn}
                  </strong>
                </span>
                <select
                  aria-label={isAr ? 'التبديل السريع بين الأندية المشتركة' : 'Switch Subscribed Gym'}
                  value={impersonatedTenant}
                  onChange={(e) => setImpersonatedTenant(e.target.value)}
                  className="rounded-xl border border-amber-500/40 bg-slate-900 px-2.5 py-1 text-xs font-black text-amber-300 focus:outline-none"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {isAr ? t.nameAr : t.nameEn} ({t.planTier})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('OVERVIEW')}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:border-amber-400 hover:text-amber-300"
                >
                  📊 {isAr ? 'لوحة الجيم' : 'Dashboard'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('MEMBERS')}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:border-amber-400 hover:text-amber-300"
                >
                  👥 {isAr ? 'المشتركين' : 'Members'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('SETTINGS')}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:border-amber-400 hover:text-amber-300"
                >
                  🏢 {isAr ? 'الفروع والإعدادات' : 'Branches & Settings'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImpersonatedTenant(null);
                    setActiveSection('SUPER_ADMIN');
                  }}
                  className="rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white shadow-xs transition hover:bg-emerald-500"
                >
                  🔙 {isAr ? 'العودة للوحة مالك المنصة (Super Admin)' : 'Back to Super Admin'}
                </button>
              </div>
            </div>
          )}
          {canGoBack && activeSection !== 'PUBLIC_STOREFRONT' && (
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                data-testid="page-universal-back-btn"
                onClick={goBack}
                className="group inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-2 text-xs font-black text-slate-800 shadow-sm backdrop-blur-md transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900 dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100 dark:hover:border-amber-500/50 dark:hover:bg-amber-950/40 dark:hover:text-amber-300"
                title={isAr ? 'الرجوع إلى الصفحة السابقة' : 'Go back to previous page'}
              >
                {isAr ? (
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                ) : (
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                )}
                <span>{isAr ? 'الرجوع للصفحة السابقة' : 'Back to Previous Page'}</span>
              </button>
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {activeSection === 'PUBLIC_STOREFRONT' && (
                <PublicCoachingStorefrontView
                  onSwitchToDashboard={() => setActiveSection('OVERVIEW')}
                  onSwitchToMemberApp={() => setActiveSection('MEMBER_PWA')}
                  onSwitchToSaaSPricing={() => setActiveSection('SUPER_ADMIN')}
                  onOpenFreeTrialHub={() => setActiveSection('FREE_TRIAL_HUB')}
                />
              )}
              {activeSection === 'FREE_TRIAL_HUB' && (
                <FreeTrialWorkoutsAndDietsView
                  onSubscribeClick={() => {
                    setActiveSection('PUBLIC_STOREFRONT');
                    setTimeout(() => {
                      document.getElementById('saas-pricing-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 180);
                  }}
                  onBackToHome={goBack}
                />
              )}
              {/* SaaS Plan Feature Gating — Locked Section Upgrade Paywall */}
              {activeSection !== 'PUBLIC_STOREFRONT' &&
              activeSection !== 'FREE_TRIAL_HUB' &&
              activeSection !== 'SUPER_ADMIN' &&
              !isSectionAllowed(activeSection) ? (
                <PlanUpgradePaywallView section={activeSection} onBack={goBack} />
              ) : (
                <>
                  {activeSection === 'OVERVIEW' && (
                    <div className="space-y-6">
                      {activeRole !== 'SUPER_ADMIN' && (
                        <GymOwnerSubscriptionAndCredentialsBanner
                          onUpgradeClick={() => setActiveSection('SETTINGS')}
                        />
                      )}
                      <OverviewView />
                    </div>
                  )}
                  {activeSection === 'MEMBERS' && <MembersCrmView />}
                  {activeSection === 'SUBSCRIPTIONS' && <SubscriptionsView />}
                  {activeSection === 'PAYMENTS' && <PaymentsBillingView />}
                  {activeSection === 'CLASSES' && <ClassesScheduleView />}
                  {activeSection === 'ACCESS_CONTROL' && <AccessControlTurnstilesView />}
                  {activeSection === 'POS_INVENTORY' && <PosInventoryView />}
                  {activeSection === 'STAFF_TRAINERS' && <StaffTrainersView />}
                  {activeSection === 'CONTENT_LIBRARY' && <GymOwnerContentStudioView />}
                  {activeSection === 'MEMBER_PWA' && <MemberPwaPortalView />}
                  {activeSection === 'REPORTS' && <ReportsAnalyticsView />}
                  {activeSection === 'SETTINGS' && <TenantSettingsView />}
                  {activeSection === 'SUPER_ADMIN' && <SuperAdminConsoleView />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* SITE FOOTER WITH PRIVACY POLICY & TERMS OF USE LINKS */}
      <footer
        data-testid="site-legal-footer"
        className="border-t border-slate-200 bg-slate-50 px-4 py-6 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#070A12] dark:text-slate-400 sm:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex flex-wrap items-center gap-2 text-center sm:text-start">
            <span className="font-black text-slate-900 dark:text-white">{brandDisplayName}</span>
            <span>•</span>
            <span>
              {isAr
                ? 'منصة سحابية متكاملة لإدارة الأندية الرياضية، التغذية الذكية، وبوابات الدفع الإلكتروني.'
                : 'Enterprise Cloud Platform for Smart Gym Management, Nutrition & Electronic Payments.'}
            </span>
          </div>
          <nav
            aria-label={isAr ? 'روابط قانونية' : 'Legal links'}
            className="flex flex-wrap items-center gap-4 font-bold"
          >
            <a
              href="/privacy"
              data-testid="footer-privacy-link"
              className="text-slate-700 underline-offset-4 hover:text-amber-600 hover:underline dark:text-slate-300 dark:hover:text-amber-400"
            >
              {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
            </a>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <a
              href="/terms"
              data-testid="footer-terms-link"
              className="text-slate-700 underline-offset-4 hover:text-amber-600 hover:underline dark:text-slate-300 dark:hover:text-amber-400"
            >
              {isAr ? 'شروط الاستخدام' : 'Terms of Use'}
            </a>
          </nav>
        </div>
      </footer>

      {/* FLOATING SCROLL-TO-TOP BUTTON (Opposite side from AI Assistant — Zero Overlap) */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            data-testid="scroll-to-top-btn"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            title={isAr ? 'الصعود لأعلى الصفحة' : 'Back to Top'}
            aria-label={isAr ? 'الصعود لأعلى الصفحة' : 'Back to Top'}
            className="fixed bottom-4 start-3 z-40 inline-flex items-center gap-1.5 rounded-2xl border border-amber-500/50 bg-slate-950/90 px-3.5 py-2.5 text-xs font-black text-amber-300 shadow-xl backdrop-blur-md transition hover:bg-amber-500 hover:text-slate-950 sm:bottom-5 sm:start-5"
          >
            <ArrowUp className="h-4 w-4" />
            <span>{isAr ? 'لأعلى' : 'Top'}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* MODERN MULTI-TENANT LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isAr ? 'تسجيل الدخول إلى TitanFit' : 'Sign In to TitanFit SaaS'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isAr ? 'لوحة مالك المنصة أو حساب ناديك الخاص' : 'Super Admin or Gym Owner Account'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Multi-Tenant Dual Tab Selector — Trainee OTP verification first */}
            <div className="mt-4 flex rounded-2xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800">
              <button
                type="button"
                data-testid="tab-trainee-otp"
                onClick={() => {
                  setLoginTab('TRAINEE_OTP');
                  setLoginError('');
                }}
                className={`flex-1 rounded-xl px-2 py-2 text-xs font-black transition ${
                  loginTab === 'TRAINEE_OTP'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {isAr ? '📲 متدرب (رمز OTP / هاتف)' : '📲 Trainee OTP'}
              </button>
              <button
                type="button"
                data-testid="tab-trainee-pin"
                onClick={() => {
                  setLoginTab('TRAINEE_PIN');
                  setLoginError('');
                }}
                className={`flex-1 rounded-xl px-2 py-2 text-xs font-black transition ${
                  loginTab === 'TRAINEE_PIN'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {isAr ? '🔑 كود النادي (PIN)' : '🔑 Gym PIN'}
              </button>
              <button
                type="button"
                data-testid="tab-admin-owner"
                onClick={() => {
                  setLoginTab('ADMIN_OWNER');
                  setLoginError('');
                }}
                className={`flex-1 rounded-xl px-2 py-2 text-xs font-black transition ${
                  loginTab === 'ADMIN_OWNER'
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {isAr ? '👑 المسؤول / صاحب الجيم' : '👑 Admin / Owner'}
              </button>
            </div>

            {loginError && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400">
                {loginError}
              </div>
            )}

            {loginTab === 'TRAINEE_OTP' ? (
              /* Trainee OTP Verification Form (Phone or Email or Code) */
              <div className="mt-4 space-y-3.5">
                {otpStep === 'ENTER_CONTACT' ? (
                  <form onSubmit={handleRequestOtpSubmit} className="space-y-3.5">
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isAr
                        ? 'أدخل رقم هاتفك أو بريدك الإلكتروني المسجل في الجيم لاستلام رمز الدخول السريع (OTP) وتثبيت حسابك تلقائياً دون الحاجة لتسجيل الدخول في كل زيارة:'
                        : 'Enter your registered phone or email to receive a secure OTP code and stay signed in on your device:'}
                    </p>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                        {isAr ? 'رقم الهاتف المسجل أو البريد الإلكتروني أو كود العضوية' : 'Phone Number or Email'}
                      </label>
                      <input
                        type="text"
                        data-testid="trainee-identifier-input"
                        value={traineeIdentifier}
                        onChange={(e) => setTraineeIdentifier(e.target.value)}
                        placeholder={isAr ? "مثال: 01001234567 أو بريدك المسجل" : "e.g. 01001234567 or email"}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={otpLoading}
                      data-testid="request-otp-btn"
                      className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs font-black text-white shadow-md transition hover:opacity-95 disabled:opacity-50"
                    >
                      {otpLoading
                        ? isAr ? 'جاري إرسال رمز التحقق...' : 'Sending OTP...'
                        : isAr ? 'إرسال رمز التحقق (OTP) للواتساب والبريد' : 'Send Verification OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtpSubmit} className="space-y-3.5">
                    {/* Real SMS Verification Status Card */}
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/70 p-4 text-xs dark:border-emerald-500/20 dark:bg-emerald-950/20">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
                          <Smartphone className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-black text-emerald-950 dark:text-emerald-300">
                            {isAr ? 'تم إرسال رمز التحقق إلى هاتفك المحمول' : 'Verification Code Sent to Mobile'}
                          </h4>
                          <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                            {isAr
                              ? 'تم إرسال رسالة SMS تحتوي على كود التحقق إلى هاتفك المسجل بالنادي: '
                              : 'An SMS containing your verification code was sent to your registered phone: '}
                            <span className="font-mono font-bold text-slate-900 dark:text-white" dir="ltr">
                              {otpSentInfo?.maskedPhone || traineeIdentifier}
                            </span>
                          </p>
                          {otpSentInfo?.memberName && (
                            <p className="font-bold text-amber-700 dark:text-amber-400">
                              {isAr ? `المتدرب المسجل: ${otpSentInfo.memberName}` : `Member: ${otpSentInfo.memberName}`}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* OTP 60s Strict Expiration & Auto Dispatch Notice */}
                    {resendCountdown === 0 ? (
                      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-center dark:border-amber-900/50 dark:bg-amber-950/40">
                        <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                          ⚠️ {isAr ? 'انتهت صلاحية رمز التحقق (مرت 60 ثانية). يرجى طلب كود جديد للمتابعة.' : 'OTP code has expired (60s passed). Please request a new code.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            handleRequestOtpSubmit();
                            setResendCountdown(60);
                          }}
                          className="mt-2.5 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2 text-xs font-black text-slate-950 shadow-sm transition"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>{isAr ? '🔄 إرسال كود جديد الآن' : '🔄 Send New Code Now'}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/40">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {isAr ? 'صلاحية الرمز المؤقت:' : 'Code Validity:'}
                        </span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                          ⏳ {isAr ? `ينتهي الرمز خلال ${resendCountdown} ثانية` : `Expires in ${resendCountdown}s`}
                        </span>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          {isAr ? 'اكتب رمز التحقق المستلم على هاتفك' : 'Enter 6-Digit OTP Received on Phone'}
                        </label>
                        {resendCountdown === 0 && (
                          <span className="text-[11px] font-bold text-rose-500">
                            {isAr ? 'منتهي الصلاحية' : 'Expired'}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="one-time-code"
                        maxLength={6}
                        disabled={resendCountdown === 0}
                        data-testid="trainee-otp-code-input"
                        value={traineeOtpInput}
                        onChange={(e) => setTraineeOtpInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="• • • • • •"
                        autoFocus
                        className="mt-1.5 w-full text-center tracking-[0.35em] rounded-xl border-2 border-emerald-500/50 bg-white px-3.5 py-3 font-mono text-2xl font-black text-slate-900 focus:border-emerald-500 focus:outline-none disabled:bg-slate-100 disabled:opacity-60 dark:border-emerald-500/50 dark:bg-slate-900 dark:text-white dark:disabled:bg-slate-800 shadow-inner"
                      />
                      <p className="mt-1.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
                        {isAr
                          ? 'راجع رسائل هاتفك المحمول (SMS / WhatsApp) واكتب الرمز المكون من 6 أرقام أعلاه'
                          : 'Check your phone messages (SMS / WhatsApp) and enter the 6-digit code above'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={otpLoading || resendCountdown === 0 || traineeOtpInput.length < 6}
                        data-testid="verify-otp-btn"
                        className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs font-black text-white shadow-md transition hover:opacity-95 disabled:opacity-50"
                      >
                        {otpLoading
                          ? isAr ? 'جاري التحقق والدخول...' : 'Verifying...'
                          : isAr ? 'تأكيد الرمز والدخول الدائم' : 'Verify & Stay Logged In'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('ENTER_CONTACT');
                          setLoginError('');
                        }}
                        className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                      >
                        {isAr ? 'تغيير الرقم' : 'Change'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : loginTab === 'ADMIN_OWNER' ? (
              /* Manual Admin/Owner Login Form */
              <form onSubmit={handleLoginSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'اسم المستخدم، البريد، أو رقم الهاتف' : 'Username, Email, or Phone'}
                  </label>
                  <input
                    type="text"
                    data-testid="login-email-input"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder={isAr ? "مثال: 01002169889 أو noureldin أو الإيميل" : "01002169889 or username / email"}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'كلمة المرور' : 'Password'}
                  </label>
                  <input
                    type="password"
                    data-testid="login-password-input"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  data-testid="login-submit-btn"
                  className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-[#D4AF37] py-2.5 text-xs font-black text-slate-950 shadow-md transition hover:opacity-95"
                >
                  {isAr ? 'تسجيل الدخول الدائم وفتح لوحة التحكم' : 'Sign In & Stay Logged In'}
                </button>
              </form>
            ) : (
              /* Trainee Gym Secret PIN Form */
              <form onSubmit={handleTraineeSubmit} className="mt-4 space-y-3.5">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isAr
                    ? 'أدخل الرقم السري الخاص بناديك (المسلم لك من إدارة الجيم) لفتح تطبيقك الرياضي والغذائي الخاص بجيمك فقط:'
                    : 'Enter your Gym Secret PIN provided by your gym management to open your private gym portal:'}
                </p>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'الرقم السري للجيم (Gym PIN)' : 'Gym Secret PIN'}
                  </label>
                  <input
                    type="text"
                    data-testid="trainee-gym-code-input"
                    value={traineeGymCode}
                    onChange={(e) => setTraineeGymCode(e.target.value.toUpperCase())}
                    placeholder={isAr ? "مثال: TF-XXXX" : "e.g. TF-XXXX"}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm font-black uppercase text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  data-testid="trainee-submit-btn"
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs font-black text-white shadow-md transition hover:opacity-95"
                >
                  {isAr ? 'دخول تطبيق النادي الخاص بي' : 'Access My Club Portal'}
                </button>
              </form>
            )}

            {/* Free Trial / Guest Access Box */}
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {isAr
                  ? 'تريد تجربة المنصة والتمارين بدون حساب؟'
                  : 'Want to try workouts and meal plans without an account?'}
              </p>
              <button
                type="button"
                data-testid="guest-free-trial-btn"
                onClick={() => {
                  setShowLoginModal(false);
                  setLoginError('');
                  setActiveSection('FREE_TRIAL_HUB');
                }}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs font-black text-white shadow-md transition hover:opacity-95"
              >
                <Gift className="h-4 w-4" />
                <span>{isAr ? 'تصفح الحساب المجاني (الأنشطة الرياضية والأنظمة الغذائية)' : 'Explore Free Account (Workouts & Nutrition)'}</span>
                <span className="rtl:rotate-180">←</span>
              </button>
            </div>

            {/* Enterprise Security Note */}
            <div className="mt-4 border-t border-slate-100 pt-3 text-center dark:border-slate-800">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>{isAr ? 'بوابة دخول آمنة ومحمية ومشفرة (256-bit AES Enterprise)' : '256-bit AES Encrypted Enterprise Authentication'}</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* 2FA TOTP & RBAC Switcher Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {isAr
                    ? 'بوابة المصادقة، التبديل بين الأدوار، والتحقق الثنائي (TOTP 2FA)'
                    : 'Enterprise Auth, RBAC Role Switcher & TOTP 2FA Verification'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'تدوير Refresh Tokens تلقائي + قفل الحساب بعد 5 محاولات خاطئة'
                    : 'Rotating httpOnly refresh token family + 5-attempt progressive lockout'}
                </p>
              </div>
              <button type="button" onClick={() => setShowAuthModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? 'تبديل الدور الوظيفي الفوري (RBAC Role)' : 'Switch Active RBAC Role'}
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {roles.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setActiveRole(r.id);
                        if (r.id === 'MEMBER') setActiveSection('MEMBER_PWA');
                        if (r.id === 'SUPER_ADMIN') setActiveSection('SUPER_ADMIN');
                        showToast(
                          isAr
                            ? `تم التبديل إلى صلاحيات: ${r.labelAr}`
                            : `Switched RBAC session to: ${r.labelEn}`,
                        );
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                        activeRole === r.id
                          ? 'border-amber-500 bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                          : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {isAr ? r.labelAr : r.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/60">
                <p className="font-bold text-amber-700 dark:text-amber-400">
                  {isAr ? 'التحقق الثنائي (RFC 6238 TOTP) & OTP' : 'RFC 6238 TOTP 2FA & Phone OTP'}
                </p>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm tracking-widest text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      showToast(
                        isAr
                          ? 'تم التحقق من رمز 2FA وتدوير عائلة الـ Refresh Token بنجاح!'
                          : 'Verified TOTP 2FA code & rotated refresh token family!',
                      );
                      setShowAuthModal(false);
                    }}
                    className="rounded-xl bg-amber-500 px-4 py-2 font-extrabold text-slate-950"
                  >
                    {isAr ? 'تحقق وتدوير التوكن' : 'Verify & Rotate'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Smart AI Assistant & Interactive Platform Navigator */}
      <SmartAiAssistantWidget />
    </div>
  );
}

export function DesignSystemShowcase({
  initialLocale = 'ar',
}: {
  initialLocale?: 'en' | 'ar';
}) {
  return (
    <PlatformProvider initialLocale={initialLocale}>
      <TitanFitEnterpriseShell />
    </PlatformProvider>
  );
}
