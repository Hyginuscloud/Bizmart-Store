import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  Product, 
  ServiceListing, 
  StayListing, 
  RealEstateListing, 
  RideListing, 
  CartItem, 
  Order, 
  PlatformSettings,
  SupportGroupMessage,
  DirectMessage,
  EscrowStatus,
  Review,
  ServiceBooking,
  AccommodationBooking,
  AppNotification,
  LoginSession,
  SuggestedServiceCategory,
  LocationRegistry,
  SocialLinks,
  BoostSettings,
  BoostRequest,
  BoostListingType
} from '../types/marketplace';
import { INITIAL_LOCATION_REGISTRY } from '../data/stayOptions';
import { 
  INITIAL_SETTINGS, 
  INITIAL_PRODUCTS, 
  INITIAL_SERVICES, 
  INITIAL_STAYS, 
  INITIAL_REAL_ESTATE, 
  INITIAL_RIDES, 
  INITIAL_GROUP_MESSAGES,
  INITIAL_REVIEWS
} from '../data/mockData';
import { validateRealEmail, validateRealName, validateRealPhone } from '../utils/validation';

const LEGACY_DEMO_USER_IDS = new Set([
  'user_emeka_01',
  'user_tunde_tech',
  'user_chioma_host',
  'user_oasis_realty',
  'user_musa_driver'
]);

const LEGACY_DEMO_EMAILS = new Set([
  'emeka@gmail.com',
  'tunde.satellite@gmail.com',
  'chioma.stays@gmail.com',
  'info@oasisproperties.ng',
  'musa.driver@gmail.com'
]);

const isLegacyDemoUser = (u: Partial<User> | null | undefined): boolean => {
  if (!u) return true;
  if (u.id && LEGACY_DEMO_USER_IDS.has(u.id)) return true;
  if (u.email && LEGACY_DEMO_EMAILS.has(u.email.trim().toLowerCase())) return true;
  return false;
};

// Deterministic local salted digest so raw passwords are not stored in plain text
const hashPassword = (password: string, email: string): string => {
  const input = `gbm_v1:${email.trim().toLowerCase()}:${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
};

interface MarketplaceContextType {
  // Theme
  isDarkMode: boolean;
  toggleTheme: () => void;
  setDefaultTheme: (theme: 'light' | 'dark') => void;

  // Auth & Current User
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  loginWithCredentials: (email: string, password: string) => { success: boolean; error?: string; user?: User };
  verifyCredentialsForOtp: (email: string, password: string) => { success: boolean; error?: string; user?: User };
  sendRegistrationPhoneOtp: (phone: string) => { code: string; expiresAt: number; target: string };
  verifyRegistrationPhoneOtp: (phone: string, code: string) => { valid: boolean; error?: string };
  sendLoginEmailOtp: (email: string) => { code: string; expiresAt: number; target: string };
  verifyLoginEmailOtp: (email: string, code: string) => { success: boolean; error?: string; user?: User };
  logoutUser: () => void;
  registerUser: (userData: Partial<User> & { password?: string }) => User;
  updateUserProfile: (updated: Partial<User>) => void;
  changeUserPassword: (currentPassword: string, newPassword: string) => { success: boolean; error?: string };
  updateUserEmailOrPhone: (email: string, phone: string) => { success: boolean; error?: string };

  // Admin Auth & 2FA
  isAdminAuthenticated: boolean;
  adminLoginAttempts: number;
  adminAuditLogs: { id: string; action: string; timestamp: string; admin: string }[];
  adminEmail: string;
  adminMasterPassword: string;
  currentAdminOtp: string | null;
  lastOtpSentTimestamp: number | null;
  lastDispatchedEmailNotification: { recipient: string; subject: string; code: string; timestamp: string } | null;
  sendAdmin2FACode: (targetEmail?: string) => string;
  verifyAdminCredentials: (password: string, email?: string) => boolean;
  verifyAdmin2FA: (code: string) => boolean;
  adminLogout: () => void;
  logAdminAction: (action: string) => void;
  updateAdminMasterPassword: (newPassword: string) => void;
  updateAdminEmail: (newEmail: string) => void;
  resetAdminMasterPasswordWithOTP: (otpCode: string, newPassword: string) => boolean;

  // Platform Settings
  settings: PlatformSettings;
  updateSettings: (newSettings: Partial<PlatformSettings>) => void;
  updateCommissionSettings: (commission: Partial<PlatformSettings['commissionSettings']>) => void;
  updateWebsiteContent: (content: Partial<PlatformSettings['websiteContent']>) => void;
  updateSocialLinks: (links: SocialLinks) => void;
  updateBoostSettings: (next: BoostSettings) => void;
  deleteTickerUpdate: () => void;
  resetWebsiteContentToDefault: () => void;

  // Products
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'views'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  boostProduct: (id: string, days: number) => void;
  sponsorListing: (type: BoostListingType, id: string, days: number) => void;
  unboostListing: (type: BoostListingType, id: string, reason?: string) => void;

  // Post Boost Requests (User-submitted, Admin-managed)
  boostRequests: BoostRequest[];
  submitBoostRequest: (data: {
    listingType: BoostListingType;
    listingId: string;
    listingTitle: string;
    planId: string;
    paystackReference?: string;
  }) => { success: boolean; status?: 'approved' | 'pending'; message?: string; request?: BoostRequest };
  approveBoostRequest: (requestId: string, overrideDays?: number) => void;
  rejectBoostRequest: (requestId: string, adminNote?: string) => void;

  // Services
  services: ServiceListing[];
  addService: (service: Omit<ServiceListing, 'id' | 'createdAt' | 'isApproved' | 'rating' | 'reviewsCount'>) => void;
  updateService: (id: string, updates: Partial<ServiceListing>) => void;
  deleteService: (id: string) => void;

  // Stays & Short-Lets / Yearly / Shop
  stays: StayListing[];
  addStay: (stay: Omit<StayListing, 'id' | 'createdAt' | 'isApproved' | 'rating' | 'reviewsCount'>) => void;
  updateStay: (id: string, updates: Partial<StayListing>) => void;
  deleteStay: (id: string) => void;

  // Real Estate
  realEstate: RealEstateListing[];
  addRealEstate: (listing: Omit<RealEstateListing, 'id' | 'createdAt' | 'isApproved'>) => void;
  updateRealEstate: (id: string, updates: Partial<RealEstateListing>) => void;
  deleteRealEstate: (id: string) => void;

  // Rides & Transportation
  rides: RideListing[];
  addRide: (ride: Omit<RideListing, 'id' | 'createdAt' | 'tripsCount' | 'rating'>) => void;
  updateRide: (id: string, updates: Partial<RideListing>) => void;
  toggleRideAvailability: (id: string) => void;
  deleteRide: (id: string) => void;

  // Shopping Cart & Orders
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  orders: Order[];
  createOrder: (orderData: {
    items: CartItem[];
    paymentMethod: Order['paymentMethod'];
    shippingAddress: Order['shippingAddress'];
    buyerInfo: { name: string; email: string; phone: string };
    initialStatus?: EscrowStatus;
    escrowReference?: string;
    payscrowTransactionNumber?: string;
    payscrowPaymentLink?: string;
    paystackReference?: string;
    paystackAuthorizationUrl?: string;
    paymentProviderStatus?: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: EscrowStatus, note?: string) => void;
  updateOrderRecord: (orderId: string, updates: Partial<Order>) => void;

  // Community Support Group
  groupMessages: SupportGroupMessage[];
  sendGroupMessage: (text: string) => void;
  inviteUserToGroup: (email: string) => boolean;

  // Direct 1-on-1 Messages
  directMessages: DirectMessage[];
  sendDirectMessage: (receiverId: string, text: string, itemContext?: DirectMessage['itemContext']) => void;

  // Direct Email Enquiries
  emailEnquiries: { id: string; targetId: string; targetType: string; senderEmail: string; senderName: string; subject: string; message: string; timestamp: string }[];
  sendEmailEnquiry: (data: { targetId: string; targetType: string; senderEmail: string; senderName: string; subject: string; message: string }) => void;

  // Public Customer Reviews & Testimonials
  reviews: Review[];
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;
  replyToReview: (reviewId: string, replyText: string) => void;

  // Service Bookings & Quotations
  serviceBookings: ServiceBooking[];
  createServiceBooking: (data: Omit<ServiceBooking, 'id' | 'createdAt' | 'status'> & { status?: ServiceBooking['status'] }) => ServiceBooking;
  updateServiceBooking: (id: string, updates: Partial<ServiceBooking>) => void;

  // Accommodation Reservations
  stayBookings: AccommodationBooking[];
  createStayBooking: (data: Omit<AccommodationBooking, 'id' | 'createdAt' | 'status'> & { status?: AccommodationBooking['status'] }) => AccommodationBooking;
  updateStayBooking: (id: string, updates: Partial<AccommodationBooking>) => void;

  // Per-User Notifications
  notifications: AppNotification[];
  addNotification: (data: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;

  // Per-User Login Sessions
  loginSessions: LoginSession[];
  revokeLoginSession: (id: string) => void;

  // Custom Service Category Suggestions & Moderation Queue
  suggestedCategories: SuggestedServiceCategory[];
  approvedCustomCategories: string[];
  submitSuggestedCategory: (data: Omit<SuggestedServiceCategory, 'id' | 'status' | 'createdAt'>) => SuggestedServiceCategory;
  approveSuggestedCategory: (id: string, renameTo?: string) => void;
  rejectSuggestedCategory: (id: string, note?: string) => void;
  renameSuggestedCategory: (id: string, newName: string) => void;
  mergeSuggestedCategory: (id: string, targetCategory: string) => void;

  // Accommodation Locations Registry (Admin-managed)
  locations: LocationRegistry;
  updateLocations: (next: LocationRegistry) => void;

  // Double-booking prevention helpers
  getBookedDatesForStay: (stayId: string) => string[];
  isStayDateRangeAvailable: (stayId: string, checkIn: string, checkOut: string) => { available: boolean; reason?: string };

  // User Administration
  allUsers: User[];
  toggleUserVerification: (userId: string) => void;
  toggleUserSuspension: (userId: string) => void;
  toggleUserBan: (userId: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state — visitor preference overrides admin default theme
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const visitorPref = localStorage.getItem('bizmart_theme_visitor_pref');
      if (visitorPref === 'dark' || visitorPref === 'light') {
        return visitorPref === 'dark';
      }
      const savedSettings = localStorage.getItem('bizmart_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed?.defaultTheme === 'dark' || parsed?.defaultTheme === 'light') {
          return parsed.defaultTheme === 'dark';
        }
      }
      const legacySaved = localStorage.getItem('bizmart_theme');
      if (legacySaved === 'dark' || legacySaved === 'light') return legacySaved === 'dark';
    } catch {
      // ignore storage errors
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('bizmart_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('bizmart_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('bizmart_theme_visitor_pref', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Users state — strictly real registered users (no demo accounts)
  const [allUsers, setAllUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_users');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((u: User) => !isLegacyDemoUser(u));
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('bizmart_current_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed || isLegacyDemoUser(parsed)) return null;
      return parsed;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_users', JSON.stringify(allUsers));
    } catch {
      // ignore storage errors
    }
  }, [allUsers]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('bizmart_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('bizmart_current_user');
      }
    } catch {
      // ignore storage errors
    }
  }, [currentUser]);

  // Admin auth state
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminLoginAttempts, setAdminLoginAttempts] = useState<number>(0);
  const [adminAuditLogs, setAdminAuditLogs] = useState<{ id: string; action: string; timestamp: string; admin: string }[]>([
    { id: 'log_01', action: 'System booted with 0% launch commission policy', timestamp: '2026-03-01 09:00', admin: 'Root Owner' },
    { id: 'log_02', action: 'PayScrow Broker API v3 verified for escrow settlement', timestamp: '2026-03-02 11:20', admin: 'Root Owner' },
    { id: 'log_03', action: 'Telegram community integration synchronized', timestamp: '2026-03-03 14:05', admin: 'Root Owner' }
  ]);

  // Platform Settings state
  const parseStoredSettings = (raw: string | null): PlatformSettings => {
    if (!raw) return INITIAL_SETTINGS;
    try {
      const parsed = JSON.parse(raw);
      const savedContent = parsed.websiteContent || {};
      const mergedContent = {
        ...INITIAL_SETTINGS.websiteContent,
        ...savedContent
      };

      // Run one-time upgrade of legacy default hero splits so future admin edits are never overwritten
      const hasMigratedHero = localStorage.getItem('bizmart_hero_split_v2') === '1';
      if (!hasMigratedHero) {
        if (
          savedContent.heroHeadingLine1 === 'Buy Products, Hire Artisans, Book Stays' &&
          savedContent.heroHeadingLine2 === '& Rides.'
        ) {
          mergedContent.heroHeadingLine1 = INITIAL_SETTINGS.websiteContent.heroHeadingLine1;
          mergedContent.heroHeadingLine2 = INITIAL_SETTINGS.websiteContent.heroHeadingLine2;
        }
        if (
          savedContent.heroDescLine1 === 'GlobalBizMart connects shoppers, verified vendors, satellite dish technicians, short-let & yearly apartment hosts, realtors,' &&
          (savedContent.heroDescLine2 === 'and local ride drivers in one complete ecosystem with 0% Platform Commission at launch' ||
            savedContent.heroDescLine2 === 'and local ride drivers in one complete ecosystem with 0% Platform Commission at launch and PayScrow Escrow Guarantee.')
        ) {
          mergedContent.heroDescLine1 = INITIAL_SETTINGS.websiteContent.heroDescLine1;
          mergedContent.heroDescLine2 = INITIAL_SETTINGS.websiteContent.heroDescLine2;
          mergedContent.heroDescLine3 = INITIAL_SETTINGS.websiteContent.heroDescLine3;
        }
        try {
          localStorage.setItem('bizmart_hero_split_v2', '1');
        } catch {
          // ignore storage quota errors
        }
      }

      return {
        ...INITIAL_SETTINGS,
        ...parsed,
        adminEmail: parsed.adminEmail || 'hyginustina46@gmail.com',
        commissionSettings: {
          ...INITIAL_SETTINGS.commissionSettings,
          ...(parsed.commissionSettings || {})
        },
        socialLinks: {
          ...INITIAL_SETTINGS.socialLinks,
          ...(parsed.socialLinks || {})
        },
        boostSettings: {
          ...INITIAL_SETTINGS.boostSettings,
          ...(parsed.boostSettings || {}),
          plans: Array.isArray(parsed.boostSettings?.plans) && parsed.boostSettings.plans.length > 0
            ? parsed.boostSettings.plans
            : (INITIAL_SETTINGS.boostSettings?.plans || [])
        },
        websiteContent: mergedContent
      };
    } catch {
      return INITIAL_SETTINGS;
    }
  };

  const [settings, setSettings] = useState<PlatformSettings>(() => {
    try {
      return parseStoredSettings(localStorage.getItem('bizmart_settings'));
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  const settingsRef = React.useRef<PlatformSettings>(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const commitSettings = (updater: (prev: PlatformSettings) => PlatformSettings) => {
    const updated = updater(settingsRef.current);
    settingsRef.current = updated;
    try {
      localStorage.setItem('bizmart_settings', JSON.stringify(updated));
      localStorage.setItem('bizmart_hero_split_v2', '1');
    } catch {
      // ignore storage errors
    }
    setSettings(updated);
    return updated;
  };

  // Sync settings & master password live across open browser tabs/windows (e.g. #Admin tab -> website tab)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'bizmart_settings' && e.newValue) {
        const next = parseStoredSettings(e.newValue);
        settingsRef.current = next;
        setSettings(next);
        if (
          (next.defaultTheme === 'dark' || next.defaultTheme === 'light') &&
          !localStorage.getItem('bizmart_theme_visitor_pref')
        ) {
          setIsDarkMode(next.defaultTheme === 'dark');
        }
      }
      if (e.key === 'bizmart_admin_master_password' && e.newValue) {
        setAdminMasterPassword(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const [adminMasterPassword, setAdminMasterPassword] = useState<string>(() => {
    return localStorage.getItem('bizmart_admin_master_password') || settings.adminMasterPassword || 'BizmartAdmin2026!';
  });

  const adminEmail = settings.adminEmail || 'hyginustina46@gmail.com';

  const logAdminAction = (action: string) => {
    const newLog = {
      id: `log_${Date.now()}`,
      action,
      timestamp: new Date().toLocaleString(),
      admin: adminEmail
    };
    setAdminAuditLogs((prev) => [newLog, ...prev]);
  };

  const updateAdminMasterPassword = (newPassword: string) => {
    setAdminMasterPassword(newPassword);
    try {
      localStorage.setItem('bizmart_admin_master_password', newPassword);
    } catch {
      // ignore storage errors
    }
    commitSettings((prev) => ({
      ...prev,
      adminMasterPassword: newPassword
    }));
    logAdminAction('Master administrator password chosen/updated by owner');
  };

  // 2FA Dynamic Email OTP state
  const [currentAdminOtp, setCurrentAdminOtp] = useState<string | null>(() => {
    return localStorage.getItem('bizmart_admin_current_otp') || null;
  });
  const [adminOtpExpiry, setAdminOtpExpiry] = useState<number>(() => {
    const saved = localStorage.getItem('bizmart_admin_otp_expiry');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [lastOtpSentTimestamp, setLastOtpSentTimestamp] = useState<number | null>(null);
  const [lastDispatchedEmailNotification, setLastDispatchedEmailNotification] = useState<{
    recipient: string;
    subject: string;
    code: string;
    timestamp: string;
  } | null>(() => {
    try {
      const saved = localStorage.getItem('bizmart_last_admin_email_notice');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const sendAdmin2FACode = (targetEmail?: string): string => {
    const recipient = (targetEmail || adminEmail || 'hyginustina46@gmail.com').trim();
    // Generate secure 6-digit numeric verification code
    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes expiry window
    const now = Date.now();

    setCurrentAdminOtp(generatedCode);
    setAdminOtpExpiry(expiry);
    setLastOtpSentTimestamp(now);
    localStorage.setItem('bizmart_admin_current_otp', generatedCode);
    localStorage.setItem('bizmart_admin_otp_expiry', expiry.toString());

    const notification = {
      recipient,
      subject: `GlobalBizMart Login Authorization Code: ${generatedCode}`,
      code: generatedCode,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setLastDispatchedEmailNotification(notification);
    localStorage.setItem('bizmart_last_admin_email_notice', JSON.stringify(notification));

    logAdminAction(`2-Step Verification code dispatched to administrator email: ${recipient}`);
    return generatedCode;
  };

  const updateAdminEmail = (newEmail: string) => {
    const cleaned = newEmail.trim();
    commitSettings((prev) => ({
      ...prev,
      adminEmail: cleaned
    }));
    logAdminAction(`Administrator email updated to ${cleaned}`);
  };

  const resetAdminMasterPasswordWithOTP = (otpCode: string, newPassword: string): boolean => {
    const cleanCode = otpCode.trim();
    // Check if code was generated
    if (!currentAdminOtp) {
      return false;
    }

    // Check expiry
    if (Date.now() > adminOtpExpiry) {
      logAdminAction(`Password reset failed: OTP expired for ${adminEmail}`);
      return false;
    }

    // STRICT MATCH: ONLY the exact dynamic code sent to adminEmail
    if (cleanCode === currentAdminOtp) {
      updateAdminMasterPassword(newPassword);
      setAdminLoginAttempts(0);
      setCurrentAdminOtp(null);
      localStorage.removeItem('bizmart_admin_current_otp');
      localStorage.removeItem('bizmart_admin_otp_expiry');
      logAdminAction('Master administrator password chosen/reset via verified email OTP');
      return true;
    }

    // Deny any random code
    logAdminAction(`Password reset failed: incorrect code entered for ${adminEmail}`);
    return false;
  };

  const verifyAdminCredentials = (password: string, email?: string) => {
    if (email && email.trim()) {
      const normalizedInput = email.trim().toLowerCase();
      const normalizedAdmin = (settings.adminEmail || 'hyginustina46@gmail.com').trim().toLowerCase();
      if (normalizedInput !== normalizedAdmin) {
        setAdminLoginAttempts((prev) => prev + 1);
        return false;
      }
    }

    const currentMaster = adminMasterPassword || settings.adminMasterPassword || 'BizmartAdmin2026!';
    if (password === currentMaster) {
      setAdminLoginAttempts(0);
      return true;
    }
    setAdminLoginAttempts((prev) => prev + 1);
    return false;
  };

  const verifyAdmin2FA = (code: string): boolean => {
    const cleanCode = code.trim();
    // Check if code was generated
    if (!currentAdminOtp) {
      return false;
    }

    // Check expiry
    if (Date.now() > adminOtpExpiry) {
      logAdminAction(`Failed 2FA verification: code for ${adminEmail} has expired`);
      return false;
    }

    // STRICT MATCH: ONLY the exact code generated and dispatched to adminEmail
    if (cleanCode === currentAdminOtp) {
      setIsAdminAuthenticated(true);
      setAdminLoginAttempts(0);
      // Consume the OTP so it cannot be used again
      setCurrentAdminOtp(null);
      localStorage.removeItem('bizmart_admin_current_otp');
      localStorage.removeItem('bizmart_admin_otp_expiry');
      logAdminAction(`Admin (${adminEmail}) successfully authenticated via email OTP verification`);
      return true;
    }

    // Reject any random code or mismatch
    setAdminLoginAttempts((prev) => prev + 1);
    logAdminAction(`Failed 2FA attempt for ${adminEmail}: invalid code provided`);
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    logAdminAction(`Admin (${adminEmail}) signed out`);
  };

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_settings', JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  const updateSettings = (newSettings: Partial<PlatformSettings>) => {
    commitSettings((prev) => ({
      ...prev,
      ...newSettings,
      commissionSettings: newSettings.commissionSettings
        ? { ...prev.commissionSettings, ...newSettings.commissionSettings }
        : prev.commissionSettings,
      socialLinks: newSettings.socialLinks
        ? { ...(INITIAL_SETTINGS.socialLinks || {}), ...(prev.socialLinks || {}), ...newSettings.socialLinks }
        : prev.socialLinks,
      boostSettings: newSettings.boostSettings
        ? {
            ...(INITIAL_SETTINGS.boostSettings || { isEnabled: true, requireAdminApproval: true, plans: [] }),
            ...(prev.boostSettings || {}),
            ...newSettings.boostSettings
          }
        : prev.boostSettings,
      websiteContent: newSettings.websiteContent
        ? {
            ...INITIAL_SETTINGS.websiteContent,
            ...(prev.websiteContent || {}),
            ...newSettings.websiteContent
          }
        : prev.websiteContent
    }));
    logAdminAction('Platform settings modified');
  };

  const updateSocialLinks = (links: SocialLinks) => {
    commitSettings((prev) => ({
      ...prev,
      socialLinks: {
        ...(INITIAL_SETTINGS.socialLinks || {}),
        ...(prev.socialLinks || {}),
        ...links
      }
    }));
    logAdminAction('Updated footer social media links (Facebook, Instagram, LinkedIn, X)');
  };

  const updateBoostSettings = (next: BoostSettings) => {
    commitSettings((prev) => ({
      ...prev,
      boostSettings: {
        ...next,
        plans: Array.isArray(next.plans) ? next.plans : []
      }
    }));
    logAdminAction(
      `Updated post boosting settings (enabled=${next.isEnabled}, requireApproval=${next.requireAdminApproval})`
    );
  };

  const updateCommissionSettings = (commissionUpdates: Partial<PlatformSettings['commissionSettings']>) => {
    const updated = commitSettings((prev) => ({
      ...prev,
      commissionSettings: {
        ...prev.commissionSettings,
        ...commissionUpdates
      }
    }));
    logAdminAction(`Commission settings adjusted: isCommissionActive=${updated.commissionSettings.isCommissionActive}`);
  };

  const updateWebsiteContent = (contentUpdates: Partial<PlatformSettings['websiteContent']>) => {
    commitSettings((prev) => ({
      ...prev,
      websiteContent: {
        ...INITIAL_SETTINGS.websiteContent,
        ...(prev.websiteContent || {}),
        ...contentUpdates
      }
    }));
    logAdminAction('Website content copy and typography settings updated via CMS');
  };

  const setDefaultTheme = (theme: 'light' | 'dark') => {
    commitSettings((prev) => ({
      ...prev,
      defaultTheme: theme
    }));
    try {
      localStorage.removeItem('bizmart_theme_visitor_pref');
    } catch {
      // ignore storage errors
    }
    setIsDarkMode(theme === 'dark');
    logAdminAction(`Default website appearance set to ${theme} mode`);
  };

  const deleteTickerUpdate = () => {
    commitSettings((prev) => ({
      ...prev,
      websiteContent: {
        ...INITIAL_SETTINGS.websiteContent,
        ...(prev.websiteContent || {}),
        tickerNoticeText: '',
        isTickerVisible: false
      }
    }));
    logAdminAction('Top announcement ticker removed/hidden by administrator');
  };

  const resetWebsiteContentToDefault = () => {
    commitSettings((prev) => ({
      ...prev,
      websiteContent: { ...INITIAL_SETTINGS.websiteContent }
    }));
    logAdminAction('Website content reset to factory defaults');
  };

  // Products state
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('bizmart_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  useEffect(() => {
    localStorage.setItem('bizmart_products', JSON.stringify(products));
  }, [products]);

  const addProduct = (prodData: Omit<Product, 'id' | 'createdAt' | 'views'>) => {
    const newProd: Product = {
      ...prodData,
      id: `prod_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      views: 1
    };
    setProducts((prev) => [newProd, ...prev]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const computeSponsoredUntil = (days: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + Math.max(1, days));
    return d.toISOString().split('T')[0];
  };

  const boostProduct = (id: string, days: number) => {
    const sponsoredUntil = computeSponsoredUntil(days);
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isSponsored: true, sponsoredUntil } : p))
    );
  };

  const sponsorListing = (
    type: BoostListingType,
    id: string,
    days: number
  ) => {
    const sponsoredUntil = computeSponsoredUntil(days);
    if (type === 'product') {
      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: true, sponsoredUntil } : item))
      );
    } else if (type === 'service') {
      setServices((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: true, sponsoredUntil } : item))
      );
    } else if (type === 'stay') {
      setStays((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: true, sponsoredUntil } : item))
      );
    } else if (type === 'real_estate') {
      setRealEstate((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: true, sponsoredUntil } : item))
      );
    } else if (type === 'ride') {
      setRides((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: true, sponsoredUntil } : item))
      );
    }
  };

  // Boost Requests state (persisted locally for user request + admin moderation)
  const [boostRequests, setBoostRequests] = useState<BoostRequest[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_boost_requests');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_boost_requests', JSON.stringify(boostRequests));
    } catch {
      // ignore storage errors
    }
  }, [boostRequests]);

  const unboostListing = (type: BoostListingType, id: string, reason?: string) => {
    if (type === 'product') {
      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: false, sponsoredUntil: undefined } : item))
      );
    } else if (type === 'service') {
      setServices((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: false, sponsoredUntil: undefined } : item))
      );
    } else if (type === 'stay') {
      setStays((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: false, sponsoredUntil: undefined } : item))
      );
    } else if (type === 'real_estate') {
      setRealEstate((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: false, sponsoredUntil: undefined } : item))
      );
    } else if (type === 'ride') {
      setRides((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isSponsored: false, sponsoredUntil: undefined } : item))
      );
    }

    const nowDate = new Date().toISOString().split('T')[0];
    setBoostRequests((prev) =>
      prev.map((req) =>
        req.listingType === type && req.listingId === id && req.status === 'approved'
          ? { ...req, status: 'revoked', adminNote: reason || 'Boost paused/removed by admin', reviewedAt: nowDate }
          : req
      )
    );

    const matchedReq = boostRequests.find((r) => r.listingType === type && r.listingId === id && r.status === 'approved');
    if (matchedReq) {
      addNotification({
        userId: matchedReq.userId,
        title: 'Post Boost Ended',
        message: `Your boost on "${matchedReq.listingTitle}" was stopped by the administrator${reason ? `: ${reason}` : '.'}`,
        type: 'system'
      });
    }
    logAdminAction(`Removed boost/sponsorship from ${type} ${id}`);
  };

  const submitBoostRequest = (data: {
    listingType: BoostListingType;
    listingId: string;
    listingTitle: string;
    planId: string;
    paystackReference?: string;
  }): { success: boolean; status?: 'approved' | 'pending'; message?: string; request?: BoostRequest } => {
    if (!currentUser) {
      return { success: false, message: 'Please sign in to boost a post.' };
    }
    const boostCfg = settingsRef.current.boostSettings || INITIAL_SETTINGS.boostSettings!;
    if (!boostCfg.isEnabled) {
      return { success: false, message: 'Post boosting is currently paused by the administrator.' };
    }
    const plan = boostCfg.plans.find((p) => p.id === data.planId && p.isActive);
    if (!plan) {
      return { success: false, message: 'Selected boost plan is no longer available.' };
    }

    const nowDate = new Date().toISOString().split('T')[0];
    const autoApprove = !boostCfg.requireAdminApproval;
    const sponsoredUntil = autoApprove ? computeSponsoredUntil(plan.days) : undefined;

    const newReq: BoostRequest = {
      id: `boost_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      listingType: data.listingType,
      listingId: data.listingId,
      listingTitle: data.listingTitle,
      userId: currentUser.id,
      userName: currentUser.name,
      planId: plan.id,
      planLabel: plan.label,
      days: plan.days,
      price: plan.price,
      status: autoApprove ? 'approved' : 'pending',
      createdAt: nowDate,
      reviewedAt: autoApprove ? nowDate : undefined,
      sponsoredUntil,
      paystackReference: data.paystackReference
    };

    setBoostRequests((prev) => [newReq, ...prev]);

    if (autoApprove) {
      sponsorListing(data.listingType, data.listingId, plan.days);
      addNotification({
        userId: currentUser.id,
        title: 'Post Boost Activated!',
        message: `"${data.listingTitle}" is now boosted for ${plan.days} day(s) until ${sponsoredUntil}.`,
        type: 'system'
      });
      return {
        success: true,
        status: 'approved',
        message: `Boost activated! Your post is sponsored until ${sponsoredUntil}.`,
        request: newReq
      };
    }

    addNotification({
      userId: currentUser.id,
      title: 'Boost Request Submitted',
      message: `Your ${plan.label} boost request for "${data.listingTitle}" is awaiting admin approval.`,
      type: 'system'
    });
    return {
      success: true,
      status: 'pending',
      message: 'Boost request sent! It will go live once the admin approves it.',
      request: newReq
    };
  };

  const approveBoostRequest = (requestId: string, overrideDays?: number) => {
    const req = boostRequests.find((r) => r.id === requestId);
    if (!req) return;
    const days = overrideDays && overrideDays > 0 ? overrideDays : req.days;
    const sponsoredUntil = computeSponsoredUntil(days);
    const nowDate = new Date().toISOString().split('T')[0];

    sponsorListing(req.listingType, req.listingId, days);
    setBoostRequests((prev) =>
      prev.map((item) =>
        item.id === requestId
          ? { ...item, status: 'approved', days, sponsoredUntil, reviewedAt: nowDate, adminNote: undefined }
          : item
      )
    );
    addNotification({
      userId: req.userId,
      title: 'Boost Request Approved',
      message: `Your post "${req.listingTitle}" is now boosted for ${days} day(s) until ${sponsoredUntil}.`,
      type: 'system'
    });
    logAdminAction(`Approved ${days}-day boost for "${req.listingTitle}" (${req.listingType})`);
  };

  const rejectBoostRequest = (requestId: string, adminNote?: string) => {
    const req = boostRequests.find((r) => r.id === requestId);
    if (!req) return;
    const nowDate = new Date().toISOString().split('T')[0];

    setBoostRequests((prev) =>
      prev.map((item) =>
        item.id === requestId
          ? { ...item, status: 'rejected', adminNote: adminNote?.trim() || 'Request declined by admin', reviewedAt: nowDate }
          : item
      )
    );
    addNotification({
      userId: req.userId,
      title: 'Boost Request Declined',
      message: `Your boost request for "${req.listingTitle}" was declined${adminNote?.trim() ? `: ${adminNote.trim()}` : '.'}`,
      type: 'system'
    });
    logAdminAction(`Rejected boost request for "${req.listingTitle}"`);
  };

  // Services state
  const [services, setServices] = useState<ServiceListing[]>(() => {
    const saved = localStorage.getItem('bizmart_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  useEffect(() => {
    localStorage.setItem('bizmart_services', JSON.stringify(services));
  }, [services]);

  const addService = (servData: Omit<ServiceListing, 'id' | 'createdAt' | 'isApproved' | 'rating' | 'reviewsCount'>) => {
    const newServ: ServiceListing = {
      ...servData,
      id: `serv_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      isApproved: true,
      rating: 5.0,
      reviewsCount: 1
    };
    setServices((prev) => [newServ, ...prev]);
  };

  const updateService = (id: string, updates: Partial<ServiceListing>) => {
    setServices((prev) => prev.map((s) => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteService = (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  // Stays & Short-Lets state
  const [stays, setStays] = useState<StayListing[]>(() => {
    const saved = localStorage.getItem('bizmart_stays');
    return saved ? JSON.parse(saved) : INITIAL_STAYS;
  });

  useEffect(() => {
    localStorage.setItem('bizmart_stays', JSON.stringify(stays));
  }, [stays]);

  const addStay = (stayData: Omit<StayListing, 'id' | 'createdAt' | 'isApproved' | 'rating' | 'reviewsCount'>) => {
    const newStay: StayListing = {
      ...stayData,
      id: `stay_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      isApproved: true,
      rating: 5.0,
      reviewsCount: 1
    };
    setStays((prev) => [newStay, ...prev]);
  };

  const updateStay = (id: string, updates: Partial<StayListing>) => {
    setStays((prev) => prev.map((s) => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteStay = (id: string) => {
    setStays((prev) => prev.filter((s) => s.id !== id));
  };

  // Real Estate state
  const [realEstate, setRealEstate] = useState<RealEstateListing[]>(() => {
    const saved = localStorage.getItem('bizmart_real_estate');
    return saved ? JSON.parse(saved) : INITIAL_REAL_ESTATE;
  });

  useEffect(() => {
    localStorage.setItem('bizmart_real_estate', JSON.stringify(realEstate));
  }, [realEstate]);

  const addRealEstate = (reData: Omit<RealEstateListing, 'id' | 'createdAt' | 'isApproved'>) => {
    const newRE: RealEstateListing = {
      ...reData,
      id: `re_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      isApproved: true
    };
    setRealEstate((prev) => [newRE, ...prev]);
  };

  const updateRealEstate = (id: string, updates: Partial<RealEstateListing>) => {
    setRealEstate((prev) => prev.map((r) => r.id === id ? { ...r, ...updates } : r));
  };

  const deleteRealEstate = (id: string) => {
    setRealEstate((prev) => prev.filter((r) => r.id !== id));
  };

  // Rides state
  const [rides, setRides] = useState<RideListing[]>(() => {
    const saved = localStorage.getItem('bizmart_rides');
    return saved ? JSON.parse(saved) : INITIAL_RIDES;
  });

  useEffect(() => {
    localStorage.setItem('bizmart_rides', JSON.stringify(rides));
  }, [rides]);

  const addRide = (rideData: Omit<RideListing, 'id' | 'createdAt' | 'tripsCount' | 'rating'>) => {
    const newRide: RideListing = {
      ...rideData,
      id: `ride_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      tripsCount: 0,
      rating: 5.0
    };
    setRides((prev) => [newRide, ...prev]);
  };

  const updateRide = (id: string, updates: Partial<RideListing>) => {
    setRides((prev) => prev.map((r) => r.id === id ? { ...r, ...updates } : r));
  };

  const toggleRideAvailability = (id: string) => {
    setRides((prev) => prev.map((r) => r.id === id ? { ...r, isAvailableNow: !r.isAvailableNow } : r));
  };

  const deleteRide = (id: string) => {
    setRides((prev) => prev.filter((r) => r.id !== id));
  };

  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('bizmart_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('bizmart_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) => prev.map((item) => item.product.id === productId ? { ...item, quantity } : item));
  };

  const clearCart = () => setCart([]);

  // Orders & Escrow state
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('bizmart_orders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('bizmart_orders', JSON.stringify(orders));
  }, [orders]);

  const createOrder = (orderData: {
    items: CartItem[];
    paymentMethod: Order['paymentMethod'];
    shippingAddress: Order['shippingAddress'];
    buyerInfo: { name: string; email: string; phone: string };
    initialStatus?: EscrowStatus;
    escrowReference?: string;
    payscrowTransactionNumber?: string;
    payscrowPaymentLink?: string;
    paystackReference?: string;
    paystackAuthorizationUrl?: string;
    paymentProviderStatus?: string;
  }) => {
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const deliveryCharge = orderData.items.reduce((max, item) => Math.max(max, item.product.shippingCharge || 0), 0);
    
    // Commission Calculation: strictly 0% if isCommissionActive is false
    const commRate = settings.commissionSettings.isCommissionActive ? settings.commissionSettings.buyerPercent : 0;
    const commAmount = Math.round((subtotal * commRate) / 100);
    const totalAmount = subtotal + deliveryCharge + commAmount;

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: `GBM-${Math.floor(100000 + Math.random() * 900000)}`,
      buyerId: currentUser ? currentUser.id : 'guest_buyer',
      buyerName: orderData.buyerInfo.name,
      buyerEmail: orderData.buyerInfo.email,
      buyerPhone: orderData.buyerInfo.phone,
      items: orderData.items,
      subtotal,
      deliveryCharge,
      platformCommissionRate: commRate,
      platformCommissionAmount: commAmount,
      totalAmount,
      currency: 'NGN',
      paymentMethod: orderData.paymentMethod,
      // PayScrow/Paystack remain source of truth: never mark Payment Secured until verified!
      escrowStatus: orderData.initialStatus || 'Awaiting Payment',
      escrowReference: orderData.escrowReference || orderData.payscrowTransactionNumber || orderData.paystackReference || undefined,
      payscrowTransactionNumber: orderData.payscrowTransactionNumber,
      payscrowPaymentLink: orderData.payscrowPaymentLink,
      paystackReference: orderData.paystackReference,
      paystackAuthorizationUrl: orderData.paystackAuthorizationUrl,
      paymentProviderStatus: orderData.paymentProviderStatus,
      shippingAddress: orderData.shippingAddress,
      deliveryTracking: {
        carrier: 'GlobalBizMart Logistics / GIG Logistics',
        trackingNumber: `GBM-TRK-${Math.floor(100000 + Math.random() * 900000)}`,
        shippedDate: new Date().toLocaleDateString()
      },
      createdAt: new Date().toISOString()
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Notify buyer
    if (currentUser) {
      addNotification({
        userId: currentUser.id,
        title: `Order ${newOrder.orderNumber} Placed`,
        message: `Your order totaling ₦${totalAmount.toLocaleString()} is ${newOrder.escrowStatus}.`,
        type: 'order'
      });
    }
    // Notify each seller involved in this order
    const notifiedSellers = new Set<string>();
    orderData.items.forEach((item) => {
      const sid = item.product.sellerId;
      if (sid && !notifiedSellers.has(sid)) {
        notifiedSellers.add(sid);
        addNotification({
          userId: sid,
          title: `New Sale Order ${newOrder.orderNumber}`,
          message: `${orderData.buyerInfo.name} ordered "${item.product.title}".`,
          type: 'order'
        });
      }
    });

    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: EscrowStatus, note?: string) => {
    setOrders((prev) => prev.map((ord) => {
      if (ord.id === orderId) {
        return {
          ...ord,
          escrowStatus: status,
          deliveryTracking: note ? { ...ord.deliveryTracking!, trackingNumber: note } : ord.deliveryTracking
        };
      }
      return ord;
    }));
  };

  const updateOrderRecord = (orderId: string, updates: Partial<Order>) => {
    setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, ...updates } : ord)));
  };

  // Support Group Chat
  const [groupMessages, setGroupMessages] = useState<SupportGroupMessage[]>(() => {
    const saved = localStorage.getItem('bizmart_group_messages');
    return saved ? JSON.parse(saved) : INITIAL_GROUP_MESSAGES;
  });

  useEffect(() => {
    localStorage.setItem('bizmart_group_messages', JSON.stringify(groupMessages));
  }, [groupMessages]);

  const sendGroupMessage = (text: string) => {
    if (!text.trim()) return;
    const newMsg: SupportGroupMessage = {
      id: `grp_msg_${Date.now()}`,
      userId: currentUser ? currentUser.id : 'guest_user',
      userName: currentUser ? currentUser.name : 'Verified Member',
      userAvatar: currentUser?.avatar || '/icon.svg',
      roleBadge: currentUser?.roles.includes('seller') ? 'Seller' : (currentUser?.roles.includes('host') ? 'Host' : 'Member'),
      message: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setGroupMessages((prev) => [...prev, newMsg]);
  };

  const inviteUserToGroup = (_email: string) => {
    // Simulates an invitation email dispatch
    return true;
  };

  // Direct 1-on-1 Messages
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>(() => {
    const saved = localStorage.getItem('bizmart_direct_messages');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('bizmart_direct_messages', JSON.stringify(directMessages));
  }, [directMessages]);

  const sendDirectMessage = (receiverId: string, text: string, itemContext?: DirectMessage['itemContext']) => {
    if (!text.trim() || !currentUser) return;
    const senderId = currentUser.id;
    const conversationId = [senderId, receiverId].sort().join('_');
    const newDM: DirectMessage = {
      id: `dm_${Date.now()}`,
      conversationId,
      senderId,
      senderName: currentUser.name,
      receiverId,
      itemContext,
      message: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setDirectMessages((prev) => [...prev, newDM]);
    addNotification({
      userId: receiverId,
      title: `New Message from ${currentUser.name}`,
      message: text.trim().slice(0, 90),
      type: 'message'
    });
  };

  // Direct Email Enquiries
  const [emailEnquiries, setEmailEnquiries] = useState<{ id: string; targetId: string; targetType: string; senderEmail: string; senderName: string; subject: string; message: string; timestamp: string }[]>(() => {
    const saved = localStorage.getItem('bizmart_email_enquiries');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_email_enquiries', JSON.stringify(emailEnquiries));
    } catch {
      // ignore storage errors
    }
  }, [emailEnquiries]);

  const sendEmailEnquiry = (data: { targetId: string; targetType: string; senderEmail: string; senderName: string; subject: string; message: string }) => {
    const newEnq = {
      id: `enq_${Date.now()}`,
      ...data,
      timestamp: new Date().toLocaleString()
    };
    setEmailEnquiries((prev) => [newEnq, ...prev]);
  };

  // Customer Reviews & Testimonials (readable publicly by unregistered visitors)
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_reviews');
      return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_reviews', JSON.stringify(reviews));
    } catch {
      // ignore storage errors
    }
  }, [reviews]);

  const addReview = (reviewData: Omit<Review, 'id' | 'createdAt'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `rev_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setReviews((prev) => [newReview, ...prev]);
    if (reviewData.targetOwnerId) {
      addNotification({
        userId: reviewData.targetOwnerId,
        title: `New ${reviewData.rating}★ Review`,
        message: `${reviewData.authorName} reviewed "${reviewData.targetTitle || reviewData.targetType}".`,
        type: 'review'
      });
    }
  };

  const replyToReview = (reviewId: string, replyText: string) => {
    if (!replyText.trim()) return;
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              hostReply: replyText.trim(),
              hostRepliedAt: new Date().toISOString().split('T')[0]
            }
          : r
      )
    );
  };

  // Per-User Notifications state
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_notifications', JSON.stringify(notifications));
    } catch {
      // ignore storage errors
    }
  }, [notifications]);

  const addNotification = (data: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>) => {
    const newNotif: AppNotification = {
      ...data,
      id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      isRead: false,
      createdAt: new Date().toLocaleString()
    };
    setNotifications((prev) => [newNotif, ...prev].slice(0, 300));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = (userId: string) => {
    setNotifications((prev) => prev.map((n) => (n.userId === userId ? { ...n, isRead: true } : n)));
  };

  // Per-User Login Sessions state
  const [loginSessions, setLoginSessions] = useState<LoginSession[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_login_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_login_sessions', JSON.stringify(loginSessions));
    } catch {
      // ignore storage errors
    }
  }, [loginSessions]);

  const recordLoginSession = (user: User) => {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const device = /Mobi|Android/i.test(ua)
      ? 'Mobile Browser'
      : /iPad|Tablet/i.test(ua)
      ? 'Tablet Browser'
      : 'Desktop Web Browser';
    const newSession: LoginSession = {
      id: `sess_${Date.now()}`,
      userId: user.id,
      device,
      location: `${user.city || 'Lagos'}, ${user.country || 'Nigeria'}`,
      lastActive: new Date().toLocaleString(),
      isCurrent: true
    };
    setLoginSessions((prev) => [
      newSession,
      ...prev.map((s) => (s.userId === user.id ? { ...s, isCurrent: false } : s))
    ].slice(0, 50));
  };

  const revokeLoginSession = (id: string) => {
    setLoginSessions((prev) => prev.filter((s) => s.id !== id));
  };

  // Service Bookings & Quotations state
  const [serviceBookings, setServiceBookings] = useState<ServiceBooking[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_service_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_service_bookings', JSON.stringify(serviceBookings));
    } catch {
      // ignore storage errors
    }
  }, [serviceBookings]);

  const createServiceBooking = (
    data: Omit<ServiceBooking, 'id' | 'createdAt' | 'status'> & { status?: ServiceBooking['status'] }
  ): ServiceBooking => {
    const booking: ServiceBooking = {
      ...data,
      id: `svbk_${Date.now()}`,
      status: data.status || 'Pending',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setServiceBookings((prev) => [booking, ...prev]);
    addNotification({
      userId: booking.providerId,
      title: `New Service Booking`,
      message: `${booking.customerName} requested "${booking.serviceTitle}" for ${booking.requestedDate}.`,
      type: 'booking'
    });
    addNotification({
      userId: booking.customerId,
      title: `Service Booking Sent`,
      message: `Your booking for "${booking.serviceTitle}" is pending confirmation.`,
      type: 'booking'
    });
    return booking;
  };

  const updateServiceBooking = (id: string, updates: Partial<ServiceBooking>) => {
    setServiceBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const next = { ...b, ...updates };
        if (updates.status && updates.status !== b.status) {
          addNotification({
            userId: b.customerId,
            title: `Service Booking ${updates.status}`,
            message: `Your booking for "${b.serviceTitle}" is now ${updates.status}.`,
            type: 'booking'
          });
        }
        return next;
      })
    );
  };

  // Accommodation Bookings state
  const [stayBookings, setStayBookings] = useState<AccommodationBooking[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_stay_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_stay_bookings', JSON.stringify(stayBookings));
    } catch {
      // ignore storage errors
    }
  }, [stayBookings]);

  // Admin-managed Accommodation Locations Registry
  const [locations, setLocations] = useState<LocationRegistry>(() => {
    try {
      const saved = localStorage.getItem('bizmart_locations');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          countries: Array.isArray(parsed.countries) ? parsed.countries : INITIAL_LOCATION_REGISTRY.countries,
          states: Array.isArray(parsed.states) ? parsed.states : INITIAL_LOCATION_REGISTRY.states,
          cities: Array.isArray(parsed.cities) ? parsed.cities : INITIAL_LOCATION_REGISTRY.cities,
          neighbourhoods: Array.isArray(parsed.neighbourhoods) ? parsed.neighbourhoods : INITIAL_LOCATION_REGISTRY.neighbourhoods
        };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_LOCATION_REGISTRY;
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_locations', JSON.stringify(locations));
    } catch {
      // ignore storage errors
    }
  }, [locations]);

  const updateLocations = (next: LocationRegistry) => {
    setLocations(next);
    logAdminAction(
      `Updated accommodation location directory (${next.countries.length} countries, ${next.states.length} states, ${next.cities.length} cities, ${next.neighbourhoods.length} neighbourhoods)`
    );
  };

  // Helper: expand check-in -> check-out nights (inclusive of check-in, exclusive of check-out)
  const expandDateRange = (startStr: string, endStr: string): string[] => {
    if (!startStr || !endStr) return [];
    const dates: string[] = [];
    const start = new Date(`${startStr}T00:00:00`);
    const end = new Date(`${endStr}T00:00:00`);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return [];
    const cursor = new Date(start);
    let guard = 0;
    while (cursor < end && guard < 730) {
      dates.push(cursor.toISOString().split('T')[0]);
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
    }
    return dates;
  };

  const getBookedDatesForStay = (stayId: string): string[] => {
    const reserved = new Set<string>();
    stayBookings
      .filter((b) => b.stayId === stayId && (b.status === 'Pending' || b.status === 'Approved'))
      .forEach((b) => {
        expandDateRange(b.checkInDate, b.checkOutDate).forEach((d) => reserved.add(d));
      });
    return Array.from(reserved).sort();
  };

  const isStayDateRangeAvailable = (
    stayId: string,
    checkIn: string,
    checkOut: string
  ): { available: boolean; reason?: string } => {
    if (!checkIn || !checkOut) {
      return { available: false, reason: 'Please select both check-in and check-out dates.' };
    }
    const startMs = new Date(`${checkIn}T00:00:00`).getTime();
    const endMs = new Date(`${checkOut}T00:00:00`).getTime();
    if (isNaN(startMs) || isNaN(endMs) || endMs <= startMs) {
      return { available: false, reason: 'Check-out date must be after check-in date.' };
    }

    const stay = stays.find((s) => s.id === stayId);
    const requestedNights = expandDateRange(checkIn, checkOut);

    // Check host-blocked dates
    const blockedSet = new Set(stay?.blockedDates || []);
    const blockedConflict = requestedNights.find((d) => blockedSet.has(d));
    if (blockedConflict) {
      return {
        available: false,
        reason: `Date ${blockedConflict} is blocked by the host. Please select different dates.`
      };
    }

    // Check existing active reservations (Pending or Approved) using strict half-open interval overlap
    const overlapping = stayBookings.find((b) => {
      if (b.stayId !== stayId) return false;
      if (b.status !== 'Pending' && b.status !== 'Approved') return false;
      const bStart = new Date(`${b.checkInDate}T00:00:00`).getTime();
      const bEnd = new Date(`${b.checkOutDate}T00:00:00`).getTime();
      return startMs < bEnd && bStart < endMs;
    });

    if (overlapping) {
      return {
        available: false,
        reason: `These dates overlap an existing reservation (${overlapping.checkInDate} to ${overlapping.checkOutDate}). Double booking is not allowed.`
      };
    }

    return { available: true };
  };

  const createStayBooking = (
    data: Omit<AccommodationBooking, 'id' | 'createdAt' | 'status'> & { status?: AccommodationBooking['status'] }
  ): AccommodationBooking => {
    // Atomic availability & double-booking lock check before committing reservation
    const availability = isStayDateRangeAvailable(data.stayId, data.checkInDate, data.checkOutDate);
    if (!availability.available) {
      throw new Error(availability.reason || 'Selected dates are no longer available.');
    }

    const booking: AccommodationBooking = {
      ...data,
      id: `stbk_${Date.now()}`,
      status: data.status || 'Pending',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setStayBookings((prev) => [booking, ...prev]);
    addNotification({
      userId: booking.hostId,
      title: `New Reservation Request`,
      message: `${booking.guestName} requested "${booking.stayTitle}" (${booking.checkInDate} → ${booking.checkOutDate}).`,
      type: 'booking'
    });
    addNotification({
      userId: booking.guestId,
      title: `Reservation Submitted`,
      message: `Your reservation for "${booking.stayTitle}" is ${booking.status}.`,
      type: 'booking'
    });
    return booking;
  };

  const updateStayBooking = (id: string, updates: Partial<AccommodationBooking>) => {
    setStayBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const next = { ...b, ...updates };
        if (updates.status && updates.status !== b.status) {
          addNotification({
            userId: b.guestId,
            title: `Reservation ${updates.status}`,
            message: `Your reservation for "${b.stayTitle}" has been marked ${updates.status}.`,
            type: 'booking'
          });
        }
        return next;
      })
    );
  };

  // Custom Service Category Suggestions & Moderation Queue
  const [suggestedCategories, setSuggestedCategories] = useState<SuggestedServiceCategory[]>(() => {
    try {
      const saved = localStorage.getItem('bizmart_suggested_categories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bizmart_suggested_categories', JSON.stringify(suggestedCategories));
    } catch {
      // ignore storage errors
    }
  }, [suggestedCategories]);

  const approvedCustomCategories = Array.from(
    new Set(
      suggestedCategories
        .filter((c) => c.status === 'approved')
        .map((c) => c.categoryName.trim())
        .filter(Boolean)
    )
  );

  const submitSuggestedCategory = (
    data: Omit<SuggestedServiceCategory, 'id' | 'status' | 'createdAt'>
  ): SuggestedServiceCategory => {
    const item: SuggestedServiceCategory = {
      ...data,
      id: `sugcat_${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setSuggestedCategories((prev) => [item, ...prev]);
    addNotification({
      userId: data.submittedByUserId,
      title: 'Service Category Submitted',
      message: `"${data.categoryName}" is now in the administrator moderation queue.`,
      type: 'system'
    });
    return item;
  };

  const publishApprovedSuggestionAsService = (item: SuggestedServiceCategory, finalCategoryLabel: string) => {
    const submitter = allUsers.find((u) => u.id === item.submittedByUserId);
    addService({
      title: `${finalCategoryLabel} — ${item.submittedByName}`,
      category: 'Custom User Services',
      subcategory: finalCategoryLabel,
      providerId: item.submittedByUserId,
      providerName: item.submittedByName,
      providerPhone: item.contactInfo,
      providerEmail: submitter?.email || '',
      providerAvatar: submitter?.avatar || '/pwa-192x192.png',
      experienceYears: 2,
      startingPrice: item.price,
      currency: 'NGN',
      location: item.location,
      state: submitter?.state || 'Lagos',
      city: submitter?.city || item.location,
      serviceCoverage: item.location,
      description: item.description,
      images: item.images.length > 0
        ? item.images
        : ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80'],
      videoUrl: item.videoUrl,
      youtubeUrl: item.youtubeUrl,
      availability: 'Available Today'
    });
  };

  const approveSuggestedCategory = (id: string, renameTo?: string) => {
    const today = new Date().toISOString().split('T')[0];
    const target = suggestedCategories.find((c) => c.id === id);
    if (!target) return;
    const finalName = (renameTo || target.categoryName).trim();
    const updated: SuggestedServiceCategory = {
      ...target,
      categoryName: finalName,
      status: 'approved',
      reviewedAt: today
    };
    setSuggestedCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
    if (target.status !== 'approved' && target.status !== 'merged') {
      publishApprovedSuggestionAsService(updated, finalName);
    }
    addNotification({
      userId: target.submittedByUserId,
      title: 'Category Approved!',
      message: `Your suggested category "${finalName}" was approved and published.`,
      type: 'system'
    });
    logAdminAction(`Approved custom service category "${finalName}"`);
  };

  const rejectSuggestedCategory = (id: string, note?: string) => {
    const today = new Date().toISOString().split('T')[0];
    const target = suggestedCategories.find((c) => c.id === id);
    if (!target) return;
    setSuggestedCategories((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'rejected', adminNote: note?.trim() || c.adminNote, reviewedAt: today } : c
      )
    );
    addNotification({
      userId: target.submittedByUserId,
      title: 'Category Suggestion Not Approved',
      message: `"${target.categoryName}" was rejected${note ? `: ${note}` : '.'}`,
      type: 'system'
    });
    logAdminAction(`Rejected custom service category "${target.categoryName}"`);
  };

  const renameSuggestedCategory = (id: string, newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    setSuggestedCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, categoryName: clean } : c))
    );
    logAdminAction(`Renamed suggested service category ${id} to "${clean}"`);
  };

  const mergeSuggestedCategory = (id: string, targetCategory: string) => {
    const today = new Date().toISOString().split('T')[0];
    const target = suggestedCategories.find((c) => c.id === id);
    const mergedInto = targetCategory.trim();
    if (!target || !mergedInto) return;
    setSuggestedCategories((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'merged', mergedIntoCategory: mergedInto, reviewedAt: today } : c
      )
    );
    if (target.status !== 'approved' && target.status !== 'merged') {
      publishApprovedSuggestionAsService(target, mergedInto);
    }
    addNotification({
      userId: target.submittedByUserId,
      title: 'Category Merged & Published',
      message: `"${target.categoryName}" was merged into "${mergedInto}" and published.`,
      type: 'system'
    });
    logAdminAction(`Merged custom category "${target.categoryName}" into "${mergedInto}"`);
  };

  // User OTP state (Registration phone OTP & Login email OTP)
  const [pendingPhoneOtp, setPendingPhoneOtp] = useState<{ phone: string; code: string; expiresAt: number } | null>(null);
  const [pendingEmailOtp, setPendingEmailOtp] = useState<{ email: string; code: string; expiresAt: number } | null>(null);

  const sendRegistrationPhoneOtp = (phone: string) => {
    const normalizedPhone = phone.replace(/[\s\-()]/g, '');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;
    setPendingPhoneOtp({ phone: normalizedPhone, code, expiresAt });
    return { code, expiresAt, target: phone };
  };

  const verifyRegistrationPhoneOtp = (phone: string, code: string): { valid: boolean; error?: string } => {
    const normalizedPhone = phone.replace(/[\s\-()]/g, '');
    const cleanCode = code.trim();
    if (!pendingPhoneOtp || pendingPhoneOtp.phone !== normalizedPhone) {
      return { valid: false, error: 'Please request a verification code for this phone number first.' };
    }
    if (Date.now() > pendingPhoneOtp.expiresAt) {
      return { valid: false, error: 'Your verification code has expired. Please request a new code.' };
    }
    if (cleanCode !== pendingPhoneOtp.code) {
      return { valid: false, error: 'Incorrect verification code. Please check the 6-digit code and try again.' };
    }
    setPendingPhoneOtp(null);
    return { valid: true };
  };

  const sendLoginEmailOtp = (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;
    setPendingEmailOtp({ email: cleanEmail, code, expiresAt });
    return { code, expiresAt, target: cleanEmail };
  };

  // User Management — real accounts only
  const verifyCredentialsForOtp = (
    email: string,
    password: string
  ): { success: boolean; error?: string; user?: User } => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { success: false, error: 'Please enter both your email address and password.' };
    }

    const found = allUsers.find((u) => u.email.trim().toLowerCase() === cleanEmail);
    if (!found) {
      return { success: false, error: 'No account found with this email address. Please create an account first.' };
    }

    if (found.isBanned) {
      return { success: false, error: 'This account has been banned by the platform owner.' };
    }

    if (found.passwordHash) {
      const candidateHash = hashPassword(password, cleanEmail);
      if (candidateHash !== found.passwordHash) {
        return { success: false, error: 'Incorrect password. Please try again.' };
      }
    }

    return { success: true, user: found };
  };

  const verifyLoginEmailOtp = (
    email: string,
    code: string
  ): { success: boolean; error?: string; user?: User } => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim();
    if (!pendingEmailOtp || pendingEmailOtp.email !== cleanEmail) {
      return { success: false, error: 'Please request a login verification code first.' };
    }
    if (Date.now() > pendingEmailOtp.expiresAt) {
      return { success: false, error: 'Your login code has expired. Please request a new code.' };
    }
    if (cleanCode !== pendingEmailOtp.code) {
      return { success: false, error: 'Incorrect one-time code. Please check the 6-digit code and try again.' };
    }

    const found = allUsers.find((u) => u.email.trim().toLowerCase() === cleanEmail);
    if (!found) {
      return { success: false, error: 'Account could not be found.' };
    }

    const updatedUser: User = { ...found, emailVerified: true };
    setAllUsers((prev) => prev.map((u) => (u.id === found.id ? updatedUser : u)));
    setCurrentUser(updatedUser);
    recordLoginSession(updatedUser);
    setPendingEmailOtp(null);

    const ownerEmail = (settings.adminEmail || 'hyginustina46@gmail.com').trim().toLowerCase();
    if (cleanEmail !== ownerEmail && isAdminAuthenticated) {
      setIsAdminAuthenticated(false);
    }
    return { success: true, user: updatedUser };
  };

  const loginWithCredentials = (
    email: string,
    password: string
  ): { success: boolean; error?: string; user?: User } => {
    const check = verifyCredentialsForOtp(email, password);
    if (!check.success || !check.user) return check;
    setCurrentUser(check.user);
    recordLoginSession(check.user);
    const ownerEmail = (settings.adminEmail || 'hyginustina46@gmail.com').trim().toLowerCase();
    if (email.trim().toLowerCase() !== ownerEmail && isAdminAuthenticated) {
      setIsAdminAuthenticated(false);
    }
    return check;
  };

  const logoutUser = () => {
    if (currentUser) {
      setLoginSessions((prev) =>
        prev.map((s) => (s.userId === currentUser.id ? { ...s, isCurrent: false } : s))
      );
    }
    setCurrentUser(null);
    setIsAdminAuthenticated(false);
  };

  const registerUser = (userData: Partial<User> & { password?: string }) => {
    const nameCheck = validateRealName(userData.name || '');
    if (!nameCheck.valid) {
      throw new Error(nameCheck.error || 'Please enter your real full name.');
    }

    const emailCheck = validateRealEmail(userData.email || '');
    if (!emailCheck.valid) {
      throw new Error(emailCheck.error || 'Please enter a valid real email address.');
    }

    const duplicate = allUsers.some(
      (u) => u.email.trim().toLowerCase() === emailCheck.normalized
    );
    if (duplicate) {
      throw new Error('An account with this email address already exists. Please sign in instead.');
    }

    const phoneCheck = validateRealPhone(userData.phone || '');
    if (!phoneCheck.valid) {
      throw new Error(phoneCheck.error || 'Please enter a valid real phone number.');
    }

    const rawPassword = userData.password || '';
    if (rawPassword.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const ownerEmail = (settings.adminEmail || 'hyginustina46@gmail.com').trim().toLowerCase();
    if (emailCheck.normalized !== ownerEmail && isAdminAuthenticated) {
      setIsAdminAuthenticated(false);
    }

    const safeUsernameBase = nameCheck.normalized.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'member';

    // In GlobalBizMart, single account supports multiple roles automatically!
    const newUser: User = {
      id: `user_${Date.now()}`,
      name: nameCheck.normalized,
      username: userData.username || `${safeUsernameBase}_${Math.floor(100 + Math.random() * 900)}`,
      email: emailCheck.normalized,
      phone: phoneCheck.normalized,
      passwordHash: hashPassword(rawPassword, emailCheck.normalized),
      address: (userData.address || '').trim(),
      country: (userData.country || 'Nigeria').trim(),
      state: (userData.state || 'Lagos').trim(),
      city: (userData.city || 'Lagos').trim(),
      avatar: userData.avatar || '/pwa-192x192.png',
      isVerified: true,
      phoneVerified: Boolean(userData.phoneVerified ?? true),
      emailVerified: Boolean(userData.emailVerified ?? false),
      isSuspended: false,
      isBanned: false,
      roles: ['buyer', 'seller', 'host', 'service_provider', 'real_estate_agent', 'ride_driver'], // UNIFIED ROLES
      joinedDate: new Date().toISOString().split('T')[0],
      connectedSocials: {}
    };
    setAllUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    recordLoginSession(newUser);
    addNotification({
      userId: newUser.id,
      title: 'Welcome to GlobalBizMart',
      message: 'Your unified buyer, seller, service provider, and host account is ready.',
      type: 'system'
    });
    return newUser;
  };

  const updateUserProfile = (updated: Partial<User>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updated };
    setCurrentUser(updatedUser);
    setAllUsers((prev) => prev.map((u) => u.id === currentUser.id ? updatedUser : u));
  };

  const changeUserPassword = (
    currentPassword: string,
    newPassword: string
  ): { success: boolean; error?: string } => {
    if (!currentUser) return { success: false, error: 'You must be signed in to change your password.' };
    if (newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters long.' };
    }
    const cleanEmail = currentUser.email.trim().toLowerCase();
    if (currentUser.passwordHash) {
      const currentHash = hashPassword(currentPassword, cleanEmail);
      if (currentHash !== currentUser.passwordHash) {
        return { success: false, error: 'Current password is incorrect.' };
      }
    }
    const newHash = hashPassword(newPassword, cleanEmail);
    updateUserProfile({ passwordHash: newHash });
    addNotification({
      userId: currentUser.id,
      title: 'Password Updated',
      message: 'Your account password was changed successfully.',
      type: 'security'
    });
    return { success: true };
  };

  const updateUserEmailOrPhone = (
    email: string,
    phone: string
  ): { success: boolean; error?: string } => {
    if (!currentUser) return { success: false, error: 'You must be signed in.' };
    const emailCheck = validateRealEmail(email);
    if (!emailCheck.valid) return { success: false, error: emailCheck.error || 'Please enter a valid email address.' };
    const duplicate = allUsers.some(
      (u) => u.id !== currentUser.id && u.email.trim().toLowerCase() === emailCheck.normalized
    );
    if (duplicate) return { success: false, error: 'That email address is already registered to another account.' };
    const phoneCheck = validateRealPhone(phone);
    if (!phoneCheck.valid) return { success: false, error: phoneCheck.error || 'Please enter a valid phone number.' };

    const emailChanged = emailCheck.normalized !== currentUser.email.trim().toLowerCase();
    const phoneChanged = phoneCheck.normalized !== currentUser.phone;
    updateUserProfile({
      email: emailCheck.normalized,
      phone: phoneCheck.normalized,
      emailVerified: emailChanged ? false : currentUser.emailVerified,
      phoneVerified: phoneChanged ? false : currentUser.phoneVerified
    });
    addNotification({
      userId: currentUser.id,
      title: 'Contact Details Updated',
      message: 'Your account email or phone number has been updated.',
      type: 'security'
    });
    return { success: true };
  };

  const toggleUserVerification = (userId: string) => {
    setAllUsers((prev) => prev.map((u) => u.id === userId ? { ...u, isVerified: !u.isVerified } : u));
    logAdminAction(`Toggled verification status for user ${userId}`);
  };

  const toggleUserSuspension = (userId: string) => {
    setAllUsers((prev) => prev.map((u) => u.id === userId ? { ...u, isSuspended: !u.isSuspended } : u));
    logAdminAction(`Toggled suspension status for user ${userId}`);
  };

  const toggleUserBan = (userId: string) => {
    setAllUsers((prev) => prev.map((u) => u.id === userId ? { ...u, isBanned: !u.isBanned } : u));
    logAdminAction(`Toggled permanent ban status for user ${userId}`);
  };

  return (
    <MarketplaceContext.Provider value={{
      isDarkMode,
      toggleTheme,
      setDefaultTheme,
      currentUser,
      setCurrentUser,
      loginWithCredentials,
      verifyCredentialsForOtp,
      sendRegistrationPhoneOtp,
      verifyRegistrationPhoneOtp,
      sendLoginEmailOtp,
      verifyLoginEmailOtp,
      logoutUser,
      registerUser,
      updateUserProfile,
      changeUserPassword,
      updateUserEmailOrPhone,
      isAdminAuthenticated,
      adminLoginAttempts,
      adminAuditLogs,
      adminEmail,
      adminMasterPassword,
      currentAdminOtp,
      lastOtpSentTimestamp,
      lastDispatchedEmailNotification,
      sendAdmin2FACode,
      verifyAdminCredentials,
      verifyAdmin2FA,
      adminLogout,
      logAdminAction,
      updateAdminMasterPassword,
      updateAdminEmail,
      resetAdminMasterPasswordWithOTP,
      settings,
      updateSettings,
      updateCommissionSettings,
      updateWebsiteContent,
      updateSocialLinks,
      updateBoostSettings,
      deleteTickerUpdate,
      resetWebsiteContentToDefault,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      boostProduct,
      sponsorListing,
      unboostListing,
      boostRequests,
      submitBoostRequest,
      approveBoostRequest,
      rejectBoostRequest,
      services,
      addService,
      updateService,
      deleteService,
      stays,
      addStay,
      updateStay,
      deleteStay,
      realEstate,
      addRealEstate,
      updateRealEstate,
      deleteRealEstate,
      rides,
      addRide,
      updateRide,
      toggleRideAvailability,
      deleteRide,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      orders,
      createOrder,
      updateOrderStatus,
      updateOrderRecord,
      groupMessages,
      sendGroupMessage,
      inviteUserToGroup,
      directMessages,
      sendDirectMessage,
      emailEnquiries,
      sendEmailEnquiry,
      reviews,
      addReview,
      replyToReview,
      serviceBookings,
      createServiceBooking,
      updateServiceBooking,
      stayBookings,
      createStayBooking,
      updateStayBooking,
      notifications,
      addNotification,
      markNotificationRead,
      markAllNotificationsRead,
      loginSessions,
      revokeLoginSession,
      suggestedCategories,
      approvedCustomCategories,
      submitSuggestedCategory,
      approveSuggestedCategory,
      rejectSuggestedCategory,
      renameSuggestedCategory,
      mergeSuggestedCategory,
      locations,
      updateLocations,
      getBookedDatesForStay,
      isStayDateRangeAvailable,
      allUsers,
      toggleUserVerification,
      toggleUserSuspension,
      toggleUserBan
    }}>
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
