import React from 'react';
import { motion } from 'motion/react';
import { Download, Headphones, Sparkles, Upload } from 'lucide-react';
import { formatPrice, getCoinLogo, usePool } from '../context/PoolContext';
import { BitcoinBanner } from './BitcoinBanner';
import { Card3D } from './Card3D';

interface HomeViewProps {
  onOpenWalletAction: (mode: 'deposit' | 'withdraw') => void;
  onOpenServices: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onOpenWalletAction,
  onOpenServices,
}) => {
  const { state, setActiveTab, setSelectedPairSymbol } = usePool();

  const topThree = state.markets.slice(0, 3);

  const openPairTrade = (symbol: string) => {
    setSelectedPairSymbol(symbol);
    setActiveTab('trade');
  };

  const quickActions = [
    {
      label: 'DEPOSIT',
      icon: Download,
      accent: true,
      onClick: () => onOpenWalletAction('deposit'),
    },
    {
      label: 'WITHDRAW',
      icon: Upload,
      accent: false,
      onClick: () => onOpenWalletAction('withdraw'),
    },
    {
      label: 'STAKING',
      icon: Sparkles,
      accent: false,
      onClick: () => setActiveTab('features'),
    },
    {
      label: 'SERVICES',
      icon: Headphones,
      accent: false,
      onClick: onOpenServices,
    },
  ];

  return (
    <div className="space-y-4 px-4 pb-6 pt-2">
      {/* 3D WebGL Bitcoin Hero Banner Carousel */}
      <BitcoinBanner />

      {/* 4 3D Tactile Circular Action Medallions */}
      <div className="grid grid-cols-4 gap-2 py-2">
        {quickActions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <motion.button
              key={act.label}
              type="button"
              onClick={act.onClick}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.05 }}
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              className="flex flex-col items-center gap-2 py-1 text-center group cursor-pointer"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all ${
                  act.accent
                    ? 'border-[#F0B90B]/55 bg-gradient-to-b from-[#2B220B] to-[#181A20] text-[#F0B90B] shadow-[0_10px_22px_-8px_rgba(240,185,11,0.55),inset_0_1px_0_rgba(252,213,53,0.3)]'
                    : 'border-[#2B3139] bg-gradient-to-b from-[#1E2329] to-[#181A20] text-[#EAECEF] shadow-[0_10px_20px_-10px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] group-hover:border-[#F0B90B]/55 group-hover:text-[#F0B90B]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-[11px] font-semibold tracking-wide text-[#EAECEF]/90 group-hover:text-[#F0B90B] transition-colors">
                {act.label}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Top 3 Market Strip 3D Card */}
      <Card3D className="px-4 py-3.5" delay={0.08}>
        <div className="grid grid-cols-3 gap-2">
          {topThree.map((pair, idx) => {
            const isPositive = pair.change24h >= 0;
            return (
              <motion.button
                key={pair.symbol}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openPairTrade(pair.symbol)}
                className={`flex flex-col cursor-pointer ${
                  idx === 0
                    ? 'items-start text-left'
                    : idx === 1
                    ? 'items-center text-center'
                    : 'items-end text-right'
                }`}
              >
                <span className="text-[11px] font-medium text-[#848E9C]">
                  {pair.symbol}
                </span>
                <span className="mt-1 font-mono text-sm sm:text-base font-bold text-[#EAECEF] tabular-nums">
                  {formatPrice(pair.lastPrice)}
                </span>
                <span
                  className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                    isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {pair.change24h.toFixed(2)}%
                </span>
              </motion.button>
            );
          })}
        </div>
      </Card3D>

      {/* Market Pairs 3D Card */}
      <Card3D className="px-4 py-3" delay={0.14} tiltMax={3}>
        <div className="grid grid-cols-12 items-center pb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#848E9C] border-b border-[#2B3139]">
          <div className="col-span-5">NAME</div>
          <div className="col-span-4 text-right">LAST PRICE</div>
          <div className="col-span-3 text-right">24H CHG%</div>
        </div>

        <div className="divide-y divide-[#2B3139]/70">
          {state.markets.map((pair, idx) => {
            const isPositive = pair.change24h >= 0;
            const logo = getCoinLogo(pair.base, pair.color);
            return (
              <motion.button
                key={pair.symbol}
                type="button"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.025, 0.2) }}
                whileHover={{ x: 2, backgroundColor: 'rgba(240, 185, 11, 0.04)' }}
                whileTap={{ scale: 0.99 }}
                onClick={() => openPairTrade(pair.symbol)}
                className="grid w-full grid-cols-12 items-center rounded-lg px-1 py-3 text-left transition-colors cursor-pointer"
              >
                <div className="col-span-5 flex items-center gap-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-[0_4px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]"
                    style={{ backgroundColor: logo.bg }}
                  >
                    {logo.label}
                  </span>
                  <span className="text-sm font-semibold text-[#EAECEF]">
                    {pair.symbol}
                  </span>
                </div>

                <div className="col-span-4 text-right font-mono text-sm font-semibold text-[#EAECEF] tabular-nums">
                  {formatPrice(pair.lastPrice)}
                </div>

                <div className="col-span-3 flex justify-end">
                  <span
                    className={`rounded-md px-2 py-1 font-mono text-xs font-bold tabular-nums ${
                      isPositive
                        ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                        : 'bg-[#F6465D]/15 text-[#F6465D]'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {pair.change24h.toFixed(2)}%
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </Card3D>
    </div>
  );
};
