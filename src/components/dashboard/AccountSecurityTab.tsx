import React, { useState } from 'react';
import {
  User as UserIcon,
  Camera,
  Mail,
  Phone,
  Lock,
  MapPin,
  Bell,
  Shield,
  Youtube,
  Facebook,
  Instagram,
  Link as LinkIcon,
  Building,
  Laptop,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Plus,
  Receipt
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  NotificationPreferences,
  PrivacySettings,
  SavedAddress
} from '../../types/marketplace';

const DEFAULT_NOTIFS: NotificationPreferences = {
  email: true,
  sms: true,
  orderUpdates: true,
  bookingAlerts: true,
  messages: true,
  promotions: false
};

const DEFAULT_PRIVACY: PrivacySettings = {
  showPhone: true,
  showEmail: false,
  showLocation: true,
  showOnlineStatus: true,
  allowPublicReviews: true
};

export const AccountSecurityTab: React.FC = () => {
  const {
    currentUser,
    updateUserProfile,
    changeUserPassword,
    updateUserEmailOrPhone,
    loginSessions,
    revokeLoginSession,
    orders,
    serviceBookings,
    stayBookings
  } = useMarketplace();

  if (!currentUser) return null;

  // Profile Info
  const [name, setName] = useState(currentUser.name);
  const [username, setUsername] = useState(currentUser.username);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [country, setCountry] = useState(currentUser.country);
  const [state, setState] = useState(currentUser.state);
  const [city, setCity] = useState(currentUser.city);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [profileMsg, setProfileMsg] = useState('');

  // Email & Phone
  const [emailInput, setEmailInput] = useState(currentUser.email);
  const [phoneInput, setPhoneInput] = useState(currentUser.phone);
  const [contactMsg, setContactMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Password
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Addresses
  const savedAddresses = currentUser.savedAddresses || [];
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState(currentUser.city || '');
  const [addrState, setAddrState] = useState(currentUser.state || '');
  const [addrCountry, setAddrCountry] = useState(currentUser.country || 'Nigeria');
  const [addrPhone, setAddrPhone] = useState(currentUser.phone || '');

  // Notification & Privacy Preferences
  const notifPrefs = currentUser.notificationPreferences || DEFAULT_NOTIFS;
  const privacyPrefs = currentUser.privacySettings || DEFAULT_PRIVACY;

  // Socials & Bank
  const [youtube, setYoutube] = useState(currentUser.connectedSocials?.youtube || '');
  const [facebook, setFacebook] = useState(currentUser.connectedSocials?.facebook || '');
  const [instagram, setInstagram] = useState(currentUser.connectedSocials?.instagram || '');
  const [tiktok, setTiktok] = useState(currentUser.connectedSocials?.tiktok || '');
  const [whatsapp, setWhatsapp] = useState(currentUser.connectedSocials?.whatsapp || '');
  const [gdrive, setGdrive] = useState(currentUser.connectedSocials?.gdrive || '');
  const [bankName, setBankName] = useState(currentUser.connectedPaymentAccount?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(currentUser.connectedPaymentAccount?.accountNumber || '');
  const [accountName, setAccountName] = useState(currentUser.connectedPaymentAccount?.accountName || '');
  const [connectedMsg, setConnectedMsg] = useState('');

  const mySessions = loginSessions.filter((s) => s.userId === currentUser.id);
  const myPurchases = orders.filter((o) => o.buyerId === currentUser.id);
  const myServiceTx = serviceBookings.filter((b) => b.customerId === currentUser.id);
  const myStayTx = stayBookings.filter((b) => b.guestId === currentUser.id);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
        updateUserProfile({ avatar: reader.result });
        setProfileMsg('Profile picture updated!');
        setTimeout(() => setProfileMsg(''), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim(),
      username: username.trim(),
      bio: bio.trim(),
      country: country.trim(),
      state: state.trim(),
      city: city.trim(),
      avatar: avatar.trim() || currentUser.avatar
    });
    setProfileMsg('Profile information saved successfully!');
    setTimeout(() => setProfileMsg(''), 3000);
  };

  const handleUpdateContact = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateUserEmailOrPhone(emailInput, phoneInput);
    setContactMsg(
      res.success
        ? { type: 'ok', text: 'Email and phone number updated successfully.' }
        : { type: 'err', text: res.error || 'Could not update contact details.' }
    );
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      setPwdMsg({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    const res = changeUserPassword(curPwd, newPwd);
    if (res.success) {
      setPwdMsg({ type: 'ok', text: 'Password changed successfully!' });
      setCurPwd('');
      setNewPwd('');
      setConfirmPwd('');
    } else {
      setPwdMsg({ type: 'err', text: res.error || 'Password change failed.' });
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrStreet.trim()) return;
    const newAddr: SavedAddress = {
      id: `addr_${Date.now()}`,
      label: addrLabel.trim() || 'Address',
      street: addrStreet.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      country: addrCountry.trim(),
      phone: addrPhone.trim(),
      isDefault: savedAddresses.length === 0
    };
    updateUserProfile({ savedAddresses: [...savedAddresses, newAddr] });
    setAddrStreet('');
  };

  const handleSetDefaultAddress = (id: string) => {
    updateUserProfile({
      savedAddresses: savedAddresses.map((a) => ({ ...a, isDefault: a.id === id }))
    });
  };

  const handleDeleteAddress = (id: string) => {
    updateUserProfile({
      savedAddresses: savedAddresses.filter((a) => a.id !== id)
    });
  };

  const toggleNotif = (key: keyof NotificationPreferences) => {
    updateUserProfile({
      notificationPreferences: { ...notifPrefs, [key]: !notifPrefs[key] }
    });
  };

  const togglePrivacy = (key: keyof PrivacySettings) => {
    updateUserProfile({
      privacySettings: { ...privacyPrefs, [key]: !privacyPrefs[key] }
    });
  };

  const handleSaveConnected = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      connectedSocials: { youtube, facebook, instagram, tiktok, whatsapp, gdrive },
      connectedPaymentAccount: bankName.trim() && accountNumber.trim()
        ? {
            bankName: bankName.trim(),
            accountNumber: accountNumber.trim(),
            accountName: accountName.trim() || currentUser.name,
            isVerified: true
          }
        : currentUser.connectedPaymentAccount
    });
    setConnectedMsg('Connected social media and payout payment account saved!');
    setTimeout(() => setConnectedMsg(''), 3500);
  };

  return (
    <div className="space-y-6 text-xs">
      {/* 1. Profile Info & Avatar */}
      <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img src={avatar || currentUser.avatar} alt={currentUser.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-orange-500" />
              <label className="cursor-pointer absolute -bottom-1 -right-1 p-1.5 rounded-lg bg-[#071b49] text-white shadow hover:bg-blue-900" title="Change profile picture">
                <Camera className="w-3.5 h-3.5" />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-orange-500" /> Profile Information
              </h3>
              <p className="text-slate-500 text-[11px]">Edit your personal details and profile picture.</p>
            </div>
          </div>
          {profileMsg && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {profileMsg}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Full Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Username</label>
            <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Profile Picture URL (optional)</label>
            <input type="url" value={avatar} onChange={(e) => setAvatar(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">City</label>
            <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">State / Region</label>
            <input type="text" value={state} onChange={(e) => setState(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Country</label>
            <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Short Bio</label>
          <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell buyers or guests a little about yourself..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold">
            Save Profile
          </button>
        </div>
      </form>

      {/* 2. Email/Phone & Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleUpdateContact} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Mail className="w-4 h-4 text-blue-600" /> Update Email &amp; Phone Number
          </h3>
          {contactMsg && (
            <div className={`p-2.5 rounded-lg flex items-center gap-2 text-[11px] font-semibold ${contactMsg.type === 'ok' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {contactMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {contactMsg.text}
            </div>
          )}
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Email Address</label>
            <input type="email" required value={emailInput} onChange={(e) => setEmailInput(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1"><Phone className="w-3 h-3" /> Phone Number (with country code)</label>
            <input type="tel" required value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <button type="submit" className="w-full py-2 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold">
            Update Email &amp; Phone
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-600" /> Change Password
          </h3>
          {pwdMsg && (
            <div className={`p-2.5 rounded-lg flex items-center gap-2 text-[11px] font-semibold ${pwdMsg.type === 'ok' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {pwdMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {pwdMsg.text}
            </div>
          )}
          <input type="password" required value={curPwd} onChange={(e) => setCurPwd(e.target.value)} placeholder="Current password" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <input type="password" required minLength={6} value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="New password (min 6 characters)" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <input type="password" required minLength={6} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="Confirm new password" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <button type="submit" className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold">
            Update Password
          </button>
        </form>
      </div>

      {/* 3. Saved Addresses */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-600" /> Saved Addresses ({savedAddresses.length})
        </h3>
        <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <input type="text" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="Label (Home/Office)" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <input type="text" required value={addrStreet} onChange={(e) => setAddrStreet(e.target.value)} placeholder="Street address" className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <input type="text" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="City" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <input type="text" value={addrCountry} onChange={(e) => setAddrCountry(e.target.value)} placeholder="Country" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
          <input type="hidden" value={addrState} onChange={(e) => setAddrState(e.target.value)} />
          <input type="hidden" value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} />
        </form>
        {savedAddresses.length === 0 ? (
          <p className="text-[11px] text-slate-500">Primary profile address: {currentUser.address || `${currentUser.city}, ${currentUser.state}, ${currentUser.country}`}. Add extra delivery or billing addresses above.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedAddresses.map((addr) => (
              <div key={addr.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{addr.label}</span>
                    {addr.isDefault && <span className="text-[10px] font-bold text-emerald-600">Default</span>}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{addr.street}, {addr.city}, {addr.state}, {addr.country}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!addr.isDefault && (
                    <button type="button" onClick={() => handleSetDefaultAddress(addr.id)} className="text-[10px] font-semibold text-blue-600 hover:underline">
                      Set Default
                    </button>
                  )}
                  <button type="button" onClick={() => handleDeleteAddress(addr.id)} className="text-slate-400 hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Notifications & Privacy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-500" /> Notification Settings
          </h3>
          {(
            [
              ['email', 'Email notifications'],
              ['sms', 'SMS alerts'],
              ['orderUpdates', 'Order & escrow updates'],
              ['bookingAlerts', 'Service & stay booking alerts'],
              ['messages', 'Direct message alerts'],
              ['promotions', 'Sponsored tips & promotions']
            ] as [keyof NotificationPreferences, string][]
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-slate-700 dark:text-slate-300">{label}</span>
              <input type="checkbox" checked={Boolean(notifPrefs[key])} onChange={() => toggleNotif(key)} className="w-4 h-4 accent-orange-500" />
            </label>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-600" /> Privacy &amp; Account Security
          </h3>
          {(
            [
              ['showPhone', 'Show phone number on public listings'],
              ['showEmail', 'Show email on public storefront'],
              ['showLocation', 'Show city & country on profile'],
              ['showOnlineStatus', 'Display active status in chat'],
              ['allowPublicReviews', 'Allow verified buyers to review']
            ] as [keyof PrivacySettings, string][]
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-slate-700 dark:text-slate-300">{label}</span>
              <input type="checkbox" checked={Boolean(privacyPrefs[key])} onChange={() => togglePrivacy(key)} className="w-4 h-4 accent-blue-600" />
            </label>
          ))}
          <label className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 cursor-pointer font-semibold">
            <span className="text-slate-900 dark:text-white">Require 2-step email OTP on login</span>
            <input
              type="checkbox"
              checked={currentUser.twoFactorEnabled !== false}
              onChange={() => updateUserProfile({ twoFactorEnabled: currentUser.twoFactorEnabled === false })}
              className="w-4 h-4 accent-emerald-600"
            />
          </label>
        </div>
      </div>

      {/* 5. Connected Social Media & External Payment Account */}
      <form onSubmit={handleSaveConnected} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-purple-600" /> Connected Social Accounts &amp; External Payout Bank
          </h3>
          {connectedMsg && (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
              {connectedMsg}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1"><Youtube className="w-3.5 h-3.5 text-red-600" /> YouTube</label>
            <input type="url" value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="https://youtube.com/@..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1"><Facebook className="w-3.5 h-3.5 text-blue-600" /> Facebook</label>
            <input type="url" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1"><Instagram className="w-3.5 h-3.5 text-pink-600" /> Instagram</label>
            <input type="url" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://instagram.com/..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">TikTok</label>
            <input type="url" value={tiktok} onChange={(e) => setTiktok(e.target.value)} placeholder="https://tiktok.com/@..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">WhatsApp Business Link</label>
            <input type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+234... or wa.me/..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Google Drive Portfolio</label>
            <input type="url" value={gdrive} onChange={(e) => setGdrive(e.target.value)} placeholder="https://drive.google.com/..." className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Building className="w-4 h-4 text-emerald-600" /> Eligible External Payout Account
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Bank Name (e.g. GTBank)" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <input type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Account Number" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            <input type="text" value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="Account Holder Name" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-5 py-2 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold">
            Save Connected Accounts
          </button>
        </div>
      </form>

      {/* 6. Login Sessions & Own Transaction History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Laptop className="w-4 h-4 text-cyan-600" /> My Login Sessions ({mySessions.length})
          </h3>
          {mySessions.length === 0 ? (
            <p className="text-[11px] text-slate-500">Current browser session is active.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mySessions.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      {s.device}
                      {s.isCurrent && <span className="text-[10px] font-bold text-emerald-600">Current</span>}
                    </p>
                    <p className="text-[10px] text-slate-500">{s.location} · {s.lastActive}</p>
                  </div>
                  {!s.isCurrent && (
                    <button type="button" onClick={() => revokeLoginSession(s.id)} className="text-[11px] font-semibold text-red-600 hover:underline">
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-orange-500" /> My Transaction History ({myPurchases.length + myServiceTx.length + myStayTx.length})
          </h3>
          {myPurchases.length + myServiceTx.length + myStayTx.length === 0 ? (
            <p className="text-[11px] text-slate-500">No personal transactions recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
              {myPurchases.map((o) => (
                <div key={o.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">Order {o.orderNumber}</p>
                    <p className="text-[10px] text-slate-500">{o.escrowStatus} · {new Date(o.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="font-extrabold tabular-nums text-orange-600">₦{o.totalAmount.toLocaleString()}</span>
                </div>
              ))}
              {myServiceTx.map((b) => (
                <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{b.serviceTitle}</p>
                    <p className="text-[10px] text-slate-500">Service · {b.status} · {b.createdAt}</p>
                  </div>
                  <span className="font-extrabold tabular-nums text-purple-600">₦{b.totalAmount.toLocaleString()}</span>
                </div>
              ))}
              {myStayTx.map((b) => (
                <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{b.stayTitle}</p>
                    <p className="text-[10px] text-slate-500">Stay · {b.status} · {b.checkInDate}</p>
                  </div>
                  <span className="font-extrabold tabular-nums text-emerald-600">₦{b.totalAmount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
