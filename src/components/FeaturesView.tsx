import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Cpu,
  FileText,
  Headphones,
  Layers,
  Menu,
  Pickaxe,
  Plus,
  Power,
  X,
} from 'lucide-react';
import { formatPrice, usePool } from '../context/PoolContext';
import { StakingPlan } from '../types/pool';
import { Card3D } from './Card3D';

type FeatureDrawer = null | 'miners' | 'contract' | 'mine' | 'staking' | 'services';

export const FeaturesView: React.FC = () => {
  const {
    state,
    activeUser,
    selectedPairSymbol,
    setSelectedPairSymbol,
    setActiveTab,
    startStaking,
    addRig,
    toggleRig,
    notify,
  } = usePool();

  const pair =
    state.markets.find((m) => m.symbol === selectedPairSymbol) || state.markets[0];

  const [tf, setTf] = useState<'1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1D'>('1D');
  const [pairDrop, setPairDrop] = useState(false);
  const [orderTab, setOrderTab] = useState<'open' | 'history'>('open');
  const [drawer, setDrawer] = useState<FeatureDrawer>(null);

  // Staking modal form
  const [stakePlan, setStakePlan] = useState<StakingPlan | null>(null);
  const [stakeAmount, setStakeAmount] = useState('500');

  // Add rig form
  const [rigName, setRigName] = useState('');
  const [rigHashrate, setRigHashrate] = useState(234);

  // Deterministic candlestick series
  const candles = useMemo(() => {
    const base = pair.lastPrice;
    const isDown = pair.change24h < 0;
    const count = 26;
    const list: { o: number; c: number; h: number; l: number }[] = [];
    let prev = isDown ? base * 1.045 : base * 0.96;

    for (let i = 0; i < count; i++) {
      const wave = Math.sin(i * 1.15 + tf.length) * 0.004;
      const drift = isDown ? -0.0018 : 0.0016;
      const close = prev * (1 + drift + wave);
      const high = Math.max(prev, close) * (1 + Math.abs(Math.cos(i)) * 0.0025);
      const low = Math.min(prev, close) * (1 - Math.abs(Math.sin(i)) * 0.0025);
      list.push({ o: prev, c: close, h: high, l: low });
      prev = close;
    }
    return list;
  }, [pair.lastPrice, pair.change24h, tf]);

  const minLow = Math.min(...candles.map((c) => c.l));
  const maxHigh = Math.max(...candles.map((c) => c.h));

  const userOrders = state.trades.filter((t) => t.userId === activeUser?.id);
  const openOrders = userOrders.filter((t) => t.status === 'open');
  const historyOrders = userOrders.filter((t) => t.status !== 'open');
  const userRigs = state.rigs.filter((r) => r.userId === activeUser?.id);

  const isPositive = pair.change24h >= 0;

  const featureTiles = [
    { label: 'Miners', icon: Cpu, onClick: () => setDrawer('miners') },
    { label: 'Contract', icon: FileText, onClick: () => setDrawer('contract') },
    { label: 'Mine', icon: Pickaxe, onClick: () => setDrawer('mine') },
    { label: 'Staking', icon: Layers, onClick: () => setDrawer('staking') },
    { label: 'Services', icon: Headphones, onClick: () => setDrawer('services') },
    { label: 'Trade', icon: Cpu, onClick: () => setActiveTab('trade') },
  ];

  return (
    <div className="px-4 pb-6 pt-3 space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Back to Home"
          onClick={() => setActiveTab('home')}
          className="p-1 text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-sm font-bold tracking-wider text-[#EAECEF]">
          FEATURES
        </h1>
        <span className="w-6" />
      </div>

      {/* Pair & Big Price Header */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setPairDrop((v) => !v)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#EAECEF] cursor-pointer"
        >
          <Menu className="h-3.5 w-3.5 text-[#F0B90B]" />
          <span>{pair.symbol}</span>
          <span className={isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>
            {isPositive ? '+' : ''}
            {pair.change24h.toFixed(2)}%
          </span>
        </button>

        <AnimatePresence>
          {pairDrop && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute left-0 top-7 z-30 w-56 max-h-60 overflow-y-auto rounded-xl border border-[#2B3139] bg-[#181A20] p-1.5 shadow-2xl"
            >
              {state.markets.map((m) => (
                <button
                  key={m.symbol}
                  type="button"
                  onClick={() => {
                    setSelectedPairSymbol(m.symbol);
                    setPairDrop(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs hover:bg-[#1E2329] cursor-pointer"
                >
                  <span className="text-[#EAECEF]">{m.symbol}</span>
                  <span className="font-mono text-[#848E9C]">{formatPrice(m.lastPrice)}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-1 flex items-baseline gap-2">
          <span
            className={`font-mono text-2xl font-bold tabular-nums ${
              isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
            }`}
          >
            {formatPrice(pair.lastPrice)}
          </span>
          <span
            className={`font-mono text-xs tabular-nums ${
              isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
            }`}
          >
            {isPositive ? '+' : ''}
            {pair.change24h.toFixed(2)}%
          </span>
        </div>

        {/* 24H LOW / HIGH / VOLUME */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
          <div>
            <p className="text-[#848E9C]">24H LOW</p>
            <p className="mt-0.5 font-mono font-semibold text-[#EAECEF] tabular-nums">
              {formatPrice(pair.low24h)}
            </p>
          </div>
          <div>
            <p className="text-[#848E9C]">24H HIGH</p>
            <p className="mt-0.5 font-mono font-semibold text-[#EAECEF] tabular-nums">
              {formatPrice(pair.high24h)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[#848E9C]">24H VOLUME</p>
            <p className="mt-0.5 font-mono font-semibold text-[#EAECEF] tabular-nums">
              {pair.volume24h}
            </p>
          </div>
        </div>
      </div>

      {/* Timeframe Buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {(['1m', '5m', '15m', '30m', '1h', '4h', '1D'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTf(t)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
              tf === t
                ? 'bg-[#F0B90B] text-[#0B0E11] font-bold shadow-[0_4px_12px_-3px_rgba(240,185,11,0.5)]'
                : 'text-[#848E9C] hover:text-[#EAECEF]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Candlestick SVG Chart inside 3D Card */}
      <Card3D className="p-3" tiltMax={2.5}>
        <svg viewBox="0 0 360 130" className="h-36 w-full">
          {/* Subtle grid lines + Binance gold price guideline */}
          <line x1="10" x2="350" y1="35" y2="35" stroke="#2B3139" strokeDasharray="3 3" strokeWidth="0.7" />
          <line x1="10" x2="350" y1="68" y2="68" stroke="#F0B90B" strokeOpacity="0.28" strokeDasharray="4 4" strokeWidth="0.9" />
          <line x1="10" x2="350" y1="100" y2="100" stroke="#2B3139" strokeDasharray="3 3" strokeWidth="0.7" />
          {candles.map((c, idx) => {
            const x = 14 + idx * 13;
            const scaleY = (v: number) =>
              118 - ((v - minLow) / Math.max(0.0001, maxHigh - minLow)) * 106;
            const yHigh = scaleY(c.h);
            const yLow = scaleY(c.l);
            const yOpen = scaleY(c.o);
            const yClose = scaleY(c.c);
            const bull = c.c >= c.o;
            const color = bull ? '#0ECB81' : '#F6465D';
            const bodyY = Math.min(yOpen, yClose);
            const bodyH = Math.max(3, Math.abs(yClose - yOpen));
            return (
              <motion.g
                key={`${tf}-${idx}`}
                initial={{ opacity: 0, scaleY: 0.4 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{ duration: 0.28, delay: idx * 0.012 }}
                style={{ transformOrigin: `${x}px ${bodyY + bodyH / 2}px` }}
              >
                <line x1={x} x2={x} y1={yHigh} y2={yLow} stroke={color} strokeWidth="1.2" />
                <rect x={x - 3} y={bodyY} width="6" height={bodyH} fill={color} rx="1" />
              </motion.g>
            );
          })}
        </svg>
      </Card3D>

      {/* 2x3 3D Tactile Feature Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {featureTiles.map((tile, idx) => {
          const Icon = tile.icon;
          return (
            <motion.button
              key={tile.label}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.04 }}
              whileHover={{ y: -3, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={tile.onClick}
              className="bn-3d-card flex flex-col items-center justify-center gap-1.5 rounded-xl py-3.5 text-[#EAECEF] hover:border-[#F0B90B]/55 cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0B90B]/12 border border-[#F0B90B]/25">
                <Icon className="h-4 w-4 text-[#F0B90B]" />
              </span>
              <span className="text-xs font-semibold">{tile.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Open Orders / History */}
      <Card3D className="p-4" tiltMax={2}>
        <div className="flex items-center gap-5 border-b border-[#2B3139] pb-2.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setOrderTab('open')}
            className={`cursor-pointer ${
              orderTab === 'open' ? 'text-[#F0B90B]' : 'text-[#848E9C] hover:text-[#EAECEF]'
            }`}
          >
            OPEN ORDERS
          </button>
          <button
            type="button"
            onClick={() => setOrderTab('history')}
            className={`cursor-pointer ${
              orderTab === 'history' ? 'text-[#F0B90B]' : 'text-[#848E9C] hover:text-[#EAECEF]'
            }`}
          >
            HISTORY
          </button>
        </div>

        <div className="mt-2 divide-y divide-[#2B3139]/70 text-xs">
          {(orderTab === 'open' ? openOrders : historyOrders).length === 0 ? (
            <p className="py-4 text-center text-[#848E9C]">No records</p>
          ) : (
            (orderTab === 'open' ? openOrders : historyOrders).map((o) => (
              <div
                key={o.id}
                className="grid grid-cols-12 items-center py-2.5 font-mono tabular-nums"
              >
                <span
                  className={`col-span-3 font-semibold uppercase ${
                    o.side === 'buy' ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                  }`}
                >
                  {o.side}
                </span>
                <span className="col-span-4 text-[#EAECEF]">{o.pair}</span>
                <span className="col-span-3 text-right text-[#848E9C]">{o.price}</span>
                <span className="col-span-2 text-right text-[#EAECEF]">{o.amountBase}</span>
              </div>
            ))
          )}
        </div>
      </Card3D>

      {/* Feature Drawers */}
      <AnimatePresence>
        {drawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/82 p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-[#2B3139] bg-[#181A20] p-5 max-h-[85vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
                <h3 className="font-display text-base font-bold uppercase text-[#EAECEF]">
                  {drawer}
                </h3>
                <button
                  type="button"
                  onClick={() => setDrawer(null)}
                  className="p-1 text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* MINERS DRAWER */}
              {drawer === 'miners' && (
                <div className="mt-4 space-y-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!rigName.trim()) return;
                      addRig(rigName, `${rigHashrate} TH/s ASIC`, rigHashrate);
                      setRigName('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      required
                      value={rigName}
                      onChange={(e) => setRigName(e.target.value)}
                      placeholder="Rig name (e.g. S21-03)"
                      className="flex-1 rounded-lg border border-[#2B3139] bg-[#0B0E11] px-3 py-2 text-xs text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                    />
                    <input
                      type="number"
                      min={10}
                      value={rigHashrate}
                      onChange={(e) => setRigHashrate(Number(e.target.value) || 100)}
                      className="w-20 rounded-lg border border-[#2B3139] bg-[#0B0E11] px-2 py-2 font-mono text-xs text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="bn-3d-btn rounded-lg bg-[#F0B90B] px-3 py-2 text-xs font-bold text-[#0B0E11] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </form>

                  <div className="divide-y divide-[#2B3139]">
                    {userRigs.map((r) => (
                      <div key={r.id} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <p className="font-semibold text-[#EAECEF]">{r.name}</p>
                          <p className="font-mono text-[#848E9C]">
                            {r.model} · {r.dailyBtc} BTC/d
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleRig(r.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                            r.status === 'online'
                              ? 'bg-[#0ECB81]/20 text-[#0ECB81]'
                              : 'bg-[#1E2329] text-[#848E9C]'
                          }`}
                        >
                          <Power className="h-3 w-3" />
                          <span>{r.status}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CONTRACT / MINE / STAKING DRAWERS */}
              {(drawer === 'contract' || drawer === 'mine' || drawer === 'staking') && (
                <div className="mt-4 space-y-3">
                  {state.plans
                    .filter((p) => p.active)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-[#EAECEF]">{p.name}</p>
                            <p className="text-[11px] text-[#848E9C]">
                              {p.durationDays} Days · {p.hashrateEquivalent}
                            </p>
                          </div>
                          <span className="font-mono text-base font-bold text-[#0ECB81]">
                            +{p.dailyYieldPercent}%/d
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="font-mono text-[#848E9C]">
                            Min ${p.minAmountUsdt} USDT
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setStakePlan(p);
                              setStakeAmount(String(p.minAmountUsdt));
                            }}
                            className="bn-3d-btn rounded-lg bg-[#F0B90B] px-3 py-1.5 font-bold text-[#0B0E11] cursor-pointer"
                          >
                            Subscribe
                          </button>
                        </div>
                      </div>
                    ))}

                  {stakePlan && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const res = startStaking(stakePlan.id, Number(stakeAmount) || 0);
                        if (!res.ok && res.error) notify(res.error, 'error');
                        else {
                          setStakePlan(null);
                          setDrawer(null);
                        }
                      }}
                      className="rounded-xl border border-[#F0B90B]/50 bg-[#0B0E11] p-4 space-y-3"
                    >
                      <p className="text-xs font-semibold text-[#EAECEF]">
                        Confirm {stakePlan.name}
                      </p>
                      <input
                        type="number"
                        required
                        min={stakePlan.minAmountUsdt}
                        value={stakeAmount}
                        onChange={(e) => setStakeAmount(e.target.value)}
                        className="w-full rounded-lg border border-[#2B3139] bg-[#181A20] px-3 py-2 font-mono text-sm text-[#EAECEF]"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#0ECB81] py-2 text-xs font-bold text-[#0B0E11] cursor-pointer"
                      >
                        Activate Contract
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* SERVICES DRAWER */}
              {drawer === 'services' && (
                <div className="mt-4 space-y-3 text-xs text-[#EAECEF]">
                  <p className="text-[#848E9C]">24/7 USA Mining & OTC Support Desk:</p>
                  <div className="rounded-xl border border-[#F0B90B]/40 bg-[#0B0E11] p-3.5 space-y-2">
                    <div className="font-mono space-y-1">
                      <p>Email: {state.settings.supportEmail}</p>
                      <p className="text-[#F0B90B]">
                        Telegram: {state.settings.supportTelegram}
                      </p>
                    </div>
                    <a
                      href={`https://t.me/${state.settings.supportTelegram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bn-3d-btn block w-full rounded-lg bg-[#F0B90B] py-2 text-center font-bold text-[#0B0E11]"
                    >
                      Open Telegram Support
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawer(null);
                      setActiveTab('account');
                    }}
                    className="w-full rounded-xl bg-[#0ECB81] py-2.5 font-bold text-[#0B0E11] cursor-pointer"
                  >
                    Submit Support Ticket / Verifications
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
