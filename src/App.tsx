import React, { useState, useEffect } from 'react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingSupportWidget } from './components/FloatingSupportWidget';
import { SupportGroupModal } from './components/SupportGroupModal';
import { CartCheckoutModal } from './components/CartCheckoutModal';
import { AuthModal } from './components/AuthModal';
import { DirectChatModal } from './components/DirectChatModal';
import { DirectEmailModal } from './components/DirectEmailModal';
import { DirectInstallModal } from './components/DirectInstallModal';
import { triggerDirectPWAInstall } from './hooks/usePWAInstall';
import { 
  ProductDetailModal, 
  ServiceDetailModal, 
  StayDetailModal, 
  RealEstateDetailModal, 
  RideDetailModal 
} from './components/DetailModals';

// Pages
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ServicesPage } from './pages/ServicesPage';
import { StaysPage } from './pages/StaysPage';
import { RealEstatePage } from './pages/RealEstatePage';
import { RidesPage } from './pages/RidesPage';
import { ShopsPage, ContactPage, HowItWorksPage } from './pages/ContactPage';
import { AboutPage } from './pages/AboutPage';
import { OurStoryPage } from './pages/OurStoryPage';
import { PayScrowDetailsPage } from './pages/PayScrowDetailsPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CPanelDeploymentPage } from './pages/CPanelDeploymentPage';
import { LegalPolicyPage } from './pages/LegalPolicyPage';

// Types
import { Product, ServiceListing, StayListing, RealEstateListing, RideListing } from './types/marketplace';

const isAdminRoute = (): boolean => {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return (
    hash === '#admin' ||
    hash === '#/admin' ||
    hash.startsWith('#admin') ||
    hash.endsWith('#admin') ||
    hash.includes('#admin') ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path.endsWith('/admin') ||
    params.has('admin')
  );
};

const MainApp: React.FC = () => {
  const { currentUser } = useMarketplace();

  // Active Tab / Page Routing — initialize straight to admin when URL contains #Admin
  const [activeTab, setActiveTab] = useState<string>(() => (isAdminRoute() ? 'admin' : 'home'));
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [supportGroupOpen, setSupportGroupOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  // Detail Modals state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceListing | null>(null);
  const [selectedStay, setSelectedStay] = useState<StayListing | null>(null);
  const [selectedRealEstate, setSelectedRealEstate] = useState<RealEstateListing | null>(null);
  const [selectedRide, setSelectedRide] = useState<RideListing | null>(null);

  // Direct Communication Modals state
  const [chatTarget, setChatTarget] = useState<{ id: string; name: string; avatar?: string; role?: string } | null>(null);
  const [chatItemContext, setChatItemContext] = useState<any>(null);
  const [emailTarget, setEmailTarget] = useState<any>(null);

  // Close every modal / overlay so #Admin always takes over cleanly no matter what is showing
  const closeAllOverlays = () => {
    setCartOpen(false);
    setAuthOpen(false);
    setSupportGroupOpen(false);
    setInstallModalOpen(false);
    setSelectedProduct(null);
    setSelectedService(null);
    setSelectedStay(null);
    setSelectedRealEstate(null);
    setSelectedRide(null);
    setChatTarget(null);
    setChatItemContext(null);
    setEmailTarget(null);
  };

  const openAdminDashboard = () => {
    closeAllOverlays();
    setActiveTab('admin');
    if (window.location.hash.toLowerCase() !== '#admin') {
      window.location.hash = '#Admin';
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Sync Hash route (e.g. #Admin regardless of what is currently showing) and Admin Shortcut
  useEffect(() => {
    const syncRouteFromUrl = () => {
      if (isAdminRoute()) {
        closeAllOverlays();
        setActiveTab('admin');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      const hash = window.location.hash.toLowerCase();
      if (hash === '#products') setActiveTab('products');
      else if (hash === '#services') setActiveTab('services');
      else if (hash === '#rides') setActiveTab('rides');
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+A or Cmd+Shift+A shortcut to open Owner Admin Dashboard
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        openAdminDashboard();
      }
    };
    syncRouteFromUrl();
    window.addEventListener('hashchange', syncRouteFromUrl);
    window.addEventListener('popstate', syncRouteFromUrl);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromUrl);
      window.removeEventListener('popstate', syncRouteFromUrl);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Update hash when switching tab
  const handleTabChange = (tab: string) => {
    if (tab === 'admin') {
      openAdminDashboard();
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (window.location.hash.toLowerCase().includes('admin')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  // Trigger direct browser installation first; open platform guide only if browser requires manual steps
  const handleDirectInstallApp = async () => {
    const result = await triggerDirectPWAInstall();
    if (result.status === 'unavailable') {
      setInstallModalOpen(true);
    }
  };

  const handleSearchQueryChange = (q: string) => {
    setSearchQuery(q);
    if (q.trim() && activeTab !== 'products' && activeTab !== 'admin') {
      setActiveTab('products');
    }
  };

  const handleStartChat = (targetUser: any, itemContext?: any) => {
    if (!currentUser) {
      openAuthModal('register');
      return;
    }
    setChatTarget(targetUser);
    setChatItemContext(itemContext);
  };

  const handleStartEmail = (targetInfo: any) => {
    if (!currentUser) {
      openAuthModal('register');
      return;
    }
    setEmailTarget(targetInfo);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors selection:bg-orange-500 selection:text-white">
      
      {/* Universal Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => openAuthModal('login')}
        onOpenRegister={() => openAuthModal('register')}
        searchQuery={searchQuery}
        setSearchQuery={handleSearchQueryChange}
        onOpenInstallApp={handleDirectInstallApp}
        onOpenAdmin={openAdminDashboard}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {activeTab === 'home' && (
          <HomePage
            setActiveTab={handleTabChange}
            onOpenProductDetail={(p) => setSelectedProduct(p)}
            onOpenServiceDetail={(s) => setSelectedService(s)}
            onOpenStayDetail={(st) => setSelectedStay(st)}
            onOpenRealEstateDetail={(re) => setSelectedRealEstate(re)}
            onOpenRideDetail={(r) => setSelectedRide(r)}
            onStartChat={handleStartChat}
            onRequireAuth={() => openAuthModal('register')}
          />
        )}

        {activeTab === 'products' && (
          <ProductsPage
            onOpenProductDetail={(p) => setSelectedProduct(p)}
            onStartChat={handleStartChat}
            onStartEmail={handleStartEmail}
            externalSearchQuery={searchQuery}
            onRequireAuth={() => openAuthModal('register')}
            onOpenSellProduct={() => {
              if (!currentUser) openAuthModal('register');
              else setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'services' && (
          <ServicesPage
            onOpenServiceDetail={(s) => setSelectedService(s)}
            onStartChat={handleStartChat}
            onStartEmail={handleStartEmail}
            onOpenAddService={() => {
              if (!currentUser) openAuthModal('register');
              else setActiveTab('dashboard');
            }}
            onRequireAuth={() => openAuthModal('register')}
          />
        )}

        {activeTab === 'stays' && (
          <StaysPage
            onOpenStayDetail={(st) => setSelectedStay(st)}
            onStartChat={handleStartChat}
            onStartEmail={handleStartEmail}
            onOpenListProperty={() => {
              if (!currentUser) openAuthModal('register');
              else setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'real_estate' && (
          <RealEstatePage
            onOpenRealEstateDetail={(re) => setSelectedRealEstate(re)}
            onStartChat={handleStartChat}
            onStartEmail={handleStartEmail}
            onOpenAddRealEstate={() => {
              if (!currentUser) openAuthModal('register');
              else setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'rides' && (
          <RidesPage
            onOpenRideDetail={(r) => setSelectedRide(r)}
            onStartChat={handleStartChat}
            onOpenRegisterRide={() => {
              if (!currentUser) openAuthModal('register');
              else setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'shops' && (
          <ShopsPage
            setActiveTab={handleTabChange}
            onOpenProductDetail={(p) => setSelectedProduct(p)}
            onStartChat={handleStartChat}
            onRequireAuth={() => openAuthModal('register')}
          />
        )}

        {activeTab === 'payscrow' && (
          <PayScrowDetailsPage setActiveTab={handleTabChange} />
        )}

        {activeTab === 'about' && (
          <AboutPage />
        )}

        {activeTab === 'our_story' && (
          <OurStoryPage setActiveTab={handleTabChange} />
        )}

        {activeTab === 'contact' && (
          <ContactPage />
        )}

        {activeTab === 'how_it_works' && (
          <HowItWorksPage setActiveTab={handleTabChange} />
        )}

        {activeTab === 'cpanel_deploy' && (
          <CPanelDeploymentPage />
        )}

        {activeTab === 'help' && (
          <LegalPolicyPage initialTab="help" setActiveTab={handleTabChange} />
        )}

        {activeTab === 'legal_terms' && (
          <LegalPolicyPage initialTab="terms" setActiveTab={handleTabChange} />
        )}

        {activeTab === 'legal_privacy' && (
          <LegalPolicyPage initialTab="privacy" setActiveTab={handleTabChange} />
        )}

        {activeTab === 'legal_prohibited' && (
          <LegalPolicyPage initialTab="prohibited" setActiveTab={handleTabChange} />
        )}

        {activeTab === 'dashboard' && (
          <UserDashboardPage
            onOpenAdmin={() => handleTabChange('admin')}
            onOpenAuth={openAuthModal}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardPage onBackHome={() => handleTabChange('home')} />
        )}
      </main>

      {/* Corporate Footer */}
      <Footer
        setActiveTab={handleTabChange}
        onOpenSupportGroup={() => setSupportGroupOpen(true)}
        onOpenMessages={() => {
          if (!currentUser) openAuthModal('login');
          else setActiveTab('dashboard');
        }}
        onInstallApp={handleDirectInstallApp}
      />

      {/* Floating WhatsApp Support Widget */}
      {activeTab !== 'admin' && <FloatingSupportWidget />}

      {/* Global Modals */}
      <DirectInstallModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        onBackToWebsite={() => handleTabChange('home')}
      />

      <CartCheckoutModal
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onOpenAuth={(mode) => { setCartOpen(false); openAuthModal(mode || 'login'); }}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
      />

      <SupportGroupModal
        isOpen={supportGroupOpen}
        onClose={() => setSupportGroupOpen(false)}
        onOpenAuth={() => { setSupportGroupOpen(false); openAuthModal('login'); }}
      />

      <DirectChatModal
        isOpen={!!chatTarget}
        targetUser={chatTarget}
        itemContext={chatItemContext}
        onClose={() => { setChatTarget(null); setChatItemContext(null); }}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <DirectEmailModal
        isOpen={!!emailTarget}
        targetInfo={emailTarget}
        onClose={() => setEmailTarget(null)}
        onOpenAuth={() => openAuthModal('register')}
      />

      {/* Detail Modals */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onStartChat={handleStartChat}
        onStartEmail={handleStartEmail}
        onRequireAuth={() => openAuthModal('register')}
      />

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onStartChat={handleStartChat}
        onStartEmail={handleStartEmail}
        onRequireAuth={() => openAuthModal('register')}
      />

      <StayDetailModal
        stay={selectedStay}
        onClose={() => setSelectedStay(null)}
        onStartChat={handleStartChat}
        onStartEmail={handleStartEmail}
        onRequireAuth={() => openAuthModal('register')}
      />

      <RealEstateDetailModal
        listing={selectedRealEstate}
        onClose={() => setSelectedRealEstate(null)}
        onStartChat={handleStartChat}
        onStartEmail={handleStartEmail}
        onRequireAuth={() => openAuthModal('register')}
      />

      <RideDetailModal
        ride={selectedRide}
        onClose={() => setSelectedRide(null)}
        onStartChat={handleStartChat}
        onRequireAuth={() => openAuthModal('register')}
      />

    </div>
  );
};

export default function App() {
  return (
    <MarketplaceProvider>
      <MainApp />
    </MarketplaceProvider>
  );
}
