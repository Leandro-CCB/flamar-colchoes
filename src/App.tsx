import React, { useEffect, useState } from 'react';
import { FlamarProvider, useFlamar } from './context/FlamarContext';
import { TopModeSwitcher } from './components/common/TopModeSwitcher';
import { StoreHeader } from './components/store/StoreHeader';
import { StoreHome } from './components/store/StoreHome';
import {
  ProductDetailModal,
  CartCheckoutDrawer,
  StoreFooter
} from './components/store/StoreModalsAndFooter';
import { LeadsterChatWidget } from './components/store/LeadsterChatWidget';
import { ErpLayout } from './components/erp/ErpLayout';
import { AdminLoginModal } from './components/common/AdminLoginModal';

const MainApp: React.FC = () => {
  const { environment, setEnvironment, currentUser, setErpSection } = useFlamar();
  const [storeSection, setStoreSection] = useState<'catalogo' | 'sobre' | 'localizacao' | 'blog'>('catalogo');
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const isErpPath = () => window.location.pathname.replace(/\/+$/, '') === '/erp';

  useEffect(() => {
    const syncRoute = () => {
      if (isErpPath()) {
        if (currentUser) {
          setEnvironment('erp');
          setLoginModalOpen(false);
        } else {
          setEnvironment('storefront');
          setLoginModalOpen(true);
        }
      } else if (environment === 'erp') {
        setEnvironment('storefront');
      }
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, [currentUser, setEnvironment]);

  useEffect(() => {
    if (environment === 'erp' && !currentUser) {
      setEnvironment('storefront');
      setLoginModalOpen(true);
    } else if (environment === 'erp' && currentUser && !isErpPath()) {
      window.history.pushState(null, '', '/erp');
    } else if (environment === 'storefront' && isErpPath() && !loginModalOpen && currentUser) {
      window.history.pushState(null, '', '/');
    }
  }, [environment, currentUser, loginModalOpen, setEnvironment]);

  const handleLoginSuccess = () => {
    setLoginModalOpen(false);
    setErpSection('inventory');
    setEnvironment('erp');
    if (!isErpPath()) {
      window.history.pushState(null, '', '/erp');
    }
  };

  const handleLoginClose = () => {
    setLoginModalOpen(false);
    setEnvironment('storefront');
    if (isErpPath()) {
      window.history.replaceState(null, '', '/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F4] text-[#231B18] font-sans">
      {/* Barra Superior Multi-Ambiente (Loja Virtual <-> ERP Administrativo) */}
      <TopModeSwitcher />

      {environment === 'erp' && currentUser ? (
        <ErpLayout />
      ) : isErpPath() ? (
        <div className="min-h-screen flex items-center justify-center bg-[#120A08] text-white p-6">
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-[#D4AF37] uppercase tracking-widest">Flamar Colchões — ERP</p>
            <p className="text-xs text-white/60">Autenticação necessária para acessar a área administrativa.</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <StoreHeader activeSection={storeSection} setActiveSection={setStoreSection} />
          <main className="flex-1">
            <StoreHome activeSection={storeSection} setActiveSection={setStoreSection} />
          </main>
          <StoreFooter />
        </div>
      )}

      {/* Modais Globais da Loja */}
      {!isErpPath() && <ProductDetailModal />}
      {!isErpPath() && <CartCheckoutDrawer />}

      {/* Consultor Virtual Proativo Leadster no Site */}
      {environment === 'storefront' && !isErpPath() && !loginModalOpen && <LeadsterChatWidget />}
      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={handleLoginClose}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default function App() {
  return (
    <FlamarProvider>
      <MainApp />
    </FlamarProvider>
  );
}
