import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BarChart2, Menu, Minus, Plus } from 'lucide-react';
import { formatPrice, usePool } from '../context/PoolContext';
import { Card3D } from './Card3D';

const TIMED_TIERS = [
  { label: '1 min · 30%', pct: 30, seconds: 60 },
  { label: '2 min · 40%', pct: 40, seconds: 120 },
  { label: '3 min · 50%', pct: 50, seconds: 180 },
  { label: '3.5 min · 60%', pct: 60, seconds: 210 },
];

export const TradeView: React.FC = () => {
  const {
    state,
    activeUser,
    selectedPairSymbol,
    setSelectedPairSymbol,
    setActiveTab,
    executeOrder,
    settleTradeOrder,
    notify,
  } = usePool();

  const pair =
    state.markets.find((m) => m.symbol === selectedPairSymbol) || state.markets[0];

  const [pairMenuOpen, setPairMenuOpen] = useState(false);
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [limitPrice, setLimitPrice] = useState<number>(Math.round(pair.lastPrice));
  const [quantity, setQuantity] = useState<number>(0);
  const [manualAmountStr, setManualAmountStr] = useState<string>('');
  const [selectedTierIdx, setSelectedTierIdx] = useState<number | null>(0);
  const [orderTab, setOrderTab] = useState<'open' | 'history'>('open');

  useEffect(() => {
    setLimitPrice(
      pair.lastPrice >= 100
        ? Math.round(pair.lastPrice)
        : Number(pair.lastPrice.toFixed(4))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pair.symbol]);

  const availableUsdt = activeUser?.balances.USDT || 0;
  const selectedTier = selectedTierIdx !== null ? TIMED_TIERS[selectedTierIdx] : null;

  // Amount priority: manualAmountStr -> quantity * limitPrice -> selectedTier %
  const computedAmountUsdt = useMemo(() => {
    if (manualAmountStr.trim() !== '') {
      const parsed = Number(manualAmountStr);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
    if (quantity > 0) return quantity * limitPrice;
    if (selectedTier) return (availableUsdt * selectedTier.pct) / 100;
    return 0;
  }, [manualAmountStr, quantity, limitPrice, selectedTier, availableUsdt]);

  const orderBook = useMemo(() => {
    const p = pair.lastPrice;
    const step = p >= 1000 ? 0.32 : p >= 10 ? 0.02 : 0.0005;
    const asks = [4, 3, 2, 1, 0].map((i) => ({
      price: p + (i + 1) * step + i * step * 0.4,
      amount: i === 0 ? 7.456 : i === 2 || i === 4 ? 0.14 : i === 3 ? 0.084 : 0.0,
      depthPct: i === 0 ? 92 : i === 2 ? 48 : i === 3 ? 34 : i === 4 ? 56 : 16,
    }));
    const bids = [0, 1, 2, 3, 4].map((i) => ({
      price: p - i * step,
      amount: i === 0 ? 0.349 : i === 3 ? 0.017 : i === 4 ? 0.022 : 0.0,
      depthPct: i === 0 ? 84 : i === 4 ? 45 : i === 3 ? 32 : 14,
    }));
    return { asks, bids };
  }, [pair.lastPrice]);

  const userOrders = state.trades.filter((t) => t.userId === activeUser?.id);
  const openOrders = userOrders.filter((t) => t.status === 'open');
  const historyOrders = userOrders.filter((t) => t.status !== 'open');

  const priceStep = pair.lastPrice >= 1000 ? 10 : pair.lastPrice >= 10 ? 0.5 : 0.01;

  const handlePlaceOrder = () => {
    if (!activeUser) {
      notify('Please sign in first', 'error');
      setActiveTab('account');
      return;
    }

    const isTimed = selectedTier !== null && quantity === 0;
    const res = executeOrder({
      pairSymbol: pair.symbol,
      side,
      orderType: isTimed ? 'timed' : 'spot',
      limitPrice,
      quantity:
        quantity > 0
          ? quantity
          : Number((computedAmountUsdt / Math.max(0.0001, limitPrice || pair.lastPrice)).toFixed(5)),
      durationLabel: isTimed ? selectedTier?.label : undefined,
      yieldPercent: isTimed ? selectedTier?.pct : undefined,
      amountUsdtOverride: computedAmountUsdt,
    });

    if (!res.ok && res.error) {
      notify(res.error, 'error');
    } else {
      setQuantity(0);
      setManualAmountStr('');
    }
  };

  return (
    <div className="px-4 pb-6 pt-3 space-y-4">
      {/* Top Spot Header */}
      <div className="relative flex items-center justify-between border-b border-[#2B3139] pb-3">
        <button
          type="button"
          onClick={() => setPairMenuOpen((v) => !v)}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#EAECEF] cursor-pointer"
        >
          <Menu className="h-4 w-4 text-[#F0B90B]" />
          <span>SPOT</span>
        </button>

        <button
          type="button"
          onClick={() => setPairMenuOpen((v) => !v)}
          className="flex items-center gap-1.5 text-sm font-semibold text-[#EAECEF] cursor-pointer"
        >
          <span>{pair.symbol}</span>
          <span
            className={`font-mono text-xs font-semibold ${
              pair.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
            }`}
          >
            {pair.change24h >= 0 ? '+' : ''}
            {pair.change24h.toFixed(2)}%
          </span>
        </button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          aria-label="Open Chart View"
          onClick={() => setActiveTab('features')}
          className="p-1.5 text-[#848E9C] hover:text-[#F0B90B] cursor-pointer"
        >
          <BarChart2 className="h-5 w-5" />
        </motion.button>

        <AnimatePresence>
          {pairMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute left-0 right-0 top-10 z-30 max-h-64 overflow-y-auto rounded-xl border border-[#2B3139] bg-[#181A20] p-2 shadow-2xl"
            >
              {state.markets.map((m) => (
                <button
                  key={m.symbol}
                  type="button"
                  onClick={() => {
                    setSelectedPairSymbol(m.symbol);
                    setPairMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs hover:bg-[#1E2329] cursor-pointer"
                >
                  <span className="font-semibold text-[#EAECEF]">{m.symbol}</span>
                  <span className="font-mono text-[#848E9C]">{formatPrice(m.lastPrice)}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Split: Order Entry (Left) + 3D Order Book (Right) */}
      <div className="grid grid-cols-12 gap-3">
        {/* Left Order Column */}
        <div className="col-span-6 space-y-3">
          {/* Animated BUY / SELL Switch */}
          <div className="relative grid grid-cols-2 rounded-lg bg-[#181A20] p-0.5 border border-[#2B3139]">
            <button
              type="button"
              onClick={() => setSide('buy')}
              className={`relative z-10 rounded-md py-2 text-xs font-bold transition-colors cursor-pointer ${
                side === 'buy' ? 'text-[#0B0E11]' : 'text-[#848E9C] hover:text-[#EAECEF]'
              }`}
            >
              {side === 'buy' && (
                <motion.span
                  layoutId="tradeSidePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-md bg-[#0ECB81] shadow-[0_4px_12px_rgba(14,203,129,0.35)]"
                />
              )}
              BUY
            </button>
            <button
              type="button"
              onClick={() => setSide('sell')}
              className={`relative z-10 rounded-md py-2 text-xs font-bold transition-colors cursor-pointer ${
                side === 'sell' ? 'text-white' : 'text-[#848E9C] hover:text-[#EAECEF]'
              }`}
            >
              {side === 'sell' && (
                <motion.span
                  layoutId="tradeSidePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-md bg-[#F6465D] shadow-[0_4px_12px_rgba(246,70,93,0.35)]"
                />
              )}
              SELL
            </button>
          </div>

          {/* Limited Price Stepper */}
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#848E9C]">
              LIMITED PRICE
            </p>
            <div className="flex items-center justify-between rounded-lg border border-[#2B3139] bg-[#181A20] px-2 py-2">
              <button
                type="button"
                aria-label="Decrease limit price"
                onClick={() =>
                  setLimitPrice((p) => Number(Math.max(0, p - priceStep).toFixed(4)))
                }
                className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1E2329] text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                step="any"
                value={limitPrice}
                onChange={(e) => setLimitPrice(Number(e.target.value) || 0)}
                className="w-20 bg-transparent text-center font-mono text-sm font-bold text-[#EAECEF] focus:outline-none tabular-nums"
              />
              <button
                type="button"
                aria-label="Increase limit price"
                onClick={() => setLimitPrice((p) => Number((p + priceStep).toFixed(4)))}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1E2329] text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Quantity Stepper */}
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#848E9C]">
              QUANTITY ({pair.base})
            </p>
            <div className="flex items-center justify-between rounded-lg border border-[#2B3139] bg-[#181A20] px-2 py-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => {
                  setManualAmountStr('');
                  setQuantity((q) => Number(Math.max(0, q - 0.01).toFixed(4)));
                }}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1E2329] text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                step="any"
                min={0}
                value={quantity}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value) || 0);
                  setManualAmountStr('');
                  setQuantity(val);
                  if (val > 0) setSelectedTierIdx(null);
                }}
                className="w-20 bg-transparent text-center font-mono text-sm font-bold text-[#EAECEF] focus:outline-none tabular-nums"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => {
                  setManualAmountStr('');
                  setQuantity((q) => Number((q + 0.01).toFixed(4)));
                  setSelectedTierIdx(null);
                }}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1E2329] text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Manual Editable Amount (USDT) */}
          <div>
            <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#848E9C]">
              <span>AMOUNT (USDT)</span>
              <span className="text-[#F0B90B]">Editable</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#2B3139] bg-[#181A20] px-3 py-2 focus-within:border-[#F0B90B]">
              <input
                type="number"
                step="any"
                min={0}
                value={
                  manualAmountStr !== ''
                    ? manualAmountStr
                    : computedAmountUsdt > 0
                    ? computedAmountUsdt.toFixed(2)
                    : ''
                }
                onChange={(e) => {
                  setQuantity(0);
                  setManualAmountStr(e.target.value);
                }}
                placeholder="Enter USDT amount"
                className="w-full bg-transparent font-mono text-sm font-bold text-[#EAECEF] placeholder:text-[#5E6673] focus:outline-none tabular-nums"
              />
              <span className="ml-1.5 font-mono text-[11px] font-semibold text-[#848E9C]">
                USDT
              </span>
            </div>
          </div>

          {/* 4 Timed / Percentage Tiers (clicking never resets manual trade amount) */}
          <div className="grid grid-cols-2 gap-1.5">
            {TIMED_TIERS.map((tier, idx) => {
              const active = selectedTierIdx === idx && quantity === 0;
              return (
                <motion.button
                  key={tier.label}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setQuantity(0);
                    setSelectedTierIdx(idx);
                  }}
                  className={`rounded-lg py-2 px-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F0B90B] text-[#0B0E11] shadow-[0_6px_14px_-4px_rgba(240,185,11,0.45)]'
                      : 'border border-[#2B3139] bg-[#181A20] text-[#848E9C] hover:text-[#EAECEF] hover:border-[#F0B90B]/40'
                  }`}
                >
                  {tier.label}
                </motion.button>
              );
            })}
          </div>

          {/* Available & Live Price Line */}
          <p className="font-mono text-[10px] leading-tight text-[#848E9C] tabular-nums">
            AVAILABLE {availableUsdt.toFixed(2)} USDT · LIVE {formatPrice(pair.lastPrice)}
          </p>

          {/* 3D Primary CTA */}
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePlaceOrder}
            className={`w-full rounded-xl py-3 text-xs font-bold uppercase tracking-wide transition-all cursor-pointer ${
              side === 'buy'
                ? 'bg-[#0ECB81] text-[#0B0E11] shadow-[0_8px_20px_-6px_rgba(14,203,129,0.55),inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-[#10dc8c]'
                : 'bg-[#F6465D] text-white shadow-[0_8px_20px_-6px_rgba(246,70,93,0.55),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-[#ff546b]'
            }`}
          >
            {side === 'buy' ? `BUY ${pair.symbol}` : `SELL ${pair.symbol}`}
          </motion.button>
        </div>

        {/* Right 3D Order Book Column with Depth Bars */}
        <Card3D className="col-span-6 p-3 flex flex-col justify-between" tiltMax={3}>
          <div>
            <div className="flex items-center justify-between pb-2 text-[10px] font-semibold uppercase text-[#848E9C]">
              <span>PRICE (USDT)</span>
              <span>AMOUNT ({pair.base})</span>
            </div>

            {/* Asks with depth bars */}
            <div className="space-y-1 font-mono text-xs tabular-nums">
              {orderBook.asks.map((row, idx) => (
                <button
                  key={`ask-${idx}`}
                  type="button"
                  onClick={() => setLimitPrice(Number(row.price.toFixed(2)))}
                  className="relative flex w-full items-center justify-between overflow-hidden rounded px-1 py-0.5 hover:bg-white/[0.04] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 bg-[#F6465D]/14 transition-all duration-300"
                    style={{ width: `${row.depthPct}%` }}
                  />
                  <span className="relative z-10 text-[#F6465D]">{formatPrice(row.price)}</span>
                  <span className="relative z-10 text-[#EAECEF]">{row.amount.toFixed(3)}</span>
                </button>
              ))}
            </div>

            {/* Center Live Price */}
            <div
              className={`my-3 text-center font-mono text-sm font-bold tabular-nums ${
                pair.change24h >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
              }`}
            >
              {formatPrice(pair.lastPrice)}
            </div>

            {/* Bids with depth bars */}
            <div className="space-y-1 font-mono text-xs tabular-nums">
              {orderBook.bids.map((row, idx) => (
                <button
                  key={`bid-${idx}`}
                  type="button"
                  onClick={() => setLimitPrice(Number(row.price.toFixed(2)))}
                  className="relative flex w-full items-center justify-between overflow-hidden rounded px-1 py-0.5 hover:bg-white/[0.04] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 bg-[#0ECB81]/14 transition-all duration-300"
                    style={{ width: `${row.depthPct}%` }}
                  />
                  <span className="relative z-10 text-[#0ECB81]">{formatPrice(row.price)}</span>
                  <span className="relative z-10 text-[#EAECEF]">{row.amount.toFixed(3)}</span>
                </button>
              ))}
            </div>
          </div>
        </Card3D>
      </div>

      {/* Bottom Open Orders / History 3D Card */}
      <Card3D className="p-4" tiltMax={2.5}>
        <div className="flex items-center gap-5 border-b border-[#2B3139] pb-2.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setOrderTab('open')}
            className={`relative pb-1 cursor-pointer ${
              orderTab === 'open' ? 'text-[#F0B90B]' : 'text-[#848E9C] hover:text-[#EAECEF]'
            }`}
          >
            OPEN ORDERS ({openOrders.length})
            {orderTab === 'open' && (
              <motion.span
                layoutId="tradeOrderTabUnderline"
                className="absolute bottom-[-11px] left-0 right-0 h-[2px] rounded-full bg-[#F0B90B]"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOrderTab('history')}
            className={`relative pb-1 cursor-pointer ${
              orderTab === 'history' ? 'text-[#F0B90B]' : 'text-[#848E9C] hover:text-[#EAECEF]'
            }`}
          >
            HISTORY ({historyOrders.length})
            {orderTab === 'history' && (
              <motion.span
                layoutId="tradeOrderTabUnderline"
                className="absolute bottom-[-11px] left-0 right-0 h-[2px] rounded-full bg-[#F0B90B]"
              />
            )}
          </button>
        </div>

        <div className="mt-3 divide-y divide-[#2B3139]/70 text-xs">
          {(orderTab === 'open' ? openOrders : historyOrders).length === 0 ? (
            <p className="py-5 text-center text-[#848E9C]">No orders yet</p>
          ) : (
            (orderTab === 'open' ? openOrders : historyOrders).map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-2 py-2.5">
                <div>
                  <span
                    className={`font-bold uppercase ${
                      o.side === 'buy' ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                    }`}
                  >
                    {o.side}
                  </span>{' '}
                  <span className="font-semibold text-[#EAECEF]">{o.pair}</span>
                  <p className="font-mono text-[10px] text-[#848E9C]">
                    {o.durationLabel || 'Spot'} · ${o.totalUsdt.toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-2 font-mono tabular-nums">
                  {o.status === 'open' ? (
                    <button
                      type="button"
                      onClick={() => settleTradeOrder(o.id, 'won')}
                      className="rounded bg-[#0ECB81]/20 px-2.5 py-1 text-[11px] font-semibold text-[#0ECB81] hover:bg-[#0ECB81]/30 cursor-pointer"
                    >
                      Settle Now
                    </button>
                  ) : (
                    <span
                      className={`uppercase font-semibold ${
                        o.status === 'lost' ? 'text-[#F6465D]' : 'text-[#0ECB81]'
                      }`}
                    >
                      {o.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card3D>
    </div>
  );
};
