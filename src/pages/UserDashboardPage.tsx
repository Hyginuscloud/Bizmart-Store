import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  User as UserIcon,
  ShoppingBag,
  Wrench,
  Home,
  Receipt,
  Bell,
  ShieldCheck,
  LogOut,
  MessageSquare,
  Star,
  CheckCircle2,
  Lock,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { AccountSecurityTab } from '../components/dashboard/AccountSecurityTab';
import { SellerDashboardTab } from '../components/dashboard/SellerDashboardTab';
import { ServiceProviderTab } from '../components/dashboard/ServiceProviderTab';
import { AccommodationHostTab } from '../components/dashboard/AccommodationHostTab';
import { OrderEscrowTimeline } from '../components/OrderEscrowTimeline';
import { fetchPaymentConfig, initializePaystackPayment } from '../utils/paymentApi';

interface UserDashboardPageProps {
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  initialTab?: string;
}

type DashTab = 'overview' | 'account' | 'orders' | 'products' | 'services' | 'stays' | 'inbox';

export const UserDashboardPage: React.FC<UserDashboardPageProps> = ({
  onOpenAuth,
  onOpenAdmin,
  initialTab
}) => {
  const {
    currentUser,
    logoutUser,
    settings,
    products,
    services,
    stays,
    orders,
    serviceBookings,
    stayBookings,
    directMessages,
    emailEnquiries,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    reviews,
    boostRequests,
    submitBoostRequest
  } = useMarketplace();

  const resolveInitialTab = (t?: string): DashTab => {
    if (
      t === 'overview' ||
      t === 'account' ||
      t === 'orders' ||
      t === 'products' ||
      t === 'services' ||
      t === 'stays' ||
      t === 'inbox'
    ) {
      return t;
    }
    if (t === 'settings') return 'account';
    return 'overview';
  };

  const activeBoostPlans = (settings.boostSettings?.plans || []).filter((p) => p.isActive);
  const boostEnabled = settings.boostSettings?.isEnabled !== false;
  const boostRequiresApproval = settings.boostSettings?.requireAdminApproval !== false;

  const [activeTab, setActiveTab] = useState<DashTab>(resolveInitialTab(initialTab));
  const [sponsorTarget, setSponsorTarget] = useState<{
    type: 'product' | 'service' | 'stay' | 'real_estate' | 'ride';
    id: string;
    title: string;
  } | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(activeBoostPlans[0]?.id || 'boost_7');
  const [boostFeedback, setBoostFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [paystackReady, setPaystackReady] = useState<boolean>(false);
  const [boostSubmitting, setBoostSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (initialTab) setActiveTab(resolveInitialTab(initialTab));
  }, [initialTab]);

  useEffect(() => {
    if (!sponsorTarget) return;
    setBoostFeedback(null);
    if (activeBoostPlans.length > 0 && !activeBoostPlans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(activeBoostPlans[0].id);
    }
    fetchPaymentConfig()
      .then((cfg) => setPaystackReady(Boolean(cfg.paystack?.configured)))
      .catch(() => setPaystackReady(false));
  }, [sponsorTarget]);

  if (!currentUser) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Sign In to Access Your Dashboard
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Create an account or sign in to manage your profile, products, services, accommodations, bookings, messages, and transaction history.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow transition"
          >
            Create Account / Sign In
          </button>
        </div>
      </div>
    );
  }

  // Strictly scoped to currentUser.id ONLY — ordinary users never see other users' private records
  const ownerEmail = (settings.adminEmail || 'hyginustina46@gmail.com').trim().toLowerCase();
  const isOwner = currentUser.email.trim().toLowerCase() === ownerEmail;

  const myProducts = products.filter((p) => p.sellerId === currentUser.id);
  const myServices = services.filter((s) => s.providerId === currentUser.id);
  const myStays = stays.filter((s) => s.hostId === currentUser.id);

  const myPurchases = orders.filter((o) => o.buyerId === currentUser.id);
  const mySalesOrders = orders.filter((o) =>
    o.items.some((item) => item.product.sellerId === currentUser.id)
  );
  const myServiceBookings = serviceBookings.filter(
    (b) => b.customerId === currentUser.id || b.providerId === currentUser.id
  );
  const myStayBookings = stayBookings.filter(
    (b) => b.guestId === currentUser.id || b.hostId === currentUser.id
  );
  const myMessages = directMessages.filter(
    (m) => m.senderId === currentUser.id || m.receiverId === currentUser.id
  );
  const myOwnedIds = new Set([
    ...myProducts.map((p) => p.id),
    ...myServices.map((s) => s.id),
    ...myStays.map((s) => s.id)
  ]);
  const myEnquiries = emailEnquiries.filter(
    (e) =>
      e.senderEmail.toLowerCase() === currentUser.email.toLowerCase() ||
      myOwnedIds.has(e.targetId)
  );
  const myNotifications = notifications.filter((n) => n.userId === currentUser.id);
  const unreadNotifs = myNotifications.filter((n) => !n.isRead).length;
  const myReviews = reviews.filter(
    (r) =>
      r.authorId === currentUser.id ||
      r.targetOwnerId === currentUser.id ||
      (r.targetId && myOwnedIds.has(r.targetId))
  );
  const myBoostRequests = boostRequests.filter((r) => r.userId === currentUser.id);

  const totalPurchasesVal = myPurchases.reduce((s, o) => s + o.totalAmount, 0);
  const totalSalesVal = mySalesOrders.reduce(
    (s, o) =>
      s +
      o.items
        .filter((i) => i.product.sellerId === currentUser.id)
        .reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    0
  );

  const tabs: { id: DashTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'account', label: 'Account & Security', icon: <UserIcon className="w-3.5 h-3.5" /> },
    { id: 'orders', label: 'My Orders & History', icon: <Receipt className="w-3.5 h-3.5" />, badge: myPurchases.length || undefined },
    { id: 'products', label: 'Seller Dashboard', icon: <ShoppingBag className="w-3.5 h-3.5" />, badge: myProducts.length || undefined },
    { id: 'services', label: 'Service Provider', icon: <Wrench className="w-3.5 h-3.5" />, badge: myServices.length || undefined },
    { id: 'stays', label: 'Accommodation Host', icon: <Home className="w-3.5 h-3.5" />, badge: myStays.length || undefined },
    { id: 'inbox', label: 'Inbox & Alerts', icon: <Bell className="w-3.5 h-3.5" />, badge: unreadNotifs || undefined }
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#0f2964] to-[#1e1035] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-orange-400"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {currentUser.name}
              </h1>
              {currentUser.isVerified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" /> Verified Member
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {currentUser.email} · {currentUser.city}, {currentUser.country}
            </p>
            <p className="text-[11px] text-orange-300 mt-1">
              Personal workspace — strictly scoped to your own account records.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwner && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow transition flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> Owner Admin Portal
            </button>
          )}
          <button
            type="button"
            onClick={logoutUser}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none text-xs font-semibold">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2.5 rounded-xl whitespace-nowrap transition flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-[#071b49] text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge ? (
              <span className="px-1.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold leading-none">
                {tab.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-500">My Purchases</span>
              <p className="text-xl font-black text-blue-600 tabular-nums mt-1">₦{totalPurchasesVal.toLocaleString()}</p>
              <p className="text-[10px] text-slate-500">{myPurchases.length} order(s)</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-500">My Sales</span>
              <p className="text-xl font-black text-orange-600 tabular-nums mt-1">₦{totalSalesVal.toLocaleString()}</p>
              <p className="text-[10px] text-slate-500">{mySalesOrders.length} sale order(s)</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-500">Active Listings</span>
              <p className="text-xl font-black text-emerald-600 mt-1">
                {myProducts.filter((p) => !p.isPaused).length +
                  myServices.filter((s) => !s.isPaused).length +
                  myStays.filter((st) => !st.isPaused).length}
              </p>
              <p className="text-[10px] text-slate-500">{myProducts.length}P · {myServices.length}S · {myStays.length}H</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-500">Bookings &amp; Alerts</span>
              <p className="text-xl font-black text-purple-600 mt-1">{myServiceBookings.length + myStayBookings.length}</p>
              <p className="text-[10px] text-slate-500">{unreadNotifs} unread notification(s)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button onClick={() => setActiveTab('products')} className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900 text-left hover:shadow transition space-y-1">
              <ShoppingBag className="w-5 h-5 text-orange-600" />
              <p className="font-extrabold text-sm text-slate-900 dark:text-white">Seller Dashboard</p>
              <p className="text-[11px] text-slate-500">Upload products, 60s videos, crop pictures &amp; manage sales.</p>
            </button>
            <button onClick={() => setActiveTab('services')} className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 text-left hover:shadow transition space-y-1">
              <Wrench className="w-5 h-5 text-purple-600" />
              <p className="font-extrabold text-sm text-slate-900 dark:text-white">Service Provider</p>
              <p className="text-[11px] text-slate-500">Publish services, respond to quotes &amp; handle bookings.</p>
            </button>
            <button onClick={() => setActiveTab('stays')} className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-left hover:shadow transition space-y-1">
              <Home className="w-5 h-5 text-emerald-600" />
              <p className="font-extrabold text-sm text-slate-900 dark:text-white">Accommodation Host</p>
              <p className="text-[11px] text-slate-500">Manage properties, calendars, min/max stay &amp; reservations.</p>
            </button>
            <button onClick={() => setActiveTab('account')} className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-left hover:shadow transition space-y-1">
              <UserIcon className="w-5 h-5 text-blue-600" />
              <p className="font-extrabold text-sm text-slate-900 dark:text-white">Account &amp; Security</p>
              <p className="text-[11px] text-slate-500">Edit profile, password, addresses, privacy &amp; payout bank.</p>
            </button>
          </div>

          {myBoostRequests.length > 0 && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-500" /> My Boosted Posts &amp; Requests ({myBoostRequests.length})
                </h3>
                <span className="text-[10px] text-slate-400 font-semibold">Managed by Administrator</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {myBoostRequests.slice(0, 6).map((req) => (
                  <div key={req.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {req.listingTitle}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {req.planLabel} ({req.days}d) · {req.price > 0 ? `₦${req.price.toLocaleString()}` : 'Free'} · Requested {req.createdAt}
                        {req.sponsoredUntil && req.status === 'approved' ? ` · Active until ${req.sponsoredUntil}` : ''}
                      </p>
                      {req.adminNote && (
                        <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">Note: {req.adminNote}</p>
                      )}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase w-fit ${
                      req.status === 'approved'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : req.status === 'pending'
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                        : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ACCOUNT & SECURITY TAB */}
      {activeTab === 'account' && <AccountSecurityTab />}

      {/* MY ORDERS & HISTORY TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4 text-xs">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            My Orders &amp; Booking Records
          </h2>
          {myPurchases.length + myServiceBookings.length + myStayBookings.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-500">
              You have no product orders or bookings yet.
            </div>
          ) : (
            <div className="space-y-3">
              {myPurchases.map((o) => (
                <div key={o.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Order {o.orderNumber}</p>
                      <p className="text-[11px] text-slate-500">
                        {o.items.length} item(s) · {o.paymentMethod.replace(/_/g, ' ')} · {new Date(o.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-orange-600 tabular-nums">₦{o.totalAmount.toLocaleString()}</span>
                  </div>
                  <OrderEscrowTimeline order={o} viewerRole="buyer" />
                </div>
              ))}
              {myServiceBookings.map((b) => (
                <div key={b.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{b.serviceTitle}</p>
                    <p className="text-[11px] text-slate-500">
                      Service Booking · {b.requestedDate} · Status: <strong>{b.status}</strong>
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-purple-600 tabular-nums">₦{(b.quoteAmount || b.totalAmount).toLocaleString()}</span>
                </div>
              ))}
              {myStayBookings.map((b) => (
                <div key={b.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{b.stayTitle}</p>
                    <p className="text-[11px] text-slate-500">
                      Accommodation · {b.checkInDate} → {b.checkOutDate} · Status: <strong>{b.status}</strong>
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-600 tabular-nums">₦{b.totalAmount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SELLER DASHBOARD TAB */}
      {activeTab === 'products' && (
        <SellerDashboardTab
          onSponsor={(t) => setSponsorTarget(t)}
          onGoToServices={() => setActiveTab('services')}
        />
      )}

      {/* SERVICE PROVIDER TAB */}
      {activeTab === 'services' && (
        <ServiceProviderTab onSponsor={(t) => setSponsorTarget(t)} />
      )}

      {/* ACCOMMODATION HOST TAB */}
      {activeTab === 'stays' && (
        <AccommodationHostTab onSponsor={(t) => setSponsorTarget(t)} />
      )}

      {/* INBOX & ALERTS TAB (strictly own messages, enquiries, notifications, reviews) */}
      {activeTab === 'inbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Bell className="w-4 h-4 text-orange-500" /> My Notifications ({myNotifications.length})
              </h3>
              {unreadNotifs > 0 && (
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead(currentUser.id)}
                  className="text-[11px] font-bold text-blue-600 hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>
            {myNotifications.length === 0 ? (
              <p className="text-[11px] text-slate-500">No notifications yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                {myNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && markNotificationRead(n.id)}
                    className={`py-2.5 cursor-pointer ${!n.isRead ? 'bg-orange-50/50 dark:bg-orange-950/20 px-2 rounded-lg' : ''}`}
                  >
                    <p className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                      <span>{n.title}</span>
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-orange-500" />}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{n.createdAt}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-600" /> My Messages &amp; Enquiries ({myMessages.length + myEnquiries.length})
              </h3>
              {myMessages.length + myEnquiries.length === 0 ? (
                <p className="text-[11px] text-slate-500">No messages yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-52 overflow-y-auto">
                  {myMessages.map((m) => (
                    <div key={m.id} className="py-2">
                      <p className="font-bold">{m.senderId === currentUser.id ? 'You' : m.senderName} · <span className="text-[10px] text-slate-400">{m.timestamp}</span></p>
                      <p className="text-[11px] text-slate-500">{m.message}</p>
                    </div>
                  ))}
                  {myEnquiries.map((e) => (
                    <div key={e.id} className="py-2">
                      <p className="font-bold">{e.senderName} <span className="text-[10px] text-slate-400">(Email)</span></p>
                      <p className="text-[11px] text-slate-500">{e.subject}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" /> My Reviews ({myReviews.length})
              </h3>
              {myReviews.length === 0 ? (
                <p className="text-[11px] text-slate-500">No reviews written or received yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-52 overflow-y-auto">
                  {myReviews.map((r) => (
                    <div key={r.id} className="py-2">
                      <p className="font-bold">{r.authorName} · {r.rating}★</p>
                      <p className="text-[11px] text-slate-500">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Boost / Sponsor Listing Modal */}
      {sponsorTarget && (() => {
        const selectedPlan = activeBoostPlans.find((p) => p.id === selectedPlanId) || activeBoostPlans[0];
        const handleSubmitBoost = async () => {
          if (!selectedPlan) return;
          setBoostSubmitting(true);
          setBoostFeedback(null);
          try {
            let paystackReference: string | undefined;
            if (selectedPlan.price > 0 && paystackReady) {
              const init = await initializePaystackPayment({
                email: currentUser.email,
                amount: selectedPlan.price,
                currency: 'NGN',
                purpose: 'post_boost',
                metadata: {
                  listingType: sponsorTarget.type,
                  listingId: sponsorTarget.id,
                  planId: selectedPlan.id,
                  days: selectedPlan.days
                }
              });
              if (!init.ok) {
                setBoostFeedback({ type: 'error', text: init.error || 'Unable to start Paystack payment.' });
                setBoostSubmitting(false);
                return;
              }
              paystackReference = init.reference;
              if (init.authorizationUrl) {
                window.location.href = init.authorizationUrl;
                return;
              }
            }

            const result = submitBoostRequest({
              listingType: sponsorTarget.type,
              listingId: sponsorTarget.id,
              listingTitle: sponsorTarget.title,
              planId: selectedPlan.id,
              paystackReference
            });
            if (!result.success) {
              setBoostFeedback({ type: 'error', text: result.message || 'Unable to submit boost request.' });
            } else {
              setBoostFeedback({ type: 'success', text: result.message || 'Boost submitted successfully!' });
              setTimeout(() => {
                setSponsorTarget(null);
                setBoostFeedback(null);
              }, 1400);
            }
          } finally {
            setBoostSubmitting(false);
          }
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Boost Post · Sponsored Promotion
                </span>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                  Boost &ldquo;{sponsorTarget.title}&rdquo;
                </h3>
                <p className="text-slate-500 mt-1">
                  Feature your post at the top of search results and the homepage Sponsored showcase.
                  {boostRequiresApproval
                    ? ' Requests are reviewed and activated by the administrator.'
                    : ' Selected boosts activate immediately.'}
                </p>
              </div>

              {!boostEnabled ? (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Post boosting is currently paused by the administrator. Please check back later.</span>
                </div>
              ) : activeBoostPlans.length === 0 ? (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500">
                  No active boost plans are currently available.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeBoostPlans.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`p-3 rounded-xl border text-center transition ${
                        selectedPlan?.id === plan.id
                          ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-orange-300'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{plan.label}</div>
                      <div className="text-xs font-extrabold text-orange-600 dark:text-orange-400 mt-0.5 tabular-nums">
                        {plan.price > 0 ? `₦${plan.price.toLocaleString()}` : 'Free'}
                      </div>
                      <div className="text-[10px] opacity-80 mt-0.5">{plan.note}</div>
                    </button>
                  ))}
                </div>
              )}

              {selectedPlan && selectedPlan.price > 0 && boostEnabled && !paystackReady && (
                <p className="text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  Submit your boost request below. The administrator will review it and confirm payment/activation directly.
                </p>
              )}

              {boostFeedback && (
                <div
                  className={`p-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-2 ${
                    boostFeedback.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{boostFeedback.text}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSponsorTarget(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!boostEnabled || !selectedPlan || boostSubmitting}
                  onClick={handleSubmitBoost}
                  className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold transition shadow flex items-center justify-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {boostSubmitting
                    ? 'Submitting...'
                    : selectedPlan
                    ? selectedPlan.price > 0 && paystackReady
                      ? `Pay ₦${selectedPlan.price.toLocaleString()} & Boost`
                      : boostRequiresApproval
                      ? `Request Boost (${selectedPlan.days}d)`
                      : `Activate (${selectedPlan.days}d)`
                    : 'Unavailable'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
