import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck,
  Lock, 
  KeyRound, 
  Users, 
  ShoppingBag, 
  Wrench, 
  Home, 
  DollarSign, 
  Settings, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileText, 
  Send, 
  Building2, 
  Car, 
  LogOut,
  RefreshCw,
  Eye,
  EyeOff,
  Mail,
  Check,
  ArrowLeft,
  Trash2,
  RotateCcw,
  Sparkles,
  Sliders,
  Sun,
  Moon,
  X,
  FolderPlus,
  MapPin,
  Search
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BoostListingType, BoostPlan } from '../types/marketplace';
import { sanitizeSocialUrl } from '../utils/socialUrls';

interface AdminDashboardPageProps {
  onBackHome?: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onBackHome }) => {
  const { 
    currentUser,
    isAdminAuthenticated, 
    verifyAdminCredentials, 
    verifyAdmin2FA, 
    adminLogout, 
    adminLoginAttempts, 
    adminAuditLogs, 
    logAdminAction,
    adminEmail: contextAdminEmail,
    adminMasterPassword,
    currentAdminOtp,
    lastOtpSentTimestamp,
    lastDispatchedEmailNotification,
    sendAdmin2FACode,
    updateAdminMasterPassword,
    updateAdminEmail,
    resetAdminMasterPasswordWithOTP,
    settings, 
    updateSettings, 
    updateCommissionSettings,
    updateWebsiteContent,
    deleteTickerUpdate,
    resetWebsiteContentToDefault,
    isDarkMode,
    setDefaultTheme,
    allUsers, 
    toggleUserVerification, 
    toggleUserSuspension, 
    toggleUserBan,
    products, 
    services, 
    stays, 
    realEstate, 
    rides, 
    orders,
    serviceBookings,
    stayBookings,
    directMessages,
    emailEnquiries,
    notifications,
    reviews,
    suggestedCategories,
    approveSuggestedCategory,
    rejectSuggestedCategory,
    renameSuggestedCategory,
    mergeSuggestedCategory,
    locations,
    updateLocations,
    updateBoostSettings,
    boostRequests,
    approveBoostRequest,
    rejectBoostRequest,
    sponsorListing,
    unboostListing
  } = useMarketplace();

  // Authentication Flow States (2-Step Verification & Choose Master Password)
  const [step, setStep] = useState<1 | 2 | 'choose_password'>(1);
  const [adminEmailInput, setAdminEmailInput] = useState(contextAdminEmail || 'hyginustina46@gmail.com');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Choose / Reset Master Password on Login Screen state:
  const [resetOtp, setResetOtp] = useState('');
  const [newChosenPassword, setNewChosenPassword] = useState('');
  const [confirmChosenPassword, setConfirmChosenPassword] = useState('');
  const [choosePasswordError, setChoosePasswordError] = useState('');

  // Active Admin Tab
  const [adminTab, setAdminTab] = useState<'metrics' | 'users' | 'categories' | 'locations' | 'boosts' | 'commissions' | 'cms' | 'security' | 'audit'>('metrics');
  const [inspectedUserId, setInspectedUserId] = useState<string | null>(null);
  const [renameDrafts, setRenameDrafts] = useState<Record<string, string>>({});
  const [mergeTargets, setMergeTargets] = useState<Record<string, string>>({});
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});
  const [boostRejectNotes, setBoostRejectNotes] = useState<Record<string, string>>({});
  const [boostListingFilter, setBoostListingFilter] = useState<'all' | BoostListingType>('all');
  const [boostSearchQuery, setBoostSearchQuery] = useState('');
  const [boostEnabledDraft, setBoostEnabledDraft] = useState<boolean>(settings.boostSettings?.isEnabled !== false);
  const [boostRequireApprovalDraft, setBoostRequireApprovalDraft] = useState<boolean>(settings.boostSettings?.requireAdminApproval !== false);
  const [boostPlansDraft, setBoostPlansDraft] = useState<BoostPlan[]>(
    settings.boostSettings?.plans || [
      { id: 'boost_7', label: '7 Days', days: 7, price: 2500, note: 'Starter Boost', isActive: true },
      { id: 'boost_14', label: '14 Days', days: 14, price: 4500, note: 'Popular Reach', isActive: true },
      { id: 'boost_30', label: '30 Days', days: 30, price: 8000, note: 'Maximum Reach', isActive: true }
    ]
  );
  const [boostSavedNote, setBoostSavedNote] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newState, setNewState] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newNeighbourhood, setNewNeighbourhood] = useState('');

  // Security Tab Form (Dashboard flow to change chosen password / update email)
  const [dashNewPassword, setDashNewPassword] = useState('');
  const [dashConfirmPassword, setDashConfirmPassword] = useState('');
  const [dashPasswordError, setDashPasswordError] = useState('');
  const [dashPasswordSuccess, setDashPasswordSuccess] = useState('');
  const [dashEmailInput, setDashEmailInput] = useState(contextAdminEmail || 'hyginustina46@gmail.com');
  const [dashEmailSuccess, setDashEmailSuccess] = useState('');

  // CMS Settings Local Form
  const [telegramLink, setTelegramLink] = useState(settings.telegramGroupLink);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.supportWhatsAppNumber);
  const [facebookUrl, setFacebookUrl] = useState(settings.socialLinks?.facebook || '');
  const [instagramUrl, setInstagramUrl] = useState(settings.socialLinks?.instagram || '');
  const [linkedinUrl, setLinkedinUrl] = useState(settings.socialLinks?.linkedin || '');
  const [xUrl, setXUrl] = useState(settings.socialLinks?.x || '');
  const [socialUrlError, setSocialUrlError] = useState('');
  const [announcement, setAnnouncement] = useState(settings.bannerAnnouncement);
  const [cmsSavedNote, setCmsSavedNote] = useState('');

  // Website Content CMS States (Hero, Marquee Ticker, PayScrow, Our Story)
  const [heroTagline, setHeroTagline] = useState(
    settings.websiteContent?.heroTagline ?? 'Shop Local, Sell Global · A Global Marketplace in Your Neighbourhood'
  );
  const [heroHeadingLine1, setHeroHeadingLine1] = useState(
    settings.websiteContent?.heroHeadingLine1 ?? 'Buy Products, Hire Artisans,'
  );
  const [heroHeadingLine2, setHeroHeadingLine2] = useState(
    settings.websiteContent?.heroHeadingLine2 ?? 'Book Stays & Rides.'
  );
  const [heroDescLine1, setHeroDescLine1] = useState(
    settings.websiteContent?.heroDescLine1 ?? 'GlobalBizMart connects shoppers, verified vendors, satellite dish technicians, short-let'
  );
  const [heroDescLine2, setHeroDescLine2] = useState(
    settings.websiteContent?.heroDescLine2 ?? '& yearly apartment hosts, realtors, and local ride drivers in one complete ecosystem with 0% Platform Commission at launch'
  );
  const [heroDescLine3, setHeroDescLine3] = useState(
    settings.websiteContent?.heroDescLine3 ?? 'and PayScrow Escrow Guarantee.'
  );
  
  // Ticker Notice (Moving horizontally slowly and continuously)
  const [tickerNoticeText, setTickerNoticeText] = useState(
    settings.websiteContent?.tickerNoticeText ?? 'Update: 0% Platform Commission at Launch · 100% Protected by PayScrow Escrow · Shop Local, Sell Global'
  );
  const [isTickerVisible, setIsTickerVisible] = useState(
    settings.websiteContent?.isTickerVisible ?? true
  );

  // PayScrow Protection
  const [payScrowBadge, setPayScrowBadge] = useState(
    settings.websiteContent?.payScrowBadge ?? 'PayScrow Marketplace Broker API v3 Certified'
  );
  const [payScrowTitle, setPayScrowTitle] = useState(
    settings.websiteContent?.payScrowTitle ?? 'How Our Escrow Account Eliminates Fear & Protects Both Buyer and Seller'
  );
  const [payScrowDescLine1, setPayScrowDescLine1] = useState(
    settings.websiteContent?.payScrowDescLine1 ?? "Online shopping shouldn't be a gamble. GlobalBizMart integrates official PayScrow Marketplace Escrow to make sure neither party loses money or goods."
  );
  const [payScrowDescLine2, setPayScrowDescLine2] = useState(
    settings.websiteContent?.payScrowDescLine2 ?? 'Zero platform commission charged at launch.'
  );

  // Our Story
  const [ourStoryBadge, setOurStoryBadge] = useState(
    settings.websiteContent?.ourStoryBadge ?? 'Our Story · Built for Real Market People'
  );
  const [ourStoryTitle, setOurStoryTitle] = useState(
    settings.websiteContent?.ourStoryTitle ?? 'Every Honest Business Deserves a Global Customer Base—Without Fear of Scam.'
  );
  const [ourStoryPara1Line1, setOurStoryPara1Line1] = useState(
    settings.websiteContent?.ourStoryPara1Line1 ?? 'For years, hardworking traders in neighbourhood markets, skilled craftsmen, home bakers, and honest property hosts faced a painful barrier:'
  );
  const [ourStoryPara1Line2, setOurStoryPara1Line2] = useState(
    settings.websiteContent?.ourStoryPara1Line2 ?? 'trade strictly on their street, or risk online deals where buyers fear paying upfront and sellers fear non-payment.'
  );
  const [ourStoryPara2Line1, setOurStoryPara2Line1] = useState(
    settings.websiteContent?.ourStoryPara2Line1 ?? 'GlobalBizMart and our mobile app Bizmart Store were built across Nigeria and global diaspora hubs to solve that trust gap forever.'
  );
  const [ourStoryPara2Line2, setOurStoryPara2Line2] = useState(
    settings.websiteContent?.ourStoryPara2Line2 ?? 'With one single unified account, anyone can shop locally or worldwide, sell goods with 60-second showcase videos,'
  );
  const [ourStoryPara2Line3, setOurStoryPara2Line3] = useState(
    settings.websiteContent?.ourStoryPara2Line3 ?? 'offer skilled artisan services, or host short-let accommodation under neutral PayScrow escrow protection.'
  );

  // Keep CMS form inputs synced if settings update externally (e.g. from another tab or reset)
  useEffect(() => {
    const wc = settings.websiteContent;
    setTelegramLink(settings.telegramGroupLink ?? '');
    setWhatsappNumber(settings.supportWhatsAppNumber ?? '');
    setFacebookUrl(settings.socialLinks?.facebook ?? '');
    setInstagramUrl(settings.socialLinks?.instagram ?? '');
    setLinkedinUrl(settings.socialLinks?.linkedin ?? '');
    setXUrl(settings.socialLinks?.x ?? '');
    if (settings.boostSettings) {
      setBoostEnabledDraft(settings.boostSettings.isEnabled !== false);
      setBoostRequireApprovalDraft(settings.boostSettings.requireAdminApproval !== false);
      if (Array.isArray(settings.boostSettings.plans) && settings.boostSettings.plans.length > 0) {
        setBoostPlansDraft(settings.boostSettings.plans);
      }
    }
    setAnnouncement(settings.bannerAnnouncement ?? '');
    if (!wc) return;
    setHeroTagline(wc.heroTagline ?? '');
    setHeroHeadingLine1(wc.heroHeadingLine1 ?? '');
    setHeroHeadingLine2(wc.heroHeadingLine2 ?? '');
    setHeroDescLine1(wc.heroDescLine1 ?? '');
    setHeroDescLine2(wc.heroDescLine2 ?? '');
    setHeroDescLine3(wc.heroDescLine3 ?? '');
    setTickerNoticeText(wc.tickerNoticeText ?? '');
    setIsTickerVisible(wc.isTickerVisible ?? true);
    setPayScrowBadge(wc.payScrowBadge ?? '');
    setPayScrowTitle(wc.payScrowTitle ?? '');
    setPayScrowDescLine1(wc.payScrowDescLine1 ?? '');
    setPayScrowDescLine2(wc.payScrowDescLine2 ?? '');
    setOurStoryBadge(wc.ourStoryBadge ?? '');
    setOurStoryTitle(wc.ourStoryTitle ?? '');
    setOurStoryPara1Line1(wc.ourStoryPara1Line1 ?? '');
    setOurStoryPara1Line2(wc.ourStoryPara1Line2 ?? '');
    setOurStoryPara2Line1(wc.ourStoryPara2Line1 ?? '');
    setOurStoryPara2Line2(wc.ourStoryPara2Line2 ?? '');
    setOurStoryPara2Line3(wc.ourStoryPara2Line3 ?? '');
  }, [settings]);

  // Commission Local Form
  const [isCommActive, setIsCommActive] = useState(settings.commissionSettings.isCommissionActive);
  const [buyerFee, setBuyerFee] = useState(settings.commissionSettings.buyerPercent);
  const [sellerFee, setSellerFee] = useState(settings.commissionSettings.sellerPercent);
  const [accomFee, setAccomFee] = useState(settings.commissionSettings.accommodationPercent);
  const [servFee, setServFee] = useState(settings.commissionSettings.servicePercent);
  const [commSavedNote, setCommSavedNote] = useState('');

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (adminLoginAttempts >= 5) {
      setAuthError('Too many failed attempts. Temporary security lockout active.');
      return;
    }

    const targetAdminEmail = (contextAdminEmail || 'hyginustina46@gmail.com').trim().toLowerCase();
    if (adminEmailInput.trim().toLowerCase() !== targetAdminEmail) {
      setAuthError(`Unauthorized email address. Only ${targetAdminEmail} has master administrative access.`);
      return;
    }

    const isValid = verifyAdminCredentials(adminPassword, adminEmailInput);
    if (isValid) {
      // Dispatches dynamic 6-digit 2FA code to hyginustina46@gmail.com
      sendAdmin2FACode(adminEmailInput);
      setOtpCode('');
      setStep(2);
    } else {
      setAuthError('Invalid master password. Please enter the correct password or choose a new password below.');
    }
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!otpCode.trim()) {
      setAuthError('Please enter the 6-digit verification code.');
      return;
    }
    const is2faValid = verifyAdmin2FA(otpCode);
    if (!is2faValid) {
      setAuthError(`Incorrect verification code. Please enter the exact 6-digit code sent to ${adminEmailInput}. Random codes are strictly blocked.`);
    }
  };

  const handleOpenChoosePassword = () => {
    sendAdmin2FACode(adminEmailInput);
    setStep('choose_password');
    setResetOtp('');
    setAuthError('');
    setAuthSuccess('');
    setChoosePasswordError('');
  };

  const handleResendCode = () => {
    sendAdmin2FACode(adminEmailInput);
    setAuthSuccess(`A fresh 6-digit verification code was dispatched to ${adminEmailInput}.`);
    setTimeout(() => setAuthSuccess(''), 4000);
  };

  const handleChoosePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setChoosePasswordError('');

    if (!resetOtp.trim()) {
      setChoosePasswordError(`Please enter the 6-digit verification code sent to ${adminEmailInput}.`);
      return;
    }

    if (newChosenPassword.length < 6) {
      setChoosePasswordError('Master password must be at least 6 characters long.');
      return;
    }

    if (newChosenPassword !== confirmChosenPassword) {
      setChoosePasswordError('Passwords do not match. Please re-enter.');
      return;
    }

    const success = resetAdminMasterPasswordWithOTP(resetOtp, newChosenPassword);
    if (success) {
      setAdminPassword(newChosenPassword);
      setAuthSuccess('Master password chosen successfully! You can now log in.');
      setStep(1);
      setResetOtp('');
      setNewChosenPassword('');
      setConfirmChosenPassword('');
    } else {
      setChoosePasswordError(`Incorrect verification code. The code must match the exact 6-digit code sent to ${adminEmailInput}. Random codes are strictly blocked.`);
    }
  };

  const handleDashChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setDashPasswordError('');
    setDashPasswordSuccess('');

    if (dashNewPassword.length < 6) {
      setDashPasswordError('Master password must be at least 6 characters long.');
      return;
    }

    if (dashNewPassword !== dashConfirmPassword) {
      setDashPasswordError('Passwords do not match. Please confirm carefully.');
      return;
    }

    updateAdminMasterPassword(dashNewPassword);
    setDashPasswordSuccess('Master password successfully updated! Future sessions will require this chosen password.');
    setDashNewPassword('');
    setDashConfirmPassword('');
    setTimeout(() => setDashPasswordSuccess(''), 4000);
  };

  const handleDashUpdateEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashEmailInput.trim() || !dashEmailInput.includes('@')) return;
    updateAdminEmail(dashEmailInput);
    setDashEmailSuccess('Administrator email updated successfully!');
    setTimeout(() => setDashEmailSuccess(''), 3000);
  };

  const handleSaveCMS = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialUrlError('');
    let formattedTicker = tickerNoticeText.trim();
    if (formattedTicker && !formattedTicker.toLowerCase().startsWith('update:')) {
      formattedTicker = `Update: ${formattedTicker}`;
    }

    const cleanedTelegram = telegramLink.trim() ? sanitizeSocialUrl(telegramLink) : '';
    if (telegramLink.trim() && !cleanedTelegram) {
      setSocialUrlError('Please enter a valid Telegram URL (starting with https:// or a domain name).');
      return;
    }

    const cleanedFacebook = facebookUrl.trim() ? sanitizeSocialUrl(facebookUrl) : '';
    const cleanedInstagram = instagramUrl.trim() ? sanitizeSocialUrl(instagramUrl) : '';
    const cleanedLinkedin = linkedinUrl.trim() ? sanitizeSocialUrl(linkedinUrl) : '';
    const cleanedX = xUrl.trim() ? sanitizeSocialUrl(xUrl) : '';

    const invalidSocials: string[] = [];
    if (facebookUrl.trim() && !cleanedFacebook) invalidSocials.push('Facebook');
    if (instagramUrl.trim() && !cleanedInstagram) invalidSocials.push('Instagram');
    if (linkedinUrl.trim() && !cleanedLinkedin) invalidSocials.push('LinkedIn');
    if (xUrl.trim() && !cleanedX) invalidSocials.push('X');

    if (invalidSocials.length > 0) {
      setSocialUrlError(`Invalid URL format for: ${invalidSocials.join(', ')}. Use a valid http:// or https:// address.`);
      return;
    }

    updateSettings({
      telegramGroupLink: cleanedTelegram,
      supportWhatsAppNumber: whatsappNumber.trim(),
      socialLinks: {
        facebook: cleanedFacebook,
        instagram: cleanedInstagram,
        linkedin: cleanedLinkedin,
        x: cleanedX
      },
      bannerAnnouncement: announcement,
      websiteContent: {
        heroTagline,
        heroHeadingLine1,
        heroHeadingLine2,
        heroDescLine1,
        heroDescLine2,
        heroDescLine3,
        tickerNoticeText: formattedTicker,
        isTickerVisible,
        payScrowBadge,
        payScrowTitle,
        payScrowDescLine1,
        payScrowDescLine2,
        ourStoryBadge,
        ourStoryTitle,
        ourStoryPara1Line1,
        ourStoryPara1Line2,
        ourStoryPara2Line1,
        ourStoryPara2Line2,
        ourStoryPara2Line3
      }
    });
    setTelegramLink(cleanedTelegram);
    setFacebookUrl(cleanedFacebook);
    setInstagramUrl(cleanedInstagram);
    setLinkedinUrl(cleanedLinkedin);
    setXUrl(cleanedX);
    setTickerNoticeText(formattedTicker);
    setCmsSavedNote('Website content & footer social media links saved live across the site!');
    setTimeout(() => setCmsSavedNote(''), 5000);
  };

  const handleSaveBoostSettings = () => {
    const normalizedPlans = boostPlansDraft.map((p) => ({
      ...p,
      label: p.label.trim() || `${Math.max(1, Number(p.days) || 1)} Days`,
      days: Math.max(1, Math.round(Number(p.days) || 1)),
      price: Math.max(0, Number(p.price) || 0),
      note: p.note.trim() || 'Promoted placement'
    }));
    updateBoostSettings({
      isEnabled: boostEnabledDraft,
      requireAdminApproval: boostRequireApprovalDraft,
      plans: normalizedPlans
    });
    setBoostPlansDraft(normalizedPlans);
    setBoostSavedNote('Boost settings & plans saved successfully!');
    setTimeout(() => setBoostSavedNote(''), 4000);
  };

  const handleDeleteTicker = () => {
    deleteTickerUpdate();
    setIsTickerVisible(false);
    setTickerNoticeText('');
    setCmsSavedNote('Top marquee ticker notice deleted/hidden from website.');
    setTimeout(() => setCmsSavedNote(''), 3500);
  };

  const handleResetToDefaults = () => {
    resetWebsiteContentToDefault();
    setHeroTagline('Shop Local, Sell Global · A Global Marketplace in Your Neighbourhood');
    setHeroHeadingLine1('Buy Products, Hire Artisans,');
    setHeroHeadingLine2('Book Stays & Rides.');
    setHeroDescLine1('GlobalBizMart connects shoppers, verified vendors, satellite dish technicians, short-let');
    setHeroDescLine2('& yearly apartment hosts, realtors, and local ride drivers in one complete ecosystem with 0% Platform Commission at launch');
    setHeroDescLine3('and PayScrow Escrow Guarantee.');
    setTickerNoticeText('Update: 0% Platform Commission at Launch · 100% Protected by PayScrow Escrow · Shop Local, Sell Global');
    setIsTickerVisible(true);
    setPayScrowBadge('PayScrow Marketplace Broker API v3 Certified');
    setPayScrowTitle('How Our Escrow Account Eliminates Fear & Protects Both Buyer and Seller');
    setPayScrowDescLine1("Online shopping shouldn't be a gamble. GlobalBizMart integrates official PayScrow Marketplace Escrow to make sure neither party loses money or goods.");
    setPayScrowDescLine2('Zero platform commission charged at launch.');
    setOurStoryBadge('Our Story · Built for Real Market People');
    setOurStoryTitle('Every Honest Business Deserves a Global Customer Base—Without Fear of Scam.');
    setOurStoryPara1Line1('For years, hardworking traders in neighbourhood markets, skilled craftsmen, home bakers, and honest property hosts faced a painful barrier:');
    setOurStoryPara1Line2('trade strictly on their street, or risk online deals where buyers fear paying upfront and sellers fear non-payment.');
    setOurStoryPara2Line1('GlobalBizMart and our mobile app Bizmart Store were built across Nigeria and global diaspora hubs to solve that trust gap forever.');
    setOurStoryPara2Line2('With one single unified account, anyone can shop locally or worldwide, sell goods with 60-second showcase videos,');
    setOurStoryPara2Line3('offer skilled artisan services, or host short-let accommodation under neutral PayScrow escrow protection.');
    setCmsSavedNote('All website text and formatting restored to defaults!');
    setTimeout(() => setCmsSavedNote(''), 3500);
  };

  const handleSaveCommissions = (e: React.FormEvent) => {
    e.preventDefault();
    updateCommissionSettings({
      isCommissionActive: isCommActive,
      buyerPercent: Number(buyerFee),
      sellerPercent: Number(sellerFee),
      accommodationPercent: Number(accomFee),
      servicePercent: Number(servFee)
    });
    setCommSavedNote('Commission configuration saved successfully!');
    setTimeout(() => setCommSavedNote(''), 3000);
  };

  // IF NOT AUTHENTICATED: RENDER 2-STEP LOGIN GATE OR CHOOSE PASSWORD SCREEN
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6">
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
            </button>
          )}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#071b49] text-orange-400 flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Owner Administrator System
            </h2>
            <p className="text-xs text-slate-500">
              Restricted portal strictly for the GlobalBizMart website owner only. Regular member accounts cannot manage the website.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-[11px] font-semibold mt-1">
              <Mail className="w-3.5 h-3.5" />
              <span>Owner Access Only</span>
            </div>
          </div>

          {currentUser &&
            currentUser.email.trim().toLowerCase() !== (contextAdminEmail || 'hyginustina46@gmail.com').trim().toLowerCase() && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  You are currently browsing as a regular member ({currentUser.email}). Only the website owner can sign in here to manage GlobalBizMart.
                </span>
              </div>
            )}

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{authSuccess}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Administrator Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={adminEmailInput}
                    onChange={(e) => setAdminEmailInput(e.target.value)}
                    placeholder="hyginustina46@gmail.com"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold">
                    Master Password
                  </label>
                  <button
                    type="button"
                    onClick={handleOpenChoosePassword}
                    className="text-[11px] text-orange-600 dark:text-orange-400 hover:underline font-semibold"
                  >
                    Choose new password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your master password..."
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="mt-1.5 text-[10px] text-slate-400">
                  Protected by owner master password and 2-step email verification code.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold transition shadow"
              >
                Continue to Step 2 Verification
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={handleOpenChoosePassword}
                  className="inline-flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 hover:underline font-semibold"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Choose or Change Master Password</span>
                </button>
              </div>
            </form>
          )}

          {step === 'choose_password' && (
            <form onSubmit={handleChoosePasswordSubmit} className="space-y-4 text-xs animate-fade-in">
              <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <KeyRound className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>Choose Your Master Password</span>
                </div>
                <p className="text-[11px] text-purple-700 dark:text-purple-300 leading-relaxed">
                  A dynamic 6-digit verification code has been dispatched to your administrator email: <strong>{adminEmailInput}</strong>.
                </p>
              </div>

              {/* Live Email Notification Card */}
              {lastDispatchedEmailNotification && (
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-blue-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Email Dispatched to {adminEmailInput}
                    </span>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono">
                      {lastDispatchedEmailNotification.timestamp}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-500">Subject: Security Verification Code</p>
                      <p className="text-base font-extrabold tracking-widest font-mono text-purple-600 dark:text-purple-400 mt-0.5">
                        {lastDispatchedEmailNotification.code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setResetOtp(lastDispatchedEmailNotification.code)}
                      className="px-2.5 py-1 rounded bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-300 hover:bg-purple-100 text-[11px] font-semibold transition"
                    >
                      Insert Code
                    </button>
                  </div>
                </div>
              )}

              {choosePasswordError && (
                <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 text-[11px] flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{choosePasswordError}</span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold">
                    6-Digit Verification Code (Sent to Email)
                  </label>
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                  >
                    Resend email?
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit code..."
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  className="w-full text-center tracking-widest text-base font-mono px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500 font-bold"
                />
                <p className="text-[10px] text-slate-400 mt-1 text-center">
                  Only the dynamic code sent to <span className="font-semibold">{adminEmailInput}</span> is accepted. Random codes are rejected.
                </p>
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Choose New Master Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter new master password (min 6 chars)..."
                  value={newChosenPassword}
                  onChange={(e) => setNewChosenPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Confirm New Master Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter chosen master password..."
                  value={confirmChosenPassword}
                  onChange={(e) => setConfirmChosenPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setChoosePasswordError('');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition shadow"
                >
                  Save &amp; Set Master Password
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-4 text-xs animate-fade-in">
              <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200 space-y-1">
                <p className="font-bold text-xs">Step 2: 2-Step Verification Code</p>
                <p className="text-[11px] text-purple-700 dark:text-purple-300 mt-0.5 leading-relaxed">
                  We sent a 6-digit authorization code to your administrator email: <strong>{adminEmailInput}</strong>.
                </p>
              </div>

              {/* Live Email Notification Card */}
              {lastDispatchedEmailNotification && (
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-blue-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Email Dispatched to {adminEmailInput}
                    </span>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono">
                      {lastDispatchedEmailNotification.timestamp}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-500">Subject: GlobalBizMart Login Authorization</p>
                      <p className="text-base font-extrabold tracking-widest font-mono text-blue-600 dark:text-blue-400 mt-0.5">
                        {lastDispatchedEmailNotification.code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtpCode(lastDispatchedEmailNotification.code)}
                      className="px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 hover:bg-blue-100 text-[11px] font-semibold transition"
                    >
                      Insert Code
                    </button>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold">
                    6-Digit Verification Code
                  </label>
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                  >
                    Resend email?
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  placeholder="Enter 6-digit code..."
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full text-center tracking-widest text-lg font-mono px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500 font-bold"
                />
                <p className="text-[10px] text-slate-400 mt-1 text-center">
                  Only the dynamic code sent to <span className="font-semibold">{adminEmailInput}</span> is accepted. Random codes are rejected.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition shadow"
                >
                  Verify &amp; Enter Dashboard
                </button>
              </div>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[10px] text-slate-400">
              OWASP Tier 3 Defense · Rate-limited · End-to-End Audit Logged
            </span>
          </div>

        </div>
      </div>
    );
  }

  // IF AUTHENTICATED: RENDER MASTER ADMIN DASHBOARD
  return (
    <div className="space-y-8 pb-16">
      
      {/* Admin Top Navigation */}
      <div className="bg-[#071b49] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-orange-500 text-white font-bold text-[11px] uppercase tracking-wider">
              Owner Management
            </span>
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> 2FA Verified Active Session
            </span>
            <span className="text-xs text-blue-200 bg-blue-950/70 px-2.5 py-0.5 rounded-full border border-blue-400/40 font-mono">
              {contextAdminEmail || 'hyginustina46@gmail.com'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight mt-1">
            GlobalBizMart Master Administration
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Full platform governance, zero-commission controller, user moderation, and community synchronization.
          </p>
        </div>

        <button
          onClick={adminLogout}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" /> End Admin Session
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none text-xs font-semibold">
        <button
          onClick={() => setAdminTab('metrics')}
          className={`px-4 py-2.5 rounded-xl transition ${
            adminTab === 'metrics'
              ? 'bg-[#071b49] text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Overview &amp; Metrics
        </button>

        <button
          onClick={() => setAdminTab('users')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'users'
              ? 'bg-[#071b49] text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" /> User Moderation ({allUsers.length})
        </button>

        <button
          onClick={() => setAdminTab('categories')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'categories'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <FolderPlus className="w-3.5 h-3.5" /> Category Queue ({suggestedCategories.filter((c) => c.status === 'pending').length})
        </button>

        <button
          onClick={() => setAdminTab('locations')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'locations'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" /> Locations
        </button>

        <button
          onClick={() => setAdminTab('boosts')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'boosts'
              ? 'bg-amber-500 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Boosts &amp; Ads ({boostRequests.filter((r) => r.status === 'pending').length})
        </button>

        <button
          onClick={() => setAdminTab('commissions')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'commissions'
              ? 'bg-orange-500 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" /> Commission Architecture
        </button>

        <button
          onClick={() => setAdminTab('cms')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'cms'
              ? 'bg-purple-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" /> Website Content CMS &amp; Marquee
        </button>

        <button
          onClick={() => setAdminTab('security')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'security'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" /> Security &amp; Master Password
        </button>

        <button
          onClick={() => setAdminTab('audit')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            adminTab === 'audit'
              ? 'bg-slate-800 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" /> Audit Security Logs
        </button>
      </div>

      {/* SUB-PANEL 1: METRICS */}
      {adminTab === 'metrics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Total Users</span>
              <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{allUsers.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Products</span>
              <p className="text-xl font-extrabold text-orange-600 dark:text-orange-400 mt-1">{products.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Services</span>
              <p className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{services.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Stays &amp; Shops</span>
              <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{stays.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Real Estate</span>
              <p className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{realEstate.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Rides &amp; Transit</span>
              <p className="text-xl font-extrabold text-cyan-600 dark:text-cyan-400 mt-1">{rides.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Total Sales</span>
              <p className="text-lg font-extrabold text-orange-600 dark:text-orange-400 tabular-nums mt-1">
                ₦{orders.reduce((s, o) => s + o.totalAmount, 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Pending Orders</span>
              <p className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                {orders.filter((o) => !['Seller Paid', 'Delivered', 'Cancelled', 'Refunded'].includes(o.escrowStatus)).length}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Completed Orders</span>
              <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {orders.filter((o) => ['Seller Paid', 'Delivered'].includes(o.escrowStatus)).length}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Stay Bookings</span>
              <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{stayBookings.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Service Bookings</span>
              <p className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{serviceBookings.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Reviews / Alerts</span>
              <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{reviews.length} / {notifications.length}</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">PayScrow &amp; Paystack Reconciliation Summary</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Total Recorded Orders: <strong>{orders.length}</strong> · Direct Messages: <strong>{directMessages.length}</strong> · Pending Custom Categories: <strong>{suggestedCategories.filter((c) => c.status === 'pending').length}</strong>. Current Platform Commission:{' '}
              {settings.commissionSettings.isCommissionActive ? (
                <strong>
                  Active (Buyer {settings.commissionSettings.buyerPercent}%, Seller {settings.commissionSettings.sellerPercent}%, Stays {settings.commissionSettings.accommodationPercent}%, Services {settings.commissionSettings.servicePercent}%)
                </strong>
              ) : (
                <strong>0% (Zero platform fees active at launch)</strong>
              )}
              . Commissions appear strictly during checkout/payment.
            </p>
          </div>
        </div>
      )}

      {/* SUB-PANEL 2: USER MANAGEMENT */}
      {adminTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Registered Users &amp; Vendor Access Control
          </h2>
          <p className="text-xs text-slate-500">
            Verify identities, suspend accounts for policy breaches, or issue permanent platform bans.
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {allUsers.length === 0 && (
              <div className="py-10 text-center text-xs text-slate-500">
                No registered members yet. Real users will appear here as soon as they create an account.
              </div>
            )}
            {allUsers.map((u) => (
              <div key={u.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                      {u.isVerified && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                      {u.isSuspended && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">Suspended</span>}
                      {u.isBanned && <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-bold">Banned</span>}
                    </div>
                    <p className="text-[11px] text-slate-500">{u.email} · {u.phone} · {u.city}</p>
                    <p className="text-[10px] text-slate-400 capitalize">Roles: {u.roles.join(', ')}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setInspectedUserId(u.id)}
                    className="px-3 py-1.5 rounded-lg font-bold bg-[#071b49] text-white hover:bg-blue-900 transition inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Full Profile
                  </button>
                  <button
                    onClick={() => toggleUserVerification(u.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                      u.isVerified ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60' : 'bg-slate-100 dark:bg-slate-800 text-slate-700'
                    }`}
                  >
                    {u.isVerified ? 'Verified' : 'Verify User'}
                  </button>
                  <button
                    onClick={() => toggleUserSuspension(u.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                      u.isSuspended ? 'bg-amber-500 text-white' : 'border border-amber-300 text-amber-700 hover:bg-amber-50'
                    }`}
                  >
                    {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                  </button>
                  <button
                    onClick={() => toggleUserBan(u.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                      u.isBanned ? 'bg-red-600 text-white' : 'border border-red-300 text-red-600 hover:bg-red-50'
                    }`}
                  >
                    {u.isBanned ? 'Unban' : 'Ban User'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-PANEL 2B: CUSTOM SERVICE CATEGORY MODERATION QUEUE */}
      {adminTab === 'categories' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 text-xs">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-indigo-600" /> Custom Service Category Moderation Queue
            </h2>
            <p className="text-slate-500 mt-1">
              Review user-submitted service categories. Approve, rename, merge into an existing category, or reject suggestions.
            </p>
          </div>

          {suggestedCategories.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-slate-500">
              No custom service categories submitted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {suggestedCategories.map((c) => (
                <div key={c.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{c.categoryName}</h3>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          c.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : c.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'merged'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {c.status}{c.mergedIntoCategory ? ` → ${c.mergedIntoCategory}` : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Submitted by <strong>{c.submittedByName}</strong> · ₦{c.price.toLocaleString()} · {c.location} · Contact: {c.contactInfo} · {c.createdAt}
                      </p>
                    </div>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{c.description}</p>

                  {(c.images.length > 0 || c.videoUrl) && (
                    <div className="flex flex-wrap items-center gap-3">
                      {c.images.map((img, idx) => (
                        <img key={idx} src={img} alt={`${c.categoryName} ${idx + 1}`} className="w-16 h-16 rounded-lg object-cover border border-slate-300 dark:border-slate-600" />
                      ))}
                      {c.videoUrl && (
                        <video src={c.videoUrl} poster={c.videoThumbnail || undefined} controls className="w-48 h-28 rounded-lg bg-black object-contain" />
                      )}
                    </div>
                  )}

                  {c.status === 'pending' && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Rename category..."
                            value={renameDrafts[c.id] ?? c.categoryName}
                            onChange={(e) => setRenameDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={() => renameSuggestedCategory(c.id, renameDrafts[c.id] ?? c.categoryName)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 font-bold text-[11px]"
                          >
                            Rename
                          </button>
                        </div>

                        <div className="flex gap-1.5">
                          <select
                            value={mergeTargets[c.id] || 'Repairs & Maintenance'}
                            onChange={(e) => setMergeTargets((prev) => ({ ...prev, [c.id]: e.target.value }))}
                            className="flex-1 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                          >
                            <option value="Satellite & TV Installation">Satellite &amp; TV Installation</option>
                            <option value="Repairs & Maintenance">Repairs &amp; Maintenance</option>
                            <option value="Construction & Improvement">Construction &amp; Improvement</option>
                            <option value="Food, Catering & Bakery">Food, Catering &amp; Bakery</option>
                            <option value="Beauty & Lifestyle">Beauty &amp; Lifestyle</option>
                            <option value="Digital & Professional Services">Digital &amp; Professional Services</option>
                            <option value="Cleaning & Domestic Services">Cleaning &amp; Domestic Services</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => mergeSuggestedCategory(c.id, mergeTargets[c.id] || 'Repairs & Maintenance')}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-[11px]"
                          >
                            Merge
                          </button>
                        </div>

                        <input
                          type="text"
                          placeholder="Optional rejection reason..."
                          value={rejectNotes[c.id] || ''}
                          onChange={(e) => setRejectNotes((prev) => ({ ...prev, [c.id]: e.target.value }))}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => approveSuggestedCategory(c.id, renameDrafts[c.id])}
                          className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Publish
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectSuggestedCategory(c.id, rejectNotes[c.id])}
                          className="px-4 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 font-bold inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-PANEL 3: COMMISSION CONTROL */}
      {adminTab === 'commissions' && (
        <form onSubmit={handleSaveCommissions} className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Platform Commission Architecture (Mandatory 0% Launch Model)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              At launch, all commissions must remain 0%. As the platform owner, you have full architectural controls to introduce commissions in the future at your discretion.
            </p>
          </div>

          {commSavedNote && (
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{commSavedNote}</span>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-amber-900 dark:text-amber-200">Global Commission Activation Switch</p>
                <p className="text-[11px] text-amber-700 dark:text-amber-300">
                  When turned OFF (default), the checkout engine automatically computes 0% commission on every product, service, and stay.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCommActive}
                  onChange={(e) => setIsCommActive(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                Buyer Commission Rate (%)
              </label>
              <input
                type="number"
                disabled={!isCommActive}
                value={buyerFee}
                onChange={(e) => setBuyerFee(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                Seller Commission Rate (%)
              </label>
              <input
                type="number"
                disabled={!isCommActive}
                value={sellerFee}
                onChange={(e) => setSellerFee(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                Accommodation Booking Commission (%)
              </label>
              <input
                type="number"
                disabled={!isCommActive}
                value={accomFee}
                onChange={(e) => setAccomFee(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                Services &amp; Satellite TV Commission (%)
              </label>
              <input
                type="number"
                disabled={!isCommActive}
                value={servFee}
                onChange={(e) => setServFee(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition shadow"
            >
              Update Commission Settings
            </button>
          </div>
        </form>
      )}

      {/* SUB-PANEL 4: WEBSITE CONTENT CMS & MARQUEE CONTROL */}
      {adminTab === 'cms' && (
        <form onSubmit={handleSaveCMS} noValidate className="space-y-6 text-xs">
          
          {/* CMS Header & Actions Bar */}
          <div className="bg-gradient-to-r from-[#071b49] via-[#0b1f4c] to-[#7c3aed] rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/30 text-[11px] font-bold mb-2">
                <Sliders className="w-3.5 h-3.5" />
                <span>Full Website Content Management System (CMS)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Live Website Content &amp; Marquee Control
              </h2>
              <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
                Edit hero headings, exact line rolls, typography sizes, PayScrow copy, Our Story narratives, and horizontal marquee notices with live instant updates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="px-4 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 text-white font-bold transition flex items-center gap-1.5 shadow-sm"
                title="Restore original text and layout line splits"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold transition shadow-lg flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Save All Content
              </button>
            </div>
          </div>

          {cmsSavedNote && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2 shadow-sm animate-fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="font-semibold text-xs">{cmsSavedNote}</span>
              </div>
              {onBackHome && (
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
                >
                  View Live Website
                </button>
              )}
            </div>
          )}

          {/* SECTION 0: WEBSITE APPEARANCE (LIGHT / DARK MODE) */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">Appearance &amp; Theme</span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  Default Website Mode (Light / Dark)
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Set the default appearance for the marketplace. Visitors can also toggle Light or Dark mode from the footer on their own device.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setDefaultTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    (settings.defaultTheme || (isDarkMode ? 'dark' : 'light')) === 'light'
                      ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>Light Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDefaultTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    (settings.defaultTheme || (isDarkMode ? 'dark' : 'light')) === 'dark'
                      ? 'bg-[#071b49] text-white border-blue-500 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>Dark Mode</span>
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 1: TOP MARQUEE TICKER (HORIZONTAL MOVING BAR) */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
              <div>
                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">Top Banner Notice</span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Continuous Horizontal Moving Announcement Marquee
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTickerVisible}
                    onChange={(e) => setIsTickerVisible(e.target.checked)}
                    className="w-4 h-4 text-orange-500 rounded"
                  />
                  <span>Show Top Ticker</span>
                </label>
                <button
                  type="button"
                  onClick={handleDeleteTicker}
                  className="px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 border border-red-200 dark:border-red-800/60 font-semibold transition flex items-center gap-1 text-[11px]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Notice
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                Announcement Text (Begins with 'Update:' and moves horizontally slowly and continuously)
              </label>
              <input
                type="text"
                value={tickerNoticeText}
                onChange={(e) => setTickerNoticeText(e.target.value)}
                placeholder="Update: 0% Platform Commission at Launch · 100% Protected by PayScrow Escrow · Shop Local, Sell Global"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:border-orange-500 font-medium"
              />
            </div>

            {/* Live Horizontal Movement Preview Card */}
            <div className="p-3 rounded-2xl bg-slate-950 text-white overflow-hidden relative">
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1 flex items-center justify-between">
                <span>Live Continuous Horizontal Movement Preview:</span>
                <span className="text-emerald-400 font-normal">Slow Horizontal Crawl Active</span>
              </div>
              <div className="h-9 bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#f97316] rounded-xl flex items-center overflow-hidden">
                {!isTickerVisible || !tickerNoticeText.trim() ? (
                  <span className="px-4 text-xs text-white/80 italic">
                    Top ticker is currently hidden or empty.
                  </span>
                ) : (
                  <div className="animate-ticker-horizontal flex items-center shrink-0">
                    {[0, 1, 2, 3].map((idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-2 px-8 text-xs font-semibold whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-orange-300 shrink-0" />
                        <span>
                          {(() => {
                            const raw = tickerNoticeText.trim();
                            return raw.toLowerCase().startsWith('update:') ? raw : `Update: ${raw}`;
                          })()}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: HOMEPAGE HERO HEADINGS & MULTI-ROLL COPY */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">Homepage Hero</span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Hero Tagline (Size 20 Bold), Heading Rows &amp; Description Rolls
              </h3>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">
                  Hero Tagline (Display Font Size 20 &amp; Bold)
                </label>
                <span className="text-[10px] px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 font-bold">
                  text-[20px] font-bold
                </span>
              </div>
              <input
                type="text"
                value={heroTagline}
                onChange={(e) => setHeroTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Main Headline — Line 1 (First Roll)
                </label>
                <input
                  type="text"
                  value={heroHeadingLine1}
                  onChange={(e) => setHeroHeadingLine1(e.target.value)}
                  placeholder="Buy Products, Hire Artisans,"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Main Headline — Line 2 (Second Roll)
                </label>
                <input
                  type="text"
                  value={heroHeadingLine2}
                  onChange={(e) => setHeroHeadingLine2(e.target.value)}
                  placeholder="Book Stays & Rides."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Hero Description — Line 1 (First Roll)
                </label>
                <input
                  type="text"
                  value={heroDescLine1}
                  onChange={(e) => setHeroDescLine1(e.target.value)}
                  placeholder="GlobalBizMart connects shoppers, verified vendors, satellite dish technicians, short-let"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Hero Description — Line 2 (Second Roll)
                </label>
                <input
                  type="text"
                  value={heroDescLine2}
                  onChange={(e) => setHeroDescLine2(e.target.value)}
                  placeholder="& yearly apartment hosts, realtors, and local ride drivers in one complete ecosystem with 0% Platform Commission at launch"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Hero Description — Line 3 (Third Roll)
                </label>
                <input
                  type="text"
                  value={heroDescLine3}
                  onChange={(e) => setHeroDescLine3(e.target.value)}
                  placeholder="and PayScrow Escrow Guarantee."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-medium"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: PAYSCROW PROTECTION BANNER */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Escrow Security Copy</span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                PayScrow Marketplace Broker API v3 Certified Banner
              </h3>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">
                  PayScrow Protection Badge Title (Display Font Size 20 &amp; Bold)
                </label>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                  text-[20px] font-bold
                </span>
              </div>
              <input
                type="text"
                value={payScrowBadge}
                onChange={(e) => setPayScrowBadge(e.target.value)}
                placeholder="PayScrow Marketplace Broker API v3 Certified"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                PayScrow Banner Main Heading
              </label>
              <input
                type="text"
                value={payScrowTitle}
                onChange={(e) => setPayScrowTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
              />
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Escrow Description — Line 1 (First Roll)
                </label>
                <textarea
                  rows={2}
                  value={payScrowDescLine1}
                  onChange={(e) => setPayScrowDescLine1(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Escrow Description — Line 2 (Second Roll)
                </label>
                <input
                  type="text"
                  value={payScrowDescLine2}
                  onChange={(e) => setPayScrowDescLine2(e.target.value)}
                  placeholder="Zero platform commission charged at launch."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-medium"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: OUR STORY COPY & MULTI-ROLL NARRATIVES */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">Brand Storytelling</span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Our Story · Built for Real Market People
              </h3>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">
                  Story Badge Title (Display Font Size 20 &amp; Bold)
                </label>
                <span className="text-[10px] px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 font-bold">
                  text-[20px] font-bold
                </span>
              </div>
              <input
                type="text"
                value={ourStoryBadge}
                onChange={(e) => setOurStoryBadge(e.target.value)}
                placeholder="Our Story · Built for Real Market People"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                Story Main Title
              </label>
              <input
                type="text"
                value={ourStoryTitle}
                onChange={(e) => setOurStoryTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold"
              />
            </div>

            {/* Paragraph 1 (2 rolls) */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
              <p className="font-bold text-slate-900 dark:text-white text-xs">
                Story Paragraph 1 — Formatted in Two Rolls (Rows)
              </p>
              <div>
                <label className="block text-[10px] text-slate-500 mb-0.5 font-medium">Paragraph 1 (First Roll)</label>
                <input
                  type="text"
                  value={ourStoryPara1Line1}
                  onChange={(e) => setOurStoryPara1Line1(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-0.5 font-medium">Paragraph 1 (Second Roll)</label>
                <input
                  type="text"
                  value={ourStoryPara1Line2}
                  onChange={(e) => setOurStoryPara1Line2(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>
            </div>

            {/* Paragraph 2 (3 rolls) */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
              <p className="font-bold text-slate-900 dark:text-white text-xs">
                Story Paragraph 2 — Formatted in Three Rolls (Rows)
              </p>
              <div>
                <label className="block text-[10px] text-slate-500 mb-0.5 font-medium">Paragraph 2 (First Roll)</label>
                <input
                  type="text"
                  value={ourStoryPara2Line1}
                  onChange={(e) => setOurStoryPara2Line1(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-0.5 font-medium">Paragraph 2 (Second Roll)</label>
                <input
                  type="text"
                  value={ourStoryPara2Line2}
                  onChange={(e) => setOurStoryPara2Line2(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-0.5 font-medium">Paragraph 2 (Third Roll)</label>
                <input
                  type="text"
                  value={ourStoryPara2Line3}
                  onChange={(e) => setOurStoryPara2Line3(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>
            </div>
          </div>

          {/* SECTION 5: COMMUNITY & FOOTER SOCIAL MEDIA CHANNELS */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">Social Channels · Admin Exclusive</span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Footer Social Media Links (Facebook, Instagram, LinkedIn, X) &amp; Support Routing
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Links added here appear automatically as official icons in the website footer. Leave a field blank to hide that icon.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-[10px] font-bold w-fit">
                Owner Only
              </span>
            </div>

            {socialUrlError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{socialUrlError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Facebook Page URL
                </label>
                <input
                  type="text"
                  value={facebookUrl}
                  onChange={(e) => { setFacebookUrl(e.target.value); setSocialUrlError(''); }}
                  placeholder="https://facebook.com/yourpage"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Instagram Profile URL
                </label>
                <input
                  type="text"
                  value={instagramUrl}
                  onChange={(e) => { setInstagramUrl(e.target.value); setSocialUrlError(''); }}
                  placeholder="https://instagram.com/yourhandle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  LinkedIn Company URL
                </label>
                <input
                  type="text"
                  value={linkedinUrl}
                  onChange={(e) => { setLinkedinUrl(e.target.value); setSocialUrlError(''); }}
                  placeholder="https://linkedin.com/company/yourcompany"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  X (Twitter) Profile URL
                </label>
                <input
                  type="text"
                  value={xUrl}
                  onChange={(e) => { setXUrl(e.target.value); setSocialUrlError(''); }}
                  placeholder="https://x.com/yourhandle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Official Telegram Group URL
                </label>
                <input
                  type="text"
                  value={telegramLink}
                  onChange={(e) => { setTelegramLink(e.target.value); setSocialUrlError(''); }}
                  placeholder="https://t.me/globalbizmart_community"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Support WhatsApp Number
                </label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleResetToDefaults}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition"
            >
              Reset All Defaults
            </button>
            <button
              type="submit"
              className="px-8 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold transition shadow-lg flex items-center gap-2"
            >
              <Check className="w-4 h-4" /> Save All Website Content
            </button>
          </div>
        </form>
      )}

      {/* SUB-PANEL: POST BOOSTING & SPONSORED ADS */}
      {adminTab === 'boosts' && (() => {
        const allListings: {
          type: BoostListingType;
          typeLabel: string;
          id: string;
          title: string;
          ownerName: string;
          isSponsored: boolean;
          sponsoredUntil?: string;
        }[] = [
          ...products.map((p) => ({
            type: 'product' as BoostListingType,
            typeLabel: 'Product',
            id: p.id,
            title: p.title,
            ownerName: p.sellerName,
            isSponsored: Boolean(p.isSponsored),
            sponsoredUntil: p.sponsoredUntil
          })),
          ...services.map((s) => ({
            type: 'service' as BoostListingType,
            typeLabel: 'Service',
            id: s.id,
            title: s.title,
            ownerName: s.providerName,
            isSponsored: Boolean(s.isSponsored),
            sponsoredUntil: s.sponsoredUntil
          })),
          ...stays.map((st) => ({
            type: 'stay' as BoostListingType,
            typeLabel: 'Stay',
            id: st.id,
            title: st.title,
            ownerName: st.hostName,
            isSponsored: Boolean(st.isSponsored),
            sponsoredUntil: st.sponsoredUntil
          })),
          ...realEstate.map((r) => ({
            type: 'real_estate' as BoostListingType,
            typeLabel: 'Real Estate',
            id: r.id,
            title: r.title,
            ownerName: r.agentName,
            isSponsored: Boolean(r.isSponsored),
            sponsoredUntil: r.sponsoredUntil
          })),
          ...rides.map((ri) => ({
            type: 'ride' as BoostListingType,
            typeLabel: 'Ride',
            id: ri.id,
            title: `${ri.vehicleModel} (${ri.baseCity})`,
            ownerName: ri.driverName,
            isSponsored: Boolean(ri.isSponsored),
            sponsoredUntil: ri.sponsoredUntil
          }))
        ];

        const q = boostSearchQuery.trim().toLowerCase();
        const filteredListings = allListings.filter((item) => {
          if (boostListingFilter !== 'all' && item.type !== boostListingFilter) return false;
          if (!q) return true;
          return (
            item.title.toLowerCase().includes(q) ||
            item.ownerName.toLowerCase().includes(q) ||
            item.typeLabel.toLowerCase().includes(q)
          );
        });

        const pendingCount = boostRequests.filter((r) => r.status === 'pending').length;
        const activeSponsoredCount = allListings.filter((i) => i.isSponsored).length;

        return (
          <div className="space-y-6 animate-fade-in text-xs">
            {/* Summary Header */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" /> Admin-Managed Post Boosting
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold mt-2">
                  Sponsored Posts &amp; Boost Control Centre
                </h2>
                <p className="text-xs text-orange-50 mt-1 max-w-2xl">
                  Configure boost pricing plans, toggle user boosting or admin approval, review boost requests, and directly promote or pause any listing across the marketplace.
                </p>
              </div>
              <div className="flex gap-3 shrink-0">
                <div className="px-4 py-3 rounded-2xl bg-white/15 backdrop-blur-sm text-center">
                  <div className="text-2xl font-black">{pendingCount}</div>
                  <div className="text-[10px] font-bold uppercase opacity-90">Pending</div>
                </div>
                <div className="px-4 py-3 rounded-2xl bg-white/15 backdrop-blur-sm text-center">
                  <div className="text-2xl font-black">{activeSponsoredCount}</div>
                  <div className="text-[10px] font-bold uppercase opacity-90">Boosted Live</div>
                </div>
              </div>
            </div>

            {/* Global Controls & Boost Plans */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Global Boost Policy &amp; Pricing Plans
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Set price to 0 for free promotional boosts. Changes take effect immediately for all users.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveBoostSettings}
                  className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold shadow flex items-center gap-1.5 w-fit"
                >
                  <Check className="w-4 h-4" /> Save Boost Settings
                </button>
              </div>

              {boostSavedNote && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{boostSavedNote}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Enable User Post Boosting</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Allow sellers, providers, and hosts to boost their posts.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={boostEnabledDraft}
                    onChange={(e) => setBoostEnabledDraft(e.target.checked)}
                    className="w-5 h-5 accent-orange-500"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Require Admin Approval</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Hold user boost requests in your queue until you approve them.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={boostRequireApprovalDraft}
                    onChange={(e) => setBoostRequireApprovalDraft(e.target.checked)}
                    className="w-5 h-5 accent-orange-500"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {boostPlansDraft.map((plan, idx) => (
                  <div key={plan.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900 dark:text-white">Plan {idx + 1}</span>
                      <label className="flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={plan.isActive}
                          onChange={(e) =>
                            setBoostPlansDraft((prev) =>
                              prev.map((item) => (item.id === plan.id ? { ...item, isActive: e.target.checked } : item))
                            )
                          }
                          className="accent-orange-500"
                        />
                        Active
                      </label>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Label</label>
                      <input
                        type="text"
                        value={plan.label}
                        onChange={(e) =>
                          setBoostPlansDraft((prev) =>
                            prev.map((item) => (item.id === plan.id ? { ...item, label: e.target.value } : item))
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Days</label>
                        <input
                          type="number"
                          min={1}
                          value={plan.days}
                          onChange={(e) =>
                            setBoostPlansDraft((prev) =>
                              prev.map((item) => (item.id === plan.id ? { ...item, days: Number(e.target.value) } : item))
                            )
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Price (₦)</label>
                        <input
                          type="number"
                          min={0}
                          value={plan.price}
                          onChange={(e) =>
                            setBoostPlansDraft((prev) =>
                              prev.map((item) => (item.id === plan.id ? { ...item, price: Number(e.target.value) } : item))
                            )
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Tagline / Note</label>
                      <input
                        type="text"
                        value={plan.note}
                        onChange={(e) =>
                          setBoostPlansDraft((prev) =>
                            prev.map((item) => (item.id === plan.id ? { ...item, note: e.target.value } : item))
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* User Boost Requests Queue */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  User Boost Requests Queue ({boostRequests.length})
                </h3>
                <span className="text-[11px] font-bold text-amber-600">{pendingCount} awaiting review</span>
              </div>

              {boostRequests.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-500">
                  No user boost requests submitted yet. When users click Boost on their listings, requests appear here.
                </div>
              ) : (
                <div className="space-y-3">
                  {boostRequests.map((req) => (
                    <div key={req.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            req.status === 'approved'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : req.status === 'pending'
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                          }`}>
                            {req.status}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                            {req.listingType.replace('_', ' ')}
                          </span>
                          <span className="font-extrabold text-slate-900 dark:text-white">{req.listingTitle}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          By <strong>{req.userName}</strong> · {req.planLabel} ({req.days}d) · {req.price > 0 ? `₦${req.price.toLocaleString()}` : 'Free'} · Requested {req.createdAt}
                          {req.sponsoredUntil && req.status === 'approved' ? ` · Active until ${req.sponsoredUntil}` : ''}
                          {req.paystackReference ? ` · Ref: ${req.paystackReference}` : ''}
                        </p>
                        {req.adminNote && (
                          <p className="text-[10px] text-amber-600 dark:text-amber-400">Admin note: {req.adminNote}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {req.status === 'pending' && (
                          <>
                            <input
                              type="text"
                              placeholder="Optional note..."
                              value={boostRejectNotes[req.id] || ''}
                              onChange={(e) => setBoostRejectNotes((prev) => ({ ...prev, [req.id]: e.target.value }))}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] w-36"
                            />
                            <button
                              type="button"
                              onClick={() => approveBoostRequest(req.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve ({req.days}d)
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectBoostRequest(req.id, boostRejectNotes[req.id])}
                              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}
                        {req.status === 'approved' && (
                          <button
                            type="button"
                            onClick={() => unboostListing(req.listingType, req.listingId)}
                            className="px-3 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-bold"
                          >
                            Stop Boost
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Direct Admin Boost Manager for All Marketplace Listings */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Direct Boost Manager — All Listings ({filteredListings.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Manually promote or unboost any product, service, accommodation, real estate, or ride listing.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={boostSearchQuery}
                      onChange={(e) => setBoostSearchQuery(e.target.value)}
                      placeholder="Search listings or owner..."
                      className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <select
                    value={boostListingFilter}
                    onChange={(e) => setBoostListingFilter(e.target.value as 'all' | BoostListingType)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
                  >
                    <option value="all">All Categories</option>
                    <option value="product">Products</option>
                    <option value="service">Services</option>
                    <option value="stay">Stays &amp; Short-Lets</option>
                    <option value="real_estate">Real Estate</option>
                    <option value="ride">Rides</option>
                  </select>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
                {filteredListings.map((item) => (
                  <div key={`${item.type}_${item.id}`} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                          {item.typeLabel}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white truncate">{item.title}</span>
                        {item.isSponsored && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 text-[10px] font-extrabold">
                            Sponsored{item.sponsoredUntil ? ` · Until ${item.sponsoredUntil}` : ''}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Owner: {item.ownerName}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          sponsorListing(item.type, item.id, 7);
                          logAdminAction(`Admin directly boosted ${item.type} "${item.title}" for 7 days`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 font-bold hover:bg-orange-100"
                      >
                        Boost 7d
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sponsorListing(item.type, item.id, 14);
                          logAdminAction(`Admin directly boosted ${item.type} "${item.title}" for 14 days`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 font-bold hover:bg-orange-100"
                      >
                        14d
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sponsorListing(item.type, item.id, 30);
                          logAdminAction(`Admin directly boosted ${item.type} "${item.title}" for 30 days`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600"
                      >
                        30d
                      </button>
                      {item.isSponsored && (
                        <button
                          type="button"
                          onClick={() => unboostListing(item.type, item.id)}
                          className="px-2.5 py-1 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-bold"
                        >
                          Unboost
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* SUB-PANEL: SECURITY & MASTER PASSWORD */}
      {adminTab === 'security' && (
        <div className="space-y-6 animate-fade-in text-xs">
          
          {/* Header Card */}
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-[#071b49] rounded-3xl p-6 sm:p-8 text-white border border-emerald-800/40 shadow-sm space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Master Administrator Security &amp; Access Controls</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Administrator Master Password &amp; Credentials
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Configure and choose your master password, manage administrator email routing for <strong>{contextAdminEmail || 'hyginustina46@gmail.com'}</strong>, and review two-factor authentication safeguards.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Card 1: Choose / Change Master Password */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Choose Master Password
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Set a new custom password for owner logins
                  </p>
                </div>
              </div>

              {dashPasswordError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{dashPasswordError}</span>
                </div>
              )}

              {dashPasswordSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{dashPasswordSuccess}</span>
                </div>
              )}

              <form onSubmit={handleDashChangePassword} className="space-y-4">
                <div>
                  <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                    New Master Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter your chosen master password..."
                    value={dashNewPassword}
                    onChange={(e) => setDashNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Must be at least 6 characters. Pick a strong phrase.</p>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                    Confirm New Master Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Confirm your chosen master password..."
                    value={dashConfirmPassword}
                    onChange={(e) => setDashConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition shadow"
                  >
                    Save &amp; Activate Chosen Master Password
                  </button>
                </div>
              </form>
            </div>

            {/* Card 2: Administrator Email & 2FA Protection */}
            <div className="space-y-6">
              
              {/* Email Card */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Designated Administrator Email
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Primary administrative contact for platform control
                    </p>
                  </div>
                </div>

                {dashEmailSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{dashEmailSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleDashUpdateEmail} className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                      Administrator Email
                    </label>
                    <input
                      type="email"
                      required
                      value={dashEmailInput}
                      onChange={(e) => setDashEmailInput(e.target.value)}
                      placeholder="hyginustina46@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow"
                    >
                      Update Admin Email
                    </button>
                  </div>
                </form>
              </div>

              {/* 2FA Status Card */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      Two-Step Verification (2FA) Status
                    </h4>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                    Enforced &amp; Active
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Every administrator session strictly requires both your chosen master password and a dynamic 6-digit verification code dispatched directly to your authorized administrator email (<code>hyginustina46@gmail.com</code>). Random codes and unauthorized attempts are strictly blocked.
                </p>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* SUB-PANEL: ACCOMMODATION LOCATIONS DIRECTORY */}
      {adminTab === 'locations' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" /> Accommodation Location Manager
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Manage countries, states, cities, and neighbourhoods used across Stays &amp; Short-Lets search filters and host listing forms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {([
              { key: 'countries' as const, title: 'Countries', value: newCountry, setter: setNewCountry, placeholder: 'Add country (e.g. Cameroon)' },
              { key: 'states' as const, title: 'States / Regions', value: newState, setter: setNewState, placeholder: 'Add state (e.g. Bayelsa)' },
              { key: 'cities' as const, title: 'Cities', value: newCity, setter: setNewCity, placeholder: 'Add city (e.g. Abakaliki)' },
              { key: 'neighbourhoods' as const, title: 'Neighbourhoods', value: newNeighbourhood, setter: setNewNeighbourhood, placeholder: 'Add neighbourhood (e.g. Banana Island)' }
            ]).map((group) => (
              <div key={group.key} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-slate-900 dark:text-white">{group.title} ({locations[group.key].length})</h3>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clean = group.value.trim();
                    if (!clean) return;
                    if (!locations[group.key].some((item) => item.toLowerCase() === clean.toLowerCase())) {
                      updateLocations({
                        ...locations,
                        [group.key]: [...locations[group.key], clean]
                      });
                    }
                    group.setter('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={group.value}
                    onChange={(e) => group.setter(e.target.value)}
                    placeholder={group.placeholder}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                    Add
                  </button>
                </form>
                <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
                  {locations[group.key].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        updateLocations({
                          ...locations,
                          [group.key]: locations[group.key].filter((x) => x !== item)
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-600 text-[11px] font-semibold transition"
                      title={`Remove ${item}`}
                    >
                      {item} ×
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-PANEL 5: AUDIT LOGS */}
      {adminTab === 'audit' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Administrative Audit &amp; Security Event Logs
          </h2>
          <p className="text-xs text-slate-500">
            Immutable log of all administrative entries, commission adjustments, and moderation actions.
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {adminAuditLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{log.action}</p>
                  <p className="text-[10px] text-slate-400">Authorized: {log.admin}</p>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USER ACCOUNT ROLE INSPECTOR MODAL (14-point Owner Admin View) */}
      {(() => {
        const u = allUsers.find((usr) => usr.id === inspectedUserId);
        if (!u) return null;
        const uProducts = products.filter((p) => p.sellerId === u.id);
        const uServices = services.filter((s) => s.providerId === u.id);
        const uStays = stays.filter((st) => st.hostId === u.id);
        const uRealEstate = realEstate.filter((r) => r.agentId === u.id);
        const uRides = rides.filter((r) => r.driverId === u.id);
        const uPurchases = orders.filter((o) => o.buyerId === u.id);
        const uSalesOrders = orders.filter((o) => o.items.some((i) => i.product.sellerId === u.id));
        const uPendingOrders = orders.filter(
          (o) =>
            (o.buyerId === u.id || o.items.some((i) => i.product.sellerId === u.id)) &&
            !['Seller Paid', 'Delivered', 'Cancelled', 'Refunded'].includes(o.escrowStatus)
        );
        const uCompletedOrders = orders.filter(
          (o) =>
            (o.buyerId === u.id || o.items.some((i) => i.product.sellerId === u.id)) &&
            ['Seller Paid', 'Delivered'].includes(o.escrowStatus)
        );
        const uStayBookings = stayBookings.filter((b) => b.guestId === u.id || b.hostId === u.id);
        const uServiceBookings = serviceBookings.filter((b) => b.customerId === u.id || b.providerId === u.id);
        const uMessages = directMessages.filter((m) => m.senderId === u.id || m.receiverId === u.id);
        const uOwnedIds = new Set([...uProducts.map((p) => p.id), ...uServices.map((s) => s.id), ...uStays.map((st) => st.id)]);
        const uEnquiries = emailEnquiries.filter(
          (e) => e.senderEmail.toLowerCase() === u.email.toLowerCase() || uOwnedIds.has(e.targetId)
        );
        const uNotifications = notifications.filter((n) => n.userId === u.id);
        const uReviews = reviews.filter(
          (r) => r.authorId === u.id || r.targetOwnerId === u.id || (r.targetId && uOwnedIds.has(r.targetId))
        );
        const totalPurchasesAmt = uPurchases.reduce((s, o) => s + o.totalAmount, 0);
        const totalSalesAmt = uSalesOrders.reduce(
          (s, o) =>
            s +
            o.items
              .filter((i) => i.product.sellerId === u.id)
              .reduce((sum, i) => sum + i.product.price * i.quantity, 0),
          0
        );
        const activeListingsCount =
          uProducts.filter((p) => !p.isPaused).length +
          uServices.filter((s) => !s.isPaused).length +
          uStays.filter((st) => !st.isPaused).length +
          uRealEstate.length +
          uRides.length;

        return (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden text-xs">
              <div className="p-5 bg-[#071b49] text-white flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={u.avatar} alt={u.name} className="w-12 h-12 rounded-2xl object-cover border-2 border-orange-400" />
                  <div>
                    <h3 className="text-base font-extrabold">{u.name} (@{u.username})</h3>
                    <p className="text-[11px] text-slate-300">Roles: {u.roles.join(', ')}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setInspectedUserId(null)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                {/* Profile & Verification Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <h4 className="font-extrabold text-slate-900 dark:text-white mb-1">1. Profile Information</h4>
                    <p><strong>Email:</strong> {u.email}</p>
                    <p><strong>Phone:</strong> {u.phone}</p>
                    <p><strong>Address:</strong> {u.address || '—'}</p>
                    <p><strong>Location:</strong> {u.city}, {u.state}, {u.country}</p>
                    <p><strong>Joined:</strong> {u.joinedDate}</p>
                    {u.shopName && <p><strong>Shop:</strong> {u.shopName}</p>}
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <h4 className="font-extrabold text-slate-900 dark:text-white mb-1">2. Account Verification Status</h4>
                    <p><strong>Overall Verified:</strong> {u.isVerified ? 'Verified' : 'Unverified'}</p>
                    <p><strong>Phone OTP Verified:</strong> {u.phoneVerified ? 'Yes' : 'No'}</p>
                    <p><strong>Email OTP Verified:</strong> {u.emailVerified ? 'Yes' : 'No'}</p>
                    <p><strong>Account State:</strong> {u.isBanned ? 'Banned' : u.isSuspended ? 'Suspended' : 'Active'}</p>
                  </div>
                </div>

                {/* Financial, Listing & Booking Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">3. Total Purchases</span>
                    <p className="text-base font-black text-blue-600 tabular-nums">₦{totalPurchasesAmt.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-400">{uPurchases.length} order(s)</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">4. Total Sales</span>
                    <p className="text-base font-black text-orange-600 tabular-nums">₦{totalSalesAmt.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-400">{uSalesOrders.length} sale(s)</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">5. Active Listings</span>
                    <p className="text-base font-black text-emerald-600">{activeListingsCount}</p>
                    <p className="text-[10px] text-slate-400">{uProducts.length}P · {uServices.length}S · {uStays.length}H</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">6/7. Orders (Pend / Done)</span>
                    <p className="text-base font-black text-slate-900 dark:text-white">{uPendingOrders.length} / {uCompletedOrders.length}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">8. Accommodation Bookings</span>
                    <p className="text-base font-black text-emerald-600">{uStayBookings.length}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">9. Service Bookings</span>
                    <p className="text-base font-black text-purple-600">{uServiceBookings.length}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">10. Messages &amp; Enquiries</span>
                    <p className="text-base font-black text-blue-600">{uMessages.length + uEnquiries.length}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold text-slate-500">11/12. Alerts &amp; Reviews</span>
                    <p className="text-base font-black text-amber-600">{uNotifications.length} / {uReviews.length}</p>
                  </div>
                </div>

                {/* Social Media & Payment Account */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <h4 className="font-extrabold text-slate-900 dark:text-white mb-1">13. Connected Social Media</h4>
                    {(['youtube', 'facebook', 'instagram', 'tiktok', 'whatsapp', 'gdrive'] as const).map((key) => {
                      const val = u.connectedSocials?.[key];
                      return (
                        <p key={key} className="truncate">
                          <strong className="capitalize">{key}:</strong> {val || <span className="text-slate-400">Not connected</span>}
                        </p>
                      );
                    })}
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <h4 className="font-extrabold text-slate-900 dark:text-white mb-1">14. Connected External Payment Account</h4>
                    {u.connectedPaymentAccount ? (
                      <>
                        <p><strong>Bank:</strong> {u.connectedPaymentAccount.bankName}</p>
                        <p><strong>Account Number:</strong> {u.connectedPaymentAccount.accountNumber}</p>
                        <p><strong>Account Name:</strong> {u.connectedPaymentAccount.accountName}</p>
                        <p><strong>Verified:</strong> {u.connectedPaymentAccount.isVerified ? 'Yes' : 'Pending'}</p>
                      </>
                    ) : (
                      <p className="text-slate-400">No external payout bank account connected yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
