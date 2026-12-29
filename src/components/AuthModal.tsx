import React, { useEffect, useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  MapPin,
  Globe,
  KeyRound,
  ArrowLeft,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { validateRealEmail, validateRealName, validateRealPhone } from '../utils/validation';
import { COUNTRY_DIAL_CODES, combinePhoneWithCountryCode, getDialCodeForCountry } from '../utils/countryCodes';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login'
}) => {
  const {
    registerUser,
    verifyCredentialsForOtp,
    sendRegistrationPhoneOtp,
    verifyRegistrationPhoneOtp,
    sendLoginEmailOtp,
    verifyLoginEmailOtp,
    allUsers
  } = useMarketplace();

  const [isRegister, setIsRegister] = useState(initialMode === 'register');

  // Sign-In state (Step 1: credentials, Step 2: email OTP)
  const [loginStep, setLoginStep] = useState<'credentials' | 'otp'>('credentials');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginOtp, setLoginOtp] = useState('');
  const [loginOtpPreview, setLoginOtpPreview] = useState<{ code: string; target: string } | null>(null);
  const [loginError, setLoginError] = useState('');

  // Create Account state (Step 1: details, Step 2: phone OTP)
  const [regStep, setRegStep] = useState<'details' | 'otp'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+234');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Lagos');
  const [state, setState] = useState('Lagos');
  const [country, setCountry] = useState('Nigeria');
  const [regOtp, setRegOtp] = useState('');
  const [regOtpPreview, setRegOtpPreview] = useState<{ code: string; target: string } | null>(null);
  const [pendingRegData, setPendingRegData] = useState<{
    name: string;
    email: string;
    phone: string;
    password: string;
    address: string;
    city: string;
    state: string;
    country: string;
  } | null>(null);

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    otp?: string;
    form?: string;
  }>({});

  useEffect(() => {
    if (isOpen) {
      setIsRegister(initialMode === 'register');
      setLoginStep('credentials');
      setRegStep('details');
      setLoginOtp('');
      setRegOtp('');
      setLoginOtpPreview(null);
      setRegOtpPreview(null);
      setErrors({});
      setLoginError('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const clearFieldError = (field: keyof typeof errors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
  };

  const handleCountryChange = (newCountry: string) => {
    setCountry(newCountry);
    clearFieldError('country');
    if (newCountry !== 'Other') {
      setCountryCode(getDialCodeForCountry(newCountry));
    }
  };

  // LOGIN STEP 1: Verify email/password then send one-time code to registered email
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const check = verifyCredentialsForOtp(loginEmail, loginPassword);
    if (!check.success || !check.user) {
      setLoginError(check.error || 'Unable to sign in. Please check your email and password.');
      return;
    }

    const dispatched = sendLoginEmailOtp(check.user.email);
    setLoginOtpPreview({ code: dispatched.code, target: dispatched.target });
    setLoginOtp('');
    setLoginStep('otp');
  };

  // LOGIN STEP 2: Verify one-time code sent to registered email
  const handleVerifyLoginOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const result = verifyLoginEmailOtp(loginEmail, loginOtp);
    if (!result.success) {
      setLoginError(result.error || 'Invalid verification code.');
      return;
    }

    setLoginEmail('');
    setLoginPassword('');
    setLoginOtp('');
    setLoginOtpPreview(null);
    setLoginStep('credentials');
    onClose();
  };

  const handleResendLoginOtp = () => {
    setLoginError('');
    const dispatched = sendLoginEmailOtp(loginEmail);
    setLoginOtpPreview({ code: dispatched.code, target: dispatched.target });
    setLoginOtp('');
  };

  // REGISTER STEP 1: Validate details then send one-time code to phone number
  const handleRegisterStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    const nameCheck = validateRealName(name);
    if (!nameCheck.valid) {
      nextErrors.name = nameCheck.error;
    }

    const emailCheck = validateRealEmail(email);
    if (!emailCheck.valid) {
      nextErrors.email = emailCheck.error;
    } else if (allUsers.some((u) => u.email.trim().toLowerCase() === emailCheck.normalized)) {
      nextErrors.email = 'An account with this email address already exists. Please sign in instead.';
    }

    const fullPhone = combinePhoneWithCountryCode(countryCode, phoneLocal);
    const phoneCheck = validateRealPhone(fullPhone);
    if (!phoneCheck.valid) {
      nextErrors.phone = phoneCheck.error;
    }

    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters long.';
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!address.trim() || address.trim().length < 4) {
      nextErrors.address = 'Please enter your street address.';
    }

    if (!city.trim() || city.trim().length < 2) {
      nextErrors.city = 'Please enter your city.';
    }

    if (!state.trim() || state.trim().length < 2) {
      nextErrors.state = 'Please enter your state or region.';
    }

    if (!country.trim() || country.trim().length < 2) {
      nextErrors.country = 'Please select your country.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const dispatched = sendRegistrationPhoneOtp(phoneCheck.normalized);
    setPendingRegData({
      name: nameCheck.normalized,
      email: emailCheck.normalized,
      phone: phoneCheck.normalized,
      password,
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      country: country.trim()
    });
    setRegOtpPreview({ code: dispatched.code, target: phoneCheck.normalized });
    setRegOtp('');
    setErrors({});
    setRegStep('otp');
  };

  // REGISTER STEP 2: Verify one-time code sent to phone number & complete registration
  const handleVerifyRegOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingRegData) {
      setRegStep('details');
      return;
    }

    const check = verifyRegistrationPhoneOtp(pendingRegData.phone, regOtp);
    if (!check.valid) {
      setErrors({ otp: check.error || 'Invalid one-time code.' });
      return;
    }

    try {
      registerUser({
        ...pendingRegData,
        phoneVerified: true,
        emailVerified: false
      });
      setName('');
      setEmail('');
      setPhoneLocal('');
      setPassword('');
      setConfirmPassword('');
      setAddress('');
      setRegOtp('');
      setRegOtpPreview(null);
      setPendingRegData(null);
      setRegStep('details');
      setErrors({});
      onClose();
    } catch (err) {
      setErrors({
        otp: err instanceof Error ? err.message : 'Unable to create account. Please try again.'
      });
    }
  };

  const handleResendRegOtp = () => {
    if (!pendingRegData) return;
    clearFieldError('otp');
    const dispatched = sendRegistrationPhoneOtp(pendingRegData.phone);
    setRegOtpPreview({ code: dispatched.code, target: pendingRegData.phone });
    setRegOtp('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-y-auto max-h-[92vh] p-6 border border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              {isRegister
                ? regStep === 'otp'
                  ? 'Verify Phone Number'
                  : 'Create Your Account'
                : loginStep === 'otp'
                  ? 'Verify Email Login Code'
                  : 'Sign in to Your Account'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isRegister
                ? regStep === 'otp'
                  ? 'Enter the one-time code sent to confirm your user ID'
                  : 'Post products & services, book stays, and manage orders'
                : loginStep === 'otp'
                  ? 'Enter the one-time code sent to your registered email'
                  : 'Access your multi-role dashboard and protected actions'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setLoginStep('credentials');
              setErrors({});
              setLoginError('');
            }}
            className={`py-2 rounded-lg transition ${
              !isRegister
                ? 'bg-white dark:bg-slate-900 text-[#071b49] dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setRegStep('details');
              setErrors({});
              setLoginError('');
            }}
            className={`py-2 rounded-lg transition ${
              isRegister
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* CREATE ACCOUNT FLOW */}
        {isRegister ? (
          regStep === 'otp' ? (
            <form onSubmit={handleVerifyRegOtp} noValidate className="mt-4 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 space-y-1.5">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>One-time code sent to {regOtpPreview?.target}</span>
                </div>
                <p className="text-[11px] text-blue-800 dark:text-blue-300 leading-relaxed">
                  Enter the 6-digit SMS code below to confirm your phone number and activate your user ID.
                </p>
                {regOtpPreview && (
                  <div className="mt-2 p-2 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-700 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">SMS Preview Code:</span>
                    <span className="font-mono font-extrabold text-sm tracking-widest text-orange-600 dark:text-orange-400">
                      {regOtpPreview.code}
                    </span>
                  </div>
                )}
              </div>

              {errors.otp && (
                <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-start gap-2 text-[11px]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errors.otp}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  6-Digit Verification Code
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={regOtp}
                    onChange={(e) => {
                      setRegOtp(e.target.value.replace(/\D/g, ''));
                      clearFieldError('otp');
                    }}
                    placeholder="Enter 6-digit code"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono text-sm tracking-widest focus:outline-none focus:border-orange-500"
                  />
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Verify Code &amp; Create Account
              </button>

              <div className="flex items-center justify-between pt-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setRegStep('details');
                    clearFieldError('otp');
                  }}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" /> Edit Phone / Details
                </button>
                <button
                  type="button"
                  onClick={handleResendRegOtp}
                  className="font-bold text-orange-600 dark:text-orange-400 hover:underline inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Resend Code
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterStep1} noValidate className="mt-4 space-y-3 text-xs">
              {errors.form && (
                <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-start gap-2 text-[11px]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errors.form}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                    }}
                    placeholder="e.g. Chinelo Eze"
                    className={`w-full pl-9 pr-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      errors.name
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                    }`}
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
                {errors.name && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" /> {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    placeholder="e.g. chinelo.eze@gmail.com"
                    className={`w-full pl-9 pr-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      errors.email
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                    }`}
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
                {errors.email && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 flex items-start gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" /> <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Phone Number (Country Code &amp; Number)
                </label>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => {
                      setCountryCode(e.target.value);
                      clearFieldError('phone');
                    }}
                    aria-label="Country code"
                    className="w-28 shrink-0 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 text-xs font-semibold"
                  >
                    {COUNTRY_DIAL_CODES.map((c) => (
                      <option key={`${c.code}-${c.dial}`} value={c.dial}>
                        {c.code} ({c.dial})
                      </option>
                    ))}
                  </select>
                  <div className="relative flex-1">
                    <input
                      type="tel"
                      value={phoneLocal}
                      onChange={(e) => {
                        setPhoneLocal(e.target.value);
                        clearFieldError('phone');
                      }}
                      placeholder="8034528719"
                      className={`w-full pl-9 pr-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                        errors.phone
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                      }`}
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>
                {errors.phone && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 flex items-start gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" /> <span>{errors.phone}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder="Min. 6 characters"
                      className={`w-full pl-8 pr-8 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                        errors.password ? 'border-red-500' : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                      }`}
                    />
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((s) => !s)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter password"
                    className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      errors.confirmPassword ? 'border-red-500' : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                    }`}
                  />
                  {errors.confirmPassword && (
                    <p className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Street Address
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      clearFieldError('address');
                    }}
                    placeholder="House number and street name"
                    className={`w-full pl-9 pr-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      errors.address ? 'border-red-500' : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                    }`}
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
                {errors.address && (
                  <p className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      clearFieldError('city');
                    }}
                    placeholder="e.g. Owerri / Lagos"
                    className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      errors.city ? 'border-red-500' : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                    }`}
                  />
                  {errors.city && (
                    <p className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">{errors.city}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">State / Region</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => {
                      setState(e.target.value);
                      clearFieldError('state');
                    }}
                    placeholder="e.g. Imo / Lagos / Abuja"
                    className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      errors.state ? 'border-red-500' : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                    }`}
                  />
                  {errors.state && (
                    <p className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">{errors.state}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Country
                </label>
                <div className="relative">
                  <select
                    value={country}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      errors.country ? 'border-red-500' : 'border-slate-300 dark:border-slate-700 focus:border-orange-500'
                    }`}
                  >
                    {COUNTRY_DIAL_CODES.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                </div>
                {errors.country && (
                  <p className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">{errors.country}</p>
                )}
              </div>

              <div className="p-2.5 bg-blue-50 dark:bg-slate-800 rounded-lg text-[11px] text-blue-900 dark:text-blue-200 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  We will send a one-time verification code to your phone number to confirm your user ID.
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition shadow-sm"
              >
                Send Verification Code &amp; Continue
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(false);
                    setErrors({});
                  }}
                  className="text-[11px] text-slate-600 dark:text-slate-400 hover:underline"
                >
                  Already have an account? Sign in here
                </button>
              </div>
            </form>
          )
        ) : loginStep === 'otp' ? (
          /* SIGN IN STEP 2: EMAIL ONE-TIME CODE */
          <form onSubmit={handleVerifyLoginOtp} noValidate className="mt-4 space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Login code sent to {loginOtpPreview?.target}</span>
              </div>
              <p className="text-[11px] text-blue-800 dark:text-blue-300 leading-relaxed">
                Enter the 6-digit one-time code sent to your registered email address to complete sign-in.
              </p>
              {loginOtpPreview && (
                <div className="mt-2 p-2 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-700 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Email Preview Code:</span>
                  <span className="font-mono font-extrabold text-sm tracking-widest text-blue-700 dark:text-blue-400">
                    {loginOtpPreview.code}
                  </span>
                </div>
              )}
            </div>

            {loginError && (
              <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-start gap-2 text-[11px]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                6-Digit Email Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={loginOtp}
                  onChange={(e) => {
                    setLoginOtp(e.target.value.replace(/\D/g, ''));
                    setLoginError('');
                  }}
                  placeholder="Enter 6-digit code"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono text-sm tracking-widest focus:outline-none focus:border-orange-500"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Verify Code &amp; Sign In
            </button>

            <div className="flex items-center justify-between pt-1 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setLoginStep('credentials');
                  setLoginError('');
                }}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Back to Sign In
              </button>
              <button
                type="button"
                onClick={handleResendLoginOtp}
                className="font-bold text-orange-600 dark:text-orange-400 hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Resend Code
              </button>
            </div>
          </form>
        ) : (
          /* SIGN IN STEP 1: CREDENTIALS */
          <form onSubmit={handleLoginSubmit} noValidate className="mt-4 space-y-3 text-xs">
            <p className="text-slate-600 dark:text-slate-300 text-xs">
              Sign in with your registered email and password. A one-time code will be sent to your email to verify login.
            </p>

            {loginError && (
              <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-start gap-2 text-[11px]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="Enter your registered email"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((s) => !s)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold text-xs transition shadow-sm"
            >
              Send One-Time Code &amp; Sign In
            </button>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setLoginError('');
                }}
                className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline block mx-auto"
              >
                New to GlobalBizMart? Create Account free
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
