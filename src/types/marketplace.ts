/**
 * GlobalBizMart - Core Marketplace Type Definitions
 */

export type UserRole = 
  | 'buyer' 
  | 'seller' 
  | 'service_provider' 
  | 'host' 
  | 'real_estate_agent' 
  | 'ride_driver' 
  | 'admin';

export interface SavedAddress {
  id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  isDefault?: boolean;
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  orderUpdates: boolean;
  bookingAlerts: boolean;
  messages: boolean;
  promotions: boolean;
}

export interface PrivacySettings {
  showPhone: boolean;
  showEmail: boolean;
  showLocation: boolean;
  showOnlineStatus: boolean;
  allowPublicReviews: boolean;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  address?: string;
  country: string;
  state: string;
  city: string;
  avatar: string;
  isVerified: boolean;
  phoneVerified?: boolean;
  emailVerified?: boolean;
  isSuspended: boolean;
  isBanned: boolean;
  roles: UserRole[];
  joinedDate: string;
  passwordHash?: string;
  bio?: string;
  shopName?: string;
  shopDescription?: string;
  twoFactorEnabled?: boolean;
  savedAddresses?: SavedAddress[];
  notificationPreferences?: NotificationPreferences;
  privacySettings?: PrivacySettings;
  connectedSocials: {
    youtube?: string;
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    whatsapp?: string;
    gdrive?: string;
  };
  connectedPaymentAccount?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    isVerified: boolean;
  };
}

export type ProductCategory = 
  | 'Electronics' 
  | 'Fashion' 
  | 'Home & Living' 
  | 'Beauty & Personal Care' 
  | 'Food & Groceries' 
  | 'Vehicles & Automotive' 
  | 'Baby & Children' 
  | 'Sports & Fitness' 
  | 'Agriculture & Farming' 
  | 'Construction Materials'
  | 'Selling digital products';

export interface Product {
  id: string;
  title: string;
  description: string;
  category: ProductCategory;
  subcategory: string;
  price: number;
  currency: string;
  condition: 'Brand New' | 'Like New' | 'Refurbished' | 'Fairly Used';
  stock: number;
  brand: string;
  specifications?: string;
  location: string;
  country: string;
  state: string;
  city: string;
  deliveryAvailable: boolean;
  shippingCharge: number;
  returnPolicy: string;
  images: string[];
  videoUrl?: string; // direct video up to 60s
  videoThumbnail?: string; // auto-generated poster thumbnail
  youtubeUrl?: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  sellerEmail: string;
  sellerRating: number;
  sellerVerified: boolean;
  isSponsored?: boolean;
  sponsoredUntil?: string;
  isPaused?: boolean;
  renewedAt?: string;
  isDigital?: boolean;
  downloadUrl?: string;
  fileFormat?: string; // e.g., 'PDF E-Book', 'ZIP Source Code', 'Canva Template', 'Audio Preset'
  views: number;
  createdAt: string;
}

export type ServiceCategory = 
  | 'Satellite & TV Installation'
  | 'Repairs & Maintenance'
  | 'Construction & Improvement'
  | 'Food, Catering & Bakery'
  | 'Beauty & Lifestyle'
  | 'Digital & Professional Services'
  | 'Cleaning & Domestic Services'
  | 'Custom User Services';

export interface ServiceListing {
  id: string;
  title: string;
  category: ServiceCategory;
  subcategory: string;
  providerId: string;
  providerName: string;
  providerPhone: string;
  providerEmail: string;
  providerAvatar: string;
  rating: number;
  reviewsCount: number;
  experienceYears: number;
  startingPrice: number;
  currency: string;
  location: string;
  state: string;
  city: string;
  serviceCoverage: string;
  description: string;
  images: string[];
  videoUrl?: string;
  youtubeUrl?: string;
  isSatelliteSpecialist?: boolean;
  availability: 'Available Today' | 'Mon - Sat' | '24/7 On-Call';
  isApproved: boolean;
  isPaused?: boolean;
  isSponsored?: boolean;
  sponsoredUntil?: string;
  createdAt: string;
}

export type StayType =
  | 'airbnb_style'
  | 'short_let'
  | 'serviced_apartment'
  | 'private_room'
  | 'guest_room'
  | 'bed_and_breakfast'
  | 'furnished_apartment'
  | 'holiday_apartment'
  | 'self_contained'
  | 'studio_apartment'
  | 'duplex'
  | 'vacation_home'
  | 'hotel_room'
  | 'daily_accommodation'
  | 'weekly_accommodation'
  | 'monthly_accommodation'
  | 'yearly_accommodation'
  | 'shop_rental';

export type StayOwnerRole =
  | 'Property Owner'
  | 'Landlord'
  | 'Property Manager'
  | 'Accommodation Agent';

export interface LocationRegistry {
  countries: string[];
  states: string[];
  cities: string[];
  neighbourhoods: string[];
}

export interface StayListing {
  id: string;
  title: string;
  stayType: StayType;
  description: string;
  country: string;
  state: string;
  city: string;
  addressOrArea: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  facilities: string[];
  dailyPrice: number;
  weeklyPrice?: number;
  monthlyPrice?: number;
  yearlyPrice?: number; // For yearly accommodation & shop rentals
  cleaningFee: number;
  securityDeposit: number;
  payAtPropertyAvailable: boolean;
  onlinePaymentAvailable: boolean;
  instantBooking?: boolean;
  images: string[];
  imageCaptions?: string[];
  videoUrl?: string;
  videoThumbnail?: string;
  youtubeUrl?: string;
  hostId: string;
  hostName: string;
  hostPhone: string;
  hostEmail: string;
  hostVerified: boolean;
  ownerRole?: StayOwnerRole;
  rating: number;
  reviewsCount: number;
  houseRules: string;
  cancellationPolicy?: string;
  checkInTime: string;
  checkOutTime: string;
  minStayDays: number;
  maxStayDays?: number;
  blockedDates?: string[];
  isApproved: boolean;
  isPaused?: boolean;
  isSponsored?: boolean;
  sponsoredUntil?: string;
  createdAt: string;
}

export type RealEstateType = 
  | 'land_for_sale' 
  | 'house_for_sale' 
  | 'house_for_rent' 
  | 'shop_rental' 
  | 'commercial_space';

export interface RealEstateListing {
  id: string;
  title: string;
  propertyType: RealEstateType;
  price: number;
  currency: string;
  state: string;
  city: string;
  location: string;
  sizeDimension: string; // e.g. "600 SQM (1 Full Plot)"
  bedrooms?: number;
  bathrooms?: number;
  titleDocument: 'C of O' | 'Governor Consent' | "Governor's Consent" | 'Gazette' | 'Deed of Assignment' | 'Registered Survey' | 'Excision' | 'Tenancy Agreement';
  isVerifiedTitle: boolean;
  agentId: string;
  agentName: string;
  agentPhone: string;
  agentEmail: string;
  agentCompany: string;
  agentVerified: boolean;
  images: string[];
  videoUrl?: string;
  youtubeUrl?: string;
  inspectionFee: number;
  features: string[];
  description: string;
  isApproved: boolean;
  isSponsored?: boolean;
  sponsoredUntil?: string;
  createdAt: string;
}

export type RideVehicleType = 
  | 'car_taxi' 
  | 'bike_dispatch' 
  | 'keke_tricycle' 
  | 'bus_interstate' 
  | 'haulage_truck';

export interface RideListing {
  id: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  vehicleType: RideVehicleType;
  vehicleModel: string;
  vehiclePlate: string;
  baseCity: string;
  baseState: string;
  popularRoutes: string[];
  startingFare: number;
  ratePerKmOrTrip: string;
  isAvailableNow: boolean;
  driverVerified: boolean;
  rating: number;
  tripsCount: number;
  avatar: string;
  vehicleImage: string;
  isSponsored?: boolean;
  sponsoredUntil?: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type EscrowStatus = 
  | 'Awaiting Payment'
  | 'Payment Processing'
  | 'Payment Secured in Escrow'
  | 'Seller Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Awaiting Buyer Confirmation'
  | 'Release Authorized'
  | 'Seller Paid'
  | 'Disputed'
  | 'Refund Processing'
  | 'Refunded'
  | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  platformCommissionRate: number; // 0% at launch
  platformCommissionAmount: number; // 0 at launch
  totalAmount: number;
  currency: string;
  paymentMethod:
    | 'payscrow_escrow'
    | 'paystack_card'
    | 'paystack_direct'
    | 'bank_transfer'
    | 'international_payment'
    | 'pay_at_property';
  escrowStatus: EscrowStatus;
  escrowReference?: string;
  payscrowTransactionNumber?: string;
  payscrowPaymentLink?: string;
  paystackReference?: string;
  paystackAuthorizationUrl?: string;
  paymentProviderStatus?: string;
  paymentVerifiedAt?: string;
  deliveryEvidence?: {
    notes: string;
    trackingNumber?: string;
    evidenceUrl?: string;
    submittedAt: string;
  };
  disputeReason?: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    country: string;
  };
  deliveryTracking?: {
    carrier: string;
    trackingNumber: string;
    shippedDate?: string;
    deliveryDate?: string;
  };
  createdAt: string;
}

export interface SupportGroupMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  roleBadge: string;
  message: string;
  timestamp: string;
  isOfficial?: boolean;
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  itemContext?: {
    type: 'product' | 'service' | 'stay' | 'real_estate' | 'ride';
    id: string;
    title: string;
    price?: number;
  };
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface WebsiteContent {
  // Hero Tagline (bold, size 20)
  heroTagline: string;
  // Hero Heading (Line 1: Buy Products, Hire Artisans,; Line 2: Book Stays & Rides.)
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  // Hero Description (Line 1, Line 2, Line 3)
  heroDescLine1: string;
  heroDescLine2: string;
  heroDescLine3?: string;
  // Top Notice Ticker (Update: 0% Platform Commission at Launch · 100% Protected by PayScrow Escrow · Shop Local, Sell Global)
  tickerNoticeText: string;
  isTickerVisible: boolean;
  // PayScrow Protection (Title bold size 20; Line 1 & Line 2 description)
  payScrowBadge: string;
  payScrowTitle: string;
  payScrowDescLine1: string;
  payScrowDescLine2: string;
  // Our Story (Badge, Title bold size 20; Para 1 in 2 rolls; Para 2 in 3 rolls)
  ourStoryBadge: string;
  ourStoryTitle: string;
  ourStoryPara1Line1: string;
  ourStoryPara1Line2: string;
  ourStoryPara2Line1: string;
  ourStoryPara2Line2: string;
  ourStoryPara2Line3: string;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  x?: string;
}

export interface BoostPlan {
  id: string;
  label: string;
  days: number;
  price: number;
  note: string;
  isActive: boolean;
}

export interface BoostSettings {
  isEnabled: boolean;
  requireAdminApproval: boolean;
  plans: BoostPlan[];
}

export type BoostListingType = 'product' | 'service' | 'stay' | 'real_estate' | 'ride';

export type BoostRequestStatus = 'pending' | 'approved' | 'rejected' | 'expired' | 'revoked';

export interface BoostRequest {
  id: string;
  listingType: BoostListingType;
  listingId: string;
  listingTitle: string;
  userId: string;
  userName: string;
  planId: string;
  planLabel: string;
  days: number;
  price: number;
  status: BoostRequestStatus;
  adminNote?: string;
  createdAt: string;
  reviewedAt?: string;
  sponsoredUntil?: string;
  paystackReference?: string;
}

export interface PlatformSettings {
  adminEmail: string;
  adminMasterPassword?: string;
  commissionSettings: {
    isCommissionActive: boolean; // default false (0%)
    buyerPercent: number; // 0
    sellerPercent: number; // 0
    productPercent: number; // 0
    servicePercent: number; // 0
    accommodationPercent: number; // 0
    realEstatePercent: number; // 0
    ridePercent: number; // 0
  };
  telegramGroupLink: string;
  supportWhatsAppNumber: string;
  socialLinks?: SocialLinks;
  boostSettings?: BoostSettings;
  bannerAnnouncement: string;
  featuredHomepageNotice: string;
  twoFactorRequiredForAdmin: boolean;
  payscrowSandboxMode: boolean;
  paystackPublicKey: string;
  defaultTheme?: 'light' | 'dark';
  websiteContent: WebsiteContent;
}

export interface Review {
  id: string;
  targetType: 'product' | 'service' | 'stay' | 'real_estate' | 'ride' | 'platform';
  targetId?: string;
  targetTitle?: string;
  targetOwnerId?: string;
  authorId?: string;
  authorName: string;
  authorRole: string;
  authorLocation: string;
  rating: number;
  comment: string;
  isVerifiedPurchase?: boolean;
  hostReply?: string;
  hostRepliedAt?: string;
  createdAt: string;
}

export type ServiceBookingStatus = 'Pending' | 'Quoted' | 'Accepted' | 'Rejected' | 'Completed';

export interface ServiceBooking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  providerId: string;
  providerName: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  requestedDate: string;
  notes: string;
  basePrice: number;
  quoteAmount?: number;
  quoteResponse?: string;
  commissionRate: number;
  commissionAmount: number;
  totalAmount: number;
  status: ServiceBookingStatus;
  createdAt: string;
}

export type AccommodationBookingStatus = 'Pending' | 'Approved' | 'Rejected' | 'Completed';

export interface AccommodationBooking {
  id: string;
  stayId: string;
  stayTitle: string;
  stayType: StayType;
  hostId: string;
  hostName: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  paymentMethod:
    | 'pay_at_property'
    | 'online_escrow'
    | 'payscrow_escrow'
    | 'paystack_card'
    | 'bank_transfer'
    | 'international_payment';
  subtotal: number;
  cleaningFee?: number;
  securityDeposit?: number;
  nights?: number;
  commissionRate: number;
  commissionAmount: number;
  totalAmount: number;
  status: AccommodationBookingStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'booking' | 'message' | 'review' | 'security' | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface LoginSession {
  id: string;
  userId: string;
  device: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export type SuggestedCategoryStatus = 'pending' | 'approved' | 'rejected' | 'merged';

export interface SuggestedServiceCategory {
  id: string;
  submittedByUserId: string;
  submittedByName: string;
  categoryName: string;
  mergedIntoCategory?: string;
  description: string;
  images: string[];
  videoUrl?: string;
  videoThumbnail?: string;
  youtubeUrl?: string;
  price: number;
  location: string;
  contactInfo: string;
  status: SuggestedCategoryStatus;
  adminNote?: string;
  createdAt: string;
  reviewedAt?: string;
}
