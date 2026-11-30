import React from 'react';
import { motion } from 'motion/react';
import { Compass, Home, TrendingUp, Wallet, Zap } from 'lucide-react';
import { usePool } from '../context/PoolContext';
import { AppTab } from '../types/pool';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = usePool();

  const items: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'HOME', icon: <Home className="h-5 w-5" /> },
    { id: 'market', label: 'MARKET', icon: <TrendingUp className="h-5 w-5" /> },
    { id: 'trade', label: 'TRADE', icon: <Compass className="h-5 w-5" /> },
    { id: 'features', label: 'FEATURES', icon: <Zap className="h-5 w-5" /> },
    { id: 'wallets', label: 'WALLETS', icon: <Wallet className="h-5 w-5" /> },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky bottom-0 z-30 border-t border-[#2B3139] bg-[#181A20]/96"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex min-h-[44px] h-full flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive ? 'text-[#F0B90B]' : 'text-[#848E9C] hover:text-[#EAECEF]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bnBottomNavIndicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute top-0 h-[2.5px] w-10 rounded-b-full bg-[#F0B90B] shadow-[0_2px_10px_rgba(240,185,11,0.65)]"
                />
              )}
              <motion.span
                animate={{ y: isActive ? -1.5 : 0, scale: isActive ? 1.08 : 1 }}
                transition={{ duration: 0.18 }}
              >
                {item.icon}
              </motion.span>
              <span className="text-[10px] font-semibold tracking-wide">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
