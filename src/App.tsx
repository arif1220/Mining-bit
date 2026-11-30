import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { UserCircle2 } from 'lucide-react';
import { PoolProvider, usePool } from './context/PoolContext';
import { HomeView } from './components/HomeView';
import { MarketView } from './components/MarketView';
import { TradeView } from './components/TradeView';
import { FeaturesView } from './components/FeaturesView';
import { WalletsView } from './components/WalletsView';
import { AccountView } from './components/AccountView';
import { BottomNav } from './components/BottomNav';
import { AdminConsole } from './components/AdminConsole';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ToastContainer';
import { PWAInstallButton } from './components/PWAInstallButton';
import { Ambient3DBackground } from './components/Ambient3DBackground';

const AppShell: React.FC = () => {
  const { state, activeTab, setActiveTab } = usePool();
  const [walletInitialAction, setWalletInitialAction] = useState<
    null | 'deposit' | 'withdraw'
  >(null);
  const [accountInitialModal, setAccountInitialModal] = useState<null | 'support'>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  if (activeTab === 'admin') {
    return (
      <div className="relative min-h-screen bg-[#0B0E11] text-[#EAECEF]">
        <Ambient3DBackground />
        <div className="relative z-10">
          <AdminConsole />
        </div>
        <ToastContainer />
      </div>
    );
  }

  const openWalletSection = (sec: 'deposit' | 'withdraw') => {
    setWalletInitialAction(sec);
    setActiveTab('wallets');
  };

  const openSupportModal = () => {
    setAccountInitialModal('support');
    setActiveTab('account');
  };

  return (
    <div className="relative min-h-screen bg-[#0B0E11] text-[#EAECEF]">
      <Ambient3DBackground />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-[540px] flex-col border-x border-[#2B3139]/75 bg-[#0B0E11]/55 shadow-[0_0_90px_-15px_rgba(240,185,11,0.16)]">
        {/* Top Bar on Home tab */}
        {activeTab === 'home' && (
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[#2B3139]/80 bg-[#181A20]/96 px-3 sm:px-4">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex min-w-0 flex-1 items-center gap-2 cursor-pointer group text-left"
            >
              {!logoFailed ? (
                <img
                  src="/src/assets/images/btc_pool_app_icon_1796075475066.jpg"
                  alt="Bitcoin Mining Pool App Icon"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 rounded-lg border border-[#F0B90B]/50 object-cover shadow-[0_4px_12px_rgba(240,185,11,0.28)] transition-transform duration-200 group-hover:scale-105"
                />
              ) : (
                <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg border border-[#F0B90B]/50 bg-[#1E2329] font-display text-sm font-bold text-[#F0B90B]">
                  ₿
                </span>
              )}
              <span className="min-w-0 truncate font-display text-[13px] sm:text-base font-bold tracking-wide text-[#EAECEF] uppercase">
                {state.settings.siteTitle}
              </span>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <PWAInstallButton variant="compact" />
              <button
                type="button"
                aria-label="Account Info & Admin Panel"
                onClick={() => {
                  setAccountInitialModal(null);
                  setActiveTab('account');
                }}
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#EAECEF] transition-colors hover:bg-[#1E2329] hover:text-[#F0B90B] cursor-pointer"
              >
                <UserCircle2 className="h-6 w-6 stroke-[1.7]" />
              </button>
            </div>
          </header>
        )}

        {/* Animated Viewport */}
        <main className="flex-1 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'home' && (
                <HomeView
                  onOpenWalletAction={openWalletSection}
                  onOpenServices={openSupportModal}
                />
              )}
              {activeTab === 'market' && <MarketView />}
              {activeTab === 'trade' && <TradeView />}
              {activeTab === 'features' && <FeaturesView />}
              {activeTab === 'wallets' && (
                <WalletsView
                  key={walletInitialAction || 'default'}
                  initialAction={walletInitialAction}
                />
              )}
              {activeTab === 'account' && (
                <AccountView
                  key={accountInitialModal || 'default'}
                  initialModal={accountInitialModal}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <BottomNav />
      </div>

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <PoolProvider>
        <AppShell />
      </PoolProvider>
    </ErrorBoundary>
  );
}
