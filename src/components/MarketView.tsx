import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { formatPrice, getCoinLogo, usePool } from '../context/PoolContext';
import { Card3D } from './Card3D';

export const MarketView: React.FC = () => {
  const { state, setSelectedPairSymbol, setActiveTab } = usePool();
  const [query, setQuery] = useState('');

  const filtered = state.markets.filter((m) => {
    const q = query.trim().toLowerCase();
    return !q || m.symbol.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
  });

  return (
    <div className="px-4 pb-6 pt-3 space-y-4">
      {/* Top Header */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <p className="text-sm font-semibold text-[#EAECEF]">Market</p>
        <p className="text-[10px] font-semibold tracking-wider text-[#F0B90B] uppercase">
          BINANCE SPOT FEED · USA
        </p>
      </motion.div>

      {/* Title & Live Status */}
      <div>
        <h1 className="font-display text-2xl font-bold text-[#EAECEF]">Markets</h1>
        <p className="mt-0.5 text-xs text-[#848E9C]">
          Live cryptocurrency prices · real-time institutional feed
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#848E9C]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Currency"
          className="w-full rounded-xl border border-[#2B3139] bg-[#181A20] py-2.5 pl-10 pr-4 text-sm text-[#EAECEF] placeholder:text-[#5E6673] focus:border-[#F0B90B] focus:outline-none shadow-[inset_0_2px_6px_rgba(0,0,0,0.35)]"
        />
      </div>

      {/* 3D Market List */}
      <Card3D className="px-4 py-2" tiltMax={3}>
        <div className="grid grid-cols-12 items-center border-b border-[#2B3139] pb-2.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#848E9C]">
          <div className="col-span-5">NAME</div>
          <div className="col-span-4 text-right">LAST PRICE</div>
          <div className="col-span-3 text-right">24H CHG%</div>
        </div>

        <div className="divide-y divide-[#2B3139]/70">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#848E9C]">
              No matching currencies.
            </p>
          ) : (
            filtered.map((pair, idx) => {
              const isPos = pair.change24h >= 0;
              const logo = getCoinLogo(pair.base, pair.color);
              return (
                <motion.button
                  key={pair.symbol}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(idx * 0.025, 0.22) }}
                  whileHover={{ x: 2, backgroundColor: 'rgba(240, 185, 11, 0.04)' }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => {
                    setSelectedPairSymbol(pair.symbol);
                    setActiveTab('trade');
                  }}
                  className="grid w-full grid-cols-12 items-center rounded-lg px-1 py-3 text-left transition-colors cursor-pointer"
                >
                  <div className="col-span-5 flex items-center gap-3">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-[0_4px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]"
                      style={{ backgroundColor: logo.bg }}
                    >
                      {logo.label}
                    </span>
                    <div>
                      <span className="text-sm font-semibold text-[#EAECEF]">
                        {pair.symbol}
                      </span>
                      <div className="mt-0.5 h-1 w-10 overflow-hidden rounded-full bg-[#0B0E11]">
                        <div
                          className={`h-full rounded-full ${
                            isPos ? 'bg-[#0ECB81]' : 'bg-[#F6465D]'
                          }`}
                          style={{
                            width: `${Math.min(100, Math.max(20, Math.abs(pair.change24h) * 18))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-4 text-right font-mono text-sm font-semibold text-[#EAECEF] tabular-nums">
                    {formatPrice(pair.lastPrice)}
                  </div>

                  <div className="col-span-3 flex justify-end">
                    <span
                      className={`rounded-md px-2 py-1 font-mono text-xs font-bold tabular-nums ${
                        isPos
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                          : 'bg-[#F6465D]/15 text-[#F6465D]'
                      }`}
                    >
                      {isPos ? '+' : ''}
                      {pair.change24h.toFixed(2)}%
                    </span>
                  </div>
                </motion.button>
              );
            })
          )}
        </div>
      </Card3D>

      <p className="text-center text-xs text-[#848E9C]">Live Spot Liquidity · 24/7 Feed</p>
    </div>
  );
};
