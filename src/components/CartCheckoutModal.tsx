import React, { useEffect, useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShieldCheck, 
  CreditCard, 
  Building, 
  CheckCircle, 
  ShoppingBag,
  ArrowRight,
  UserPlus,
  AlertCircle,
  Landmark,
  Globe
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Order } from '../types/marketplace';
import { validateRealEmail, validateRealName, validateRealPhone } from '../utils/validation';
import {
  PaymentProviderConfig,
  fetchPaymentConfig,
  initializePaystackPayment,
  startPayScrowTransaction
} from '../utils/paymentApi';
import { ExternalLink } from 'lucide-react';

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  onOpenAuth
}) => {
  const { cart, removeFromCart, updateCartQuantity, createOrder, currentUser, settings } = useMarketplace();
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('payscrow_escrow');
  const [checkoutError, setCheckoutError] = useState('');

  const [shippingAddress, setShippingAddress] = useState({
    fullName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    street: currentUser?.address || '',
    city: currentUser?.city || '',
    state: currentUser?.state || '',
    country: currentUser?.country || 'Nigeria'
  });

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [providerConfig, setProviderConfig] = useState<PaymentProviderConfig | null>(null);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [providerNotice, setProviderNotice] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchPaymentConfig()
        .then((cfg) => setProviderConfig(cfg))
        .catch(() => setProviderConfig(null));
    }
  }, [isOpen]);

  useEffect(() => {
    if (currentUser) {
      setShippingAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser.name,
        phone: prev.phone || currentUser.phone,
        street: prev.street || currentUser.address || '',
        city: prev.city || currentUser.city,
        state: prev.state || currentUser.state,
        country: prev.country || currentUser.country || 'Nigeria'
      }));
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const deliveryFee = cart.reduce((max, item) => Math.max(max, item.product.shippingCharge || 0), 0);
  const cartSubtotalWithDelivery = subtotal + deliveryFee;
  
  // Commission calculation applied strictly during checkout/payment
  const commissionRate = settings.commissionSettings.isCommissionActive ? settings.commissionSettings.buyerPercent : 0;
  const commissionAmount = Math.round((subtotal * commissionRate) / 100);
  const totalAmount = cartSubtotalWithDelivery + commissionAmount;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    setProviderNotice('');

    if (!currentUser) {
      onOpenAuth('register');
      return;
    }

    const nameCheck = validateRealName(shippingAddress.fullName);
    if (!nameCheck.valid) {
      setCheckoutError(nameCheck.error || 'Please enter your full name.');
      return;
    }

    const emailCheck = validateRealEmail(currentUser.email);
    if (!emailCheck.valid) {
      setCheckoutError(emailCheck.error || 'Please use a valid real email address on your account.');
      return;
    }

    const phoneCheck = validateRealPhone(shippingAddress.phone);
    if (!phoneCheck.valid) {
      setCheckoutError(phoneCheck.error || 'Please enter an active real phone number.');
      return;
    }

    if (!shippingAddress.city.trim()) {
      setCheckoutError('Please enter your delivery city.');
      return;
    }

    if (!shippingAddress.street.trim() || shippingAddress.street.trim().length < 4) {
      setCheckoutError('Please enter your delivery street address.');
      return;
    }

    setIsSubmittingPayment(true);
    const txRef = `GBM-${Date.now().toString(36).toUpperCase()}`;
    const primaryItem = cart[0]?.product;

    let payscrowTransactionNumber: string | undefined;
    let payscrowPaymentLink: string | undefined;
    let paystackReference: string | undefined;
    let paystackAuthorizationUrl: string | undefined;
    let paymentProviderStatus: string | undefined;

    try {
      if (paymentMethod === 'payscrow_escrow') {
        const res = await startPayScrowTransaction({
          transactionReference: txRef,
          merchantName: primaryItem?.sellerName || 'GlobalBizMart Seller',
          merchantPhoneNo: primaryItem?.sellerPhone || phoneCheck.normalized,
          merchantEmailAddress: primaryItem?.sellerEmail || emailCheck.normalized,
          customerName: nameCheck.normalized,
          customerEmailAddress: emailCheck.normalized,
          customerPhoneNo: phoneCheck.normalized,
          currencyCode: 'NGN',
          merchantChargePercentage: 50,
          returnUrl: window.location.origin,
          items: cart.map((c) => ({
            name: c.product.title,
            description: c.product.category,
            quantity: c.quantity,
            price: c.product.price
          }))
        });

        if (res.ok) {
          payscrowTransactionNumber = res.transactionNumber || txRef;
          payscrowPaymentLink = res.paymentLink;
          paymentProviderStatus = 'awaiting_payment';
        } else if (res.configured === false) {
          setProviderNotice(res.error || 'PayScrow API key is not configured yet on the server.');
        } else {
          setCheckoutError(res.error || 'Could not initialize PayScrow escrow transaction.');
          setIsSubmittingPayment(false);
          return;
        }
      } else if (
        paymentMethod === 'paystack_direct' ||
        paymentMethod === 'paystack_card' ||
        paymentMethod === 'bank_transfer' ||
        paymentMethod === 'international_payment'
      ) {
        const res = await initializePaystackPayment({
          email: emailCheck.normalized,
          amount: totalAmount,
          currency: 'NGN',
          reference: txRef,
          callbackUrl: window.location.origin,
          purpose: 'product_order',
          metadata: {
            buyerName: nameCheck.normalized,
            paymentChannel: paymentMethod,
            itemsCount: cart.length
          }
        });

        if (res.ok) {
          paystackReference = res.reference || txRef;
          paystackAuthorizationUrl = res.authorizationUrl;
          paymentProviderStatus = 'awaiting_payment';
        } else if (res.configured === false) {
          setProviderNotice(res.error || 'Paystack secret key is not configured yet on the server.');
        } else {
          setCheckoutError(res.error || 'Could not initialize Paystack payment.');
          setIsSubmittingPayment(false);
          return;
        }
      }

      const order = createOrder({
        items: cart,
        paymentMethod,
        initialStatus: 'Awaiting Payment',
        escrowReference: payscrowTransactionNumber || paystackReference || txRef,
        payscrowTransactionNumber,
        payscrowPaymentLink,
        paystackReference,
        paystackAuthorizationUrl,
        paymentProviderStatus,
        shippingAddress: {
          ...shippingAddress,
          fullName: nameCheck.normalized,
          phone: phoneCheck.normalized,
          city: shippingAddress.city.trim(),
          state: shippingAddress.state.trim() || shippingAddress.city.trim(),
          street: shippingAddress.street.trim()
        },
        buyerInfo: {
          name: nameCheck.normalized,
          email: emailCheck.normalized,
          phone: phoneCheck.normalized
        }
      });

      setConfirmedOrder(order);
      setStep('success');
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const handleCloseAndReset = () => {
    setStep('cart');
    setConfirmedOrder(null);
    setCheckoutError('');
    setProviderNotice('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {!currentUser && 'Account Required to Purchase'}
                {currentUser && step === 'cart' && 'Your Shopping Cart'}
                {currentUser && step === 'checkout' && 'Secure Checkout & Payment'}
                {currentUser && step === 'success' && 'Order Secured & Confirmed'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {!currentUser && 'Create an account or sign in to complete your order'}
                {currentUser && step === 'cart' && `${cart.length} unique listing(s)`}
                {currentUser && step === 'checkout' && 'Protected by PayScrow Escrow'}
                {currentUser && step === 'success' && `Order #${confirmedOrder?.orderNumber}`}
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseAndReset}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          
          {/* GUEST GATE */}
          {!currentUser && (
            <div className="py-8 px-4 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto">
                <UserPlus className="w-8 h-8" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h4 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Sign in or create an account to purchase products
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Visitors can freely browse products, watch videos, check prices, read public reviews, and explore sponsored listings. To purchase products with PayScrow Escrow protection, please register and verify your account.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="flex-1 py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition"
                >
                  Sign In
                </button>
              </div>
              <button
                type="button"
                onClick={handleCloseAndReset}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
              >
                Continue browsing as guest
              </button>
            </div>
          )}

          {/* STEP 1: CART VIEW */}
          {currentUser && step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-200">Your cart is currently empty</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Explore our product marketplace to discover authentic goods.</p>
                  <button
                    onClick={handleCloseAndReset}
                    className="mt-4 px-4 py-2 text-xs font-bold rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cart.map((item) => (
                      <div key={item.product.id} className="py-3 flex gap-3 items-center">
                        <img
                          src={item.product.images[0]}
                          alt={item.product.title}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {item.product.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Sold by {item.product.sellerName} · {item.product.location}
                          </p>
                          <div className="text-xs font-extrabold text-orange-600 dark:text-orange-400 mt-1 tabular-nums">
                            ₦{item.product.price.toLocaleString()}
                          </div>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold px-1 tabular-nums text-slate-800 dark:text-slate-200">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                            className="p-1 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Pricing Breakdown (no commission shown until checkout) */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 space-y-2 border border-slate-200/80 dark:border-slate-800 text-xs">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Items Subtotal</span>
                      <span className="tabular-nums font-semibold">₦{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Delivery / Dispatch Charge</span>
                      <span className="tabular-nums font-semibold">₦{deliveryFee.toLocaleString()}</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                      <span>Estimated Total</span>
                      <span className="text-orange-600 dark:text-orange-400 tabular-nums">₦{cartSubtotalWithDelivery.toLocaleString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setStep('checkout')}
                    className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-md shadow-orange-500/20"
                  >
                    Proceed to Checkout <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT VIEW */}
          {currentUser && step === 'checkout' && (
            <form onSubmit={handlePlaceOrder} noValidate className="space-y-4">
              
              {/* PayScrow Escrow Guarantee Trust Banner */}
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900 dark:text-emerald-200">
                  <p className="font-bold">100% PayScrow Marketplace Escrow Guarantee</p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5 leading-relaxed">
                    Your money is held in a protected bank escrow account until the item is delivered and inspected, or you can choose direct card/bank payment below.
                  </p>
                </div>
              </div>

              {/* PayScrow / Paystack Server Readiness Notice */}
              {providerConfig && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className={`px-3 py-2 rounded-xl border ${providerConfig.payscrow.configured ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200' : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'}`}>
                    <strong>PayScrow API v3:</strong> {providerConfig.payscrow.configured ? 'Connected' : 'Pending server key'}
                  </div>
                  <div className={`px-3 py-2 rounded-xl border ${providerConfig.paystack.configured ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200' : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'}`}>
                    <strong>Paystack API:</strong> {providerConfig.paystack.configured ? 'Connected' : 'Pending server key'}
                  </div>
                </div>
              )}

              {checkoutError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{checkoutError}</span>
                </div>
              )}

              {/* Delivery Details */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Delivery Information
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="col-span-2">
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={shippingAddress.fullName}
                      onChange={(e) => { setShippingAddress({ ...shippingAddress, fullName: e.target.value }); setCheckoutError(''); }}
                      placeholder="Enter your full name"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={shippingAddress.phone}
                      onChange={(e) => { setShippingAddress({ ...shippingAddress, phone: e.target.value }); setCheckoutError(''); }}
                      placeholder="08034528719"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">City / State</label>
                    <input
                      type="text"
                      value={shippingAddress.city}
                      onChange={(e) => { setShippingAddress({ ...shippingAddress, city: e.target.value }); setCheckoutError(''); }}
                      placeholder="e.g. Lekki, Lagos"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Street Address</label>
                    <input
                      type="text"
                      value={shippingAddress.street}
                      onChange={(e) => { setShippingAddress({ ...shippingAddress, street: e.target.value }); setCheckoutError(''); }}
                      placeholder="House number and street name"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Country</label>
                    <input
                      type="text"
                      value={shippingAddress.country}
                      onChange={(e) => { setShippingAddress({ ...shippingAddress, country: e.target.value }); setCheckoutError(''); }}
                      placeholder="Nigeria"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector (Direct Approved Methods — No Platform Wallet) */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Direct Payment Method
                </h4>
                
                <div className="space-y-2 text-xs">
                  {/* PayScrow Option */}
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'payscrow_escrow'
                      ? 'border-orange-500 bg-orange-50/40 dark:bg-orange-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'payscrow_escrow'}
                      onChange={() => setPaymentMethod('payscrow_escrow')}
                      className="mt-0.5 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        PayScrow Escrow Guarantee (Recommended)
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Pay directly via Card or Bank Transfer into PayScrow neutral escrow. Funds released upon delivery confirmation.
                      </p>
                    </div>
                  </label>

                  {/* Paystack Option */}
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'paystack_direct'
                      ? 'border-orange-500 bg-orange-50/40 dark:bg-orange-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'paystack_direct'}
                      onChange={() => setPaymentMethod('paystack_direct')}
                      className="mt-0.5 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        Paystack (Debit / Credit Card &amp; Local Channels)
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Direct checkout via Visa, Mastercard, Verve, USSD, or approved local payment gateways.
                      </p>
                    </div>
                  </label>

                  {/* Debit / Credit Card Direct Option */}
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'paystack_card'
                      ? 'border-orange-500 bg-orange-50/40 dark:bg-orange-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'paystack_card'}
                      onChange={() => setPaymentMethod('paystack_card')}
                      className="mt-0.5 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                        Debit / Credit Card
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Instant direct payment with your debit or credit card.
                      </p>
                    </div>
                  </label>

                  {/* Bank Transfer Option */}
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-orange-500 bg-orange-50/40 dark:bg-orange-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="mt-0.5 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Landmark className="w-4 h-4 text-emerald-700" />
                        Direct Bank Transfer
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Transfer directly through approved Nigerian bank transfer rails with instant confirmation.
                      </p>
                    </div>
                  </label>

                  {/* International Payment Option */}
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'international_payment'
                      ? 'border-orange-500 bg-orange-50/40 dark:bg-orange-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'international_payment'}
                      onChange={() => setPaymentMethod('international_payment')}
                      className="mt-0.5 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-sky-600" />
                        International Payment Provider
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Pay directly from abroad using supported international cards and gateways.
                      </p>
                    </div>
                  </label>

                  {/* Pay at Property Option */}
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'pay_at_property'
                      ? 'border-orange-500 bg-orange-50/40 dark:bg-orange-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'pay_at_property'}
                      onChange={() => setPaymentMethod('pay_at_property')}
                      className="mt-0.5 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Building className="w-4 h-4 text-purple-600" />
                        Pay at Property / On-Site Inspection
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Reserve order and pay directly upon physical inspection / delivery where enabled.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Checkout Payment Summary (live platform commission shown here) */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 space-y-2 border border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Items Subtotal</span>
                  <span className="tabular-nums font-semibold">₦{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Delivery / Dispatch Charge</span>
                  <span className="tabular-nums font-semibold">₦{deliveryFee.toLocaleString()}</span>
                </div>
                <div className={`flex justify-between font-semibold ${commissionRate > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  <span>Platform Commission ({commissionRate}%)</span>
                  <span className="tabular-nums">₦{commissionAmount.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                  <span>Total Payable</span>
                  <span className="text-orange-600 dark:text-orange-400 tabular-nums">₦{totalAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Total & Action */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="text-xs text-slate-500 hover:underline"
                >
                  ← Back to cart
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPayment}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-bold text-xs shadow-md transition"
                >
                  {isSubmittingPayment
                    ? 'Connecting to Gateway...'
                    : `Create Order & Proceed to Payment (₦${totalAmount.toLocaleString()})`}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: SUCCESS / AWAITING PAYMENT LINK VIEW */}
          {currentUser && step === 'success' && confirmedOrder && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div>
                <h4 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {confirmedOrder.payscrowPaymentLink || confirmedOrder.paystackAuthorizationUrl
                    ? 'Order Created — Complete Payment via Official Gateway'
                    : confirmedOrder.paymentMethod === 'pay_at_property'
                      ? 'Non-Escrow On-Site Order Reserved'
                      : 'Order Created (Awaiting Payment Verification)'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
                  {confirmedOrder.payscrowPaymentLink
                    ? 'Click the official PayScrow link below to fund escrow. PayScrow will verify and lock funds before notifying the seller to ship.'
                    : confirmedOrder.paystackAuthorizationUrl
                      ? 'Click the official Paystack checkout link below to complete direct payment securely.'
                      : 'PayScrow and Paystack remain the source of truth for payment status. Verify payment status inside your dashboard once completed.'}
                </p>
              </div>

              {providerNotice && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs text-left">
                  {providerNotice}
                </div>
              )}

              {(confirmedOrder.payscrowPaymentLink || confirmedOrder.paystackAuthorizationUrl) && (
                <div className="flex flex-wrap justify-center gap-2">
                  {confirmedOrder.payscrowPaymentLink && (
                    <a
                      href={confirmedOrder.payscrowPaymentLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow"
                    >
                      Complete Payment on PayScrow <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {confirmedOrder.paystackAuthorizationUrl && (
                    <a
                      href={confirmedOrder.paystackAuthorizationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow"
                    >
                      Pay Securely on Paystack <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}

              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-left space-y-2 border border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Order Number:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{confirmedOrder.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Status:</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">{confirmedOrder.escrowStatus}</span>
                </div>
                {confirmedOrder.escrowReference && (
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Provider Reference:</span>
                    <span className="font-mono text-purple-600 dark:text-purple-400 font-bold">{confirmedOrder.escrowReference}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Platform Commission ({confirmedOrder.platformCommissionRate}%):</span>
                  <span className={`font-bold tabular-nums ${confirmedOrder.platformCommissionAmount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600'}`}>
                    ₦{confirmedOrder.platformCommissionAmount.toLocaleString()}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-bold text-slate-900 dark:text-white">
                  <span>Total Amount:</span>
                  <span className="text-orange-600 tabular-nums">₦{confirmedOrder.totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => {
                      handleCloseAndReset();
                      onOpenAuth('register');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition"
                  >
                    Create Account to Track Orders
                  </button>
                )}
                <button
                  onClick={handleCloseAndReset}
                  className="flex-1 py-2.5 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition"
                >
                  {currentUser ? 'Done · View Orders in Dashboard' : 'Done · Continue Exploring'}
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
