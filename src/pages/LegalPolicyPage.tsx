import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
  FileText,
  Lock,
  AlertOctagon,
  ChevronDown,
  ChevronUp,
  Search
} from 'lucide-react';

interface LegalPolicyPageProps {
  initialTab?: 'help' | 'terms' | 'privacy' | 'prohibited';
  setActiveTab?: (tab: string) => void;
}

interface FaqItem {
  category: 'Accounts & OTP' | 'Guest & Safety' | 'Payments & Escrow' | 'Sponsored & Reviews' | 'App & Community';
  q: string;
  a: string;
}

export const LegalPolicyPage: React.FC<LegalPolicyPageProps> = ({
  initialTab = 'help',
  setActiveTab
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'help' | 'terms' | 'privacy' | 'prohibited'>(initialTab);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState<'All' | FaqItem['category']>('All');

  useEffect(() => {
    setActiveSubTab(initialTab);
  }, [initialTab]);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  const faqCategories: Array<'All' | FaqItem['category']> = [
    'All',
    'Accounts & OTP',
    'Guest & Safety',
    'Payments & Escrow',
    'Sponsored & Reviews',
    'App & Community'
  ];

  const faqs: FaqItem[] = [
    {
      category: 'Accounts & OTP',
      q: 'How does phone number one-time code verification work during account creation?',
      a: 'When creating a GlobalBizMart account, you select your country code and enter your active mobile phone number along with your address, country, and valid email. We generate a 6-digit one-time verification code tied to your phone number so your user ID is confirmed before your account is activated.'
    },
    {
      category: 'Accounts & OTP',
      q: 'Why am I asked for a one-time email code every time I sign in?',
      a: 'For stronger account security, after verifying your registered email and password during login, GlobalBizMart sends a fresh 6-digit one-time verification code to your registered email address. Entering that code completes your sign-in and helps protect your wallet, listings, and messages from unauthorized access.'
    },
    {
      category: 'Accounts & OTP',
      q: 'How should I enter my phone number?',
      a: 'Choose your country code from the dropdown list (for example +234 for Nigeria, +44 for the UK, or +1 for the US/Canada) and type your local phone number right next to it. Switching your country automatically updates the suggested dial code.'
    },
    {
      category: 'Guest & Safety',
      q: 'What can unregistered visitors browse without creating an account?',
      a: 'Unregistered visitors can freely browse products, view pictures, watch product videos, explore categories, view public seller profiles, explore services, view accommodation listings, search products, view prices, read public reviews, explore sponsored listings, view available properties and published prices, and browse public business storefronts.'
    },
    {
      category: 'Guest & Safety',
      q: 'What actions require a registered and verified account?',
      a: 'To protect all buyers and sellers, guests cannot purchase products, upload listings, place bookings, send protected messages, create advertisements or sponsored listings, book paid services, or submit verified reviews. Creating a free account unlocks every feature across the entire marketplace.'
    },
    {
      category: 'Payments & Escrow',
      q: 'How does PayScrow Escrow guarantee 100% money protection?',
      a: 'When you order a product or book a service through GlobalBizMart, your payment is held safely in a neutral PayScrow Escrow vault rather than sent directly to the seller. Once you physically inspect and confirm delivery, funds are released to the seller. If an item is defective or undelivered, you can open a dispute for broker review and refund.'
    },
    {
      category: 'Payments & Escrow',
      q: 'When is platform commission displayed and applied?',
      a: 'GlobalBizMart launches with 0% Platform Commission. If the platform administrator enables or updates a commission rate, it is transparently calculated and displayed strictly during the checkout and payment step before you confirm payment—never hidden inside browsing prices.'
    },
    {
      category: 'Payments & Escrow',
      q: 'What is the "Pay at Property" option for stays and shop rentals?',
      a: 'For selected short-lets, yearly accommodation, and commercial shop rentals, registered guests can reserve dates or schedule visits and pay the verified host or landlord directly on-site during check-in or lease execution.'
    },
    {
      category: 'Sponsored & Reviews',
      q: 'How do Sponsored Listings work for sellers and hosts?',
      a: 'Registered members can boost their products, services, or stays from their Dashboard for 7, 14, or 30 days. Sponsored listings receive a visible Sponsored badge, appear first in search and category sorting, and are highlighted in the Sponsored Listings showcase on the homepage so shoppers discover them immediately.'
    },
    {
      category: 'Sponsored & Reviews',
      q: 'Who can read and submit Customer Reviews & Testimonials?',
      a: 'Everyone—including unregistered visitors—can read public customer reviews and ratings on the homepage, on seller profiles, and inside product, service, and stay detail views. Submitting a verified review is reserved for signed-in registered users to keep feedback authentic and accountable.'
    },
    {
      category: 'App & Community',
      q: 'How do I install the Bizmart Store app on Android, iPhone, tablet, or Windows?',
      a: 'Click "Install App" in the header or footer. On Android or Windows (Chrome/Edge), confirm the direct install prompt to add Bizmart Store immediately. On iPhone or iPad (Safari), tap the Share icon and choose "Add to Home Screen".'
    },
    {
      category: 'App & Community',
      q: 'How do I join the Community Support Group or contact support?',
      a: 'Use the "Join Community Group" link in the footer to open live discussions across sellers, satellite technicians, hosts, and riders, or join the official Telegram community. Sending messages in the community or via Direct Messages requires signing in to your account.'
    }
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCat = faqCategory === 'All' || faq.category === faqCategory;
    const q = faqSearch.trim().toLowerCase();
    const matchesSearch = !q || faq.q.toLowerCase().includes(q) || faq.a.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 pb-20 text-slate-800 dark:text-slate-200">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#f97316] rounded-3xl p-8 sm:p-12 text-white shadow-xl text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-200">
          Trust, Transparency &amp; Safety
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          FAQs, Terms &amp; Legal Policies
        </h1>
        <p className="text-xs sm:text-sm text-slate-100 max-w-xl mx-auto leading-relaxed">
          Everything you need to know about accounts, guest browsing, escrow protection, sponsored listings, and safe trading on GlobalBizMart and Bizmart Store.
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center justify-center p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl max-w-2xl mx-auto border border-slate-200 dark:border-slate-700/60 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('help')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition shrink-0 ${
            activeSubTab === 'help'
              ? 'bg-[#071b49] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>FAQs &amp; Help</span>
        </button>

        <button
          onClick={() => setActiveSubTab('terms')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition shrink-0 ${
            activeSubTab === 'terms'
              ? 'bg-[#071b49] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Terms &amp; Conditions</span>
        </button>

        <button
          onClick={() => setActiveSubTab('privacy')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition shrink-0 ${
            activeSubTab === 'privacy'
              ? 'bg-[#071b49] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Privacy Policy</span>
        </button>

        <button
          onClick={() => setActiveSubTab('prohibited')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition shrink-0 ${
            activeSubTab === 'prohibited'
              ? 'bg-[#071b49] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <AlertOctagon className="w-3.5 h-3.5" />
          <span>Prohibited Items</span>
        </button>
      </div>

      {/* Tab 1: FAQs */}
      {activeSubTab === 'help' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="space-y-1">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-orange-500" />
                Frequently Asked Questions
              </h3>
              <p className="text-xs text-slate-500">
                Search answers by topic from buyers, sellers, artisans, property hosts, and drivers.
              </p>
            </div>

            {/* Search & Category Pills */}
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder="Search FAQs (e.g. OTP, escrow, sponsored, reviews, guest)..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {faqCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setFaqCategory(cat);
                      setOpenFaqIndex(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                      faqCategory === cat
                        ? 'bg-orange-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-1">
              {filteredFaqs.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No FAQs matched your search. Try another keyword or select &ldquo;All&rdquo;.
                </p>
              ) : (
                filteredFaqs.map((faq, idx) => (
                  <div key={`${faq.category}-${idx}`} className="py-3.5">
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full flex items-center justify-between text-left gap-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white hover:text-orange-500 transition"
                    >
                      <span className="flex flex-col gap-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                          {faq.category}
                        </span>
                        <span>{faq.q}</span>
                      </span>
                      {openFaqIndex === idx ? (
                        <ChevronUp className="w-4 h-4 text-orange-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {openFaqIndex === idx && (
                      <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed pr-6">
                        {faq.a}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Terms & Conditions (10 comprehensive sections) */}
      {activeSubTab === 'terms' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 animate-fade-in">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              GlobalBizMart &amp; Bizmart Store Terms and Conditions
            </h3>
            <p className="text-xs text-slate-400 mt-1">Effective &amp; Last Updated: December 2026</p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              1. Acceptance of Terms &amp; Marketplace Scope
            </h4>
            <p>
              By accessing or using GlobalBizMart and the Bizmart Store app, you agree to comply with these Terms and Conditions. GlobalBizMart operates as a multi-vendor marketplace connecting buyers, independent product sellers, digital product creators, satellite TV and artisan service providers, short-let and yearly accommodation hosts, real estate agents, and local ride drivers.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              2. Account Registration, Real Contact Details &amp; OTP Verification
            </h4>
            <p>
              To maintain a trustworthy marketplace, users must register with accurate full name, street address, country, valid personal email address, and an active phone number with the correct country dial code. Account creation requires confirming a one-time verification code sent to the phone number, and each subsequent sign-in requires confirming a one-time code sent to the registered email address. Accounts created with fabricated or impersonated details may be suspended.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              3. Unregistered Visitors &amp; Registered User Permissions
            </h4>
            <p>
              Unregistered visitors may browse products, view pictures, watch product videos, explore categories, view public seller profiles and storefronts, explore services, view accommodation and real estate listings with published prices, search products, explore sponsored listings, and read public reviews. Guests may <strong>not</strong> purchase products, upload listings, place bookings, send protected messages, create advertisements or sponsored listings, book paid services, or submit verified reviews until they create and verify an account.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              4. Platform Commission Policy (Shown Strictly at Checkout)
            </h4>
            <p>
              GlobalBizMart launches with a 0.00% platform commission across categories. Any future commission percentages enabled by the platform owner in the administrative portal are applied and itemized strictly during the checkout and payment step prior to confirmation so both buyers and providers have full pricing transparency.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              5. PayScrow Escrow Settlement &amp; Buyer Protection
            </h4>
            <p>
              Eligible online transactions are protected by PayScrow Escrow. Funds remain safeguarded in escrow until physical delivery inspection and buyer confirmation, or until the dispute window expires without complaint. Where a legitimate non-delivery, misrepresentation, or counterfeit dispute is raised, funds stay frozen pending fair resolution.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              6. Sponsored Listings &amp; Promotional Placements
            </h4>
            <p>
              Registered members may promote eligible products, services, or stays for 7, 14, or 30 days. Sponsored listings are clearly labeled with a &ldquo;Sponsored&rdquo; badge for consumer transparency. Sponsorship does not exempt any listing from accuracy, pricing honesty, or prohibited-item rules; non-compliant promoted listings may be removed without refund.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              7. Customer Reviews, Testimonials &amp; Fair Conduct
            </h4>
            <p>
              Public reviews help the community make informed decisions. Only signed-in users may submit verified reviews. Reviews must reflect genuine experiences and must not contain harassment, spam, false defamation, external phishing links, or fake self-promotion. GlobalBizMart reserves the right to remove abusive or manipulated reviews.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              8. Accommodations, Pay at Property &amp; Real Estate Due Diligence
            </h4>
            <p>
              For short-lets, yearly apartments, and shop rentals offering &ldquo;Pay at Property&rdquo;, reservations are governed by the host&apos;s published house rules and arrival deadlines. For real estate purchases and land sales, buyers are strongly encouraged to conduct physical inspections and verify title documents (C of O, Governor&apos;s Consent, Gazette, Survey, or Deed of Assignment) with qualified legal counsel prior to outright payment.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              9. Prohibited Content &amp; Account Enforcement
            </h4>
            <p>
              Listing counterfeit goods, stolen property, weapons, illicit narcotics, fraudulent financial schemes, forged land documents, or adult/explicit content is strictly prohibited. Violations may result in immediate listing removal, escrow hold for investigation, and permanent account termination.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              10. Limitation of Liability &amp; Policy Updates
            </h4>
            <p>
              While GlobalBizMart provides verification tools, OTP security, escrow facilitation, and moderation, independent vendors, hosts, technicians, and drivers remain responsible for the quality, legality, and fulfillment of their offerings. GlobalBizMart may update these Terms periodically; continued use of the platform after updates signifies acceptance of the revised Terms.
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Privacy & Cookie Policy */}
      {activeSubTab === 'privacy' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 animate-fade-in">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Privacy &amp; Data Protection Policy
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Compliant with the Nigeria Data Protection Act (NDPA), NDPR &amp; Global Privacy Standards
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              1. Information We Collect
            </h4>
            <p>
              We collect user registration details (full name, email, phone number with country code, address, country, city, and state), OTP verification records, listing media (images and showcase videos), delivery details, reviews, and transaction references necessary to operate escrow protections and direct messaging.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              2. Strict No-Sale Guarantee
            </h4>
            <p>
              GlobalBizMart will NEVER sell, lease, or monetize your personal contact information, browsing habits, or order history to third-party advertising brokers or data harvesting entities.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              3. Payment Security &amp; Tokenization
            </h4>
            <p>
              Credit card numbers, bank account secrets, and sensitive payment credentials are never stored on GlobalBizMart servers. All payment flows are processed securely through certified PCI-DSS Level 1 compliant gateways.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              4. Cookies &amp; Local Offline Storage
            </h4>
            <p>
              Bizmart Store utilizes lightweight local storage and progressive web app service worker caches to remember your Light/Dark theme preference, active cart items, and enable fast offline browsing.
            </p>
          </div>
        </div>
      )}

      {/* Tab 4: Prohibited Items */}
      {activeSubTab === 'prohibited' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 animate-fade-in">
          <div>
            <h3 className="font-bold text-lg text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5" />
              Prohibited &amp; Restricted Items Policy
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Zero tolerance policy strictly enforced by platform administration
            </p>
          </div>

          <p>
            To protect our buyers, reputable merchants, and community trust, the following items and services are strictly prohibited on GlobalBizMart. Any account listing these items is subject to instant removal and permanent account ban:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-1.5">
              <h5 className="font-bold text-red-700 dark:text-red-300">Counterfeit &amp; Stolen Goods</h5>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Replica designer goods, pirated digital software, cloned electronics, or stolen merchandise without legal acquisition proof.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-1.5">
              <h5 className="font-bold text-red-700 dark:text-red-300">Weapons &amp; Hazardous Materials</h5>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Firearms, ammunition, explosive chemicals, unlicensed fireworks, and military combat equipment.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-1.5">
              <h5 className="font-bold text-red-700 dark:text-red-300">Unlicensed Medical &amp; Narcotics</h5>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Controlled prescription medicines, illicit narcotics, unregulated ingestible chemicals, or counterfeit pharmaceuticals.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-1.5">
              <h5 className="font-bold text-red-700 dark:text-red-300">Fraudulent Financial Schemes</h5>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Ponzi structures, guaranteed return investments, pyramid marketing, unauthorized crypto tokens, or stolen banking records.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-1.5">
              <h5 className="font-bold text-red-700 dark:text-red-300">Fraudulent Real Estate</h5>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Properties listed without legitimate authority, fake survey documents, or disputed land under court injunction.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 space-y-1.5">
              <h5 className="font-bold text-red-700 dark:text-red-300">Prohibited Adult Content</h5>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Sexually explicit media, escort services, or materials violating public decency standards.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">Notice a suspicious listing?</span>
              <p className="text-slate-500">Report immediately to our compliance desk for review.</p>
            </div>
            {setActiveTab && (
              <button
                onClick={() => setActiveTab('contact')}
                className="px-3.5 py-1.5 rounded-lg bg-[#071b49] text-white font-bold hover:bg-blue-900 transition"
              >
                Report Violation
              </button>
            )}
          </div>
        </div>
      )}

      {/* Footer Navigation CTA */}
      {setActiveTab && (
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className="text-slate-500">Have questions not covered here?</span>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('contact')}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition"
            >
              Contact Support
            </button>
            <button
              onClick={() => setActiveTab('payscrow')}
              className="px-4 py-2 rounded-xl bg-[#071b49] hover:bg-blue-900 text-white font-bold transition"
            >
              PayScrow Escrow Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
