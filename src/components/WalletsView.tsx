import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronRight, Copy, Download, ImagePlus, Upload, X } from 'lucide-react';
import { formatPrice, getCoinLogo, usePool } from '../context/PoolContext';
import { compressImageToDataUrl } from '../utils/imageUpload';
import { Card3D } from './Card3D';

interface WalletsViewProps {
  initialAction?: null | 'deposit' | 'withdraw';
}

export const WalletsView: React.FC<WalletsViewProps> = ({ initialAction = null }) => {
  const {
    state,
    activeUser,
    submitDeposit,
    submitWithdrawal,
    setActiveTab,
    notify,
  } = usePool();

  const [modal, setModal] = useState<null | 'deposit' | 'withdraw' | 'history'>(
    initialAction
  );
  const [selectedAsset, setSelectedAsset] = useState<'USDT' | 'BTC' | 'ETH'>('USDT');
  const [depAmount, setDepAmount] = useState('');
  const [depTxHash, setDepTxHash] = useState('');
  const [depScreenshot, setDepScreenshot] = useState<string>('');
  const [copiedAddr, setCopiedAddr] = useState(false);

  const [wdAddress, setWdAddress] = useState('');
  const [wdAmount, setWdAmount] = useState('');

  if (!activeUser) {
    return (
      <div className="px-4 py-12 text-center space-y-4">
        <p className="text-sm text-[#848E9C]">Please sign in to view your wallets.</p>
        <button
          type="button"
          onClick={() => setActiveTab('account')}
          className="bn-3d-btn rounded-xl bg-[#F0B90B] px-5 py-2.5 text-xs font-bold text-[#0B0E11] cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const btcM = state.markets.find((m) => m.base === 'BTC');
  const ethM = state.markets.find((m) => m.base === 'ETH');
  const bnbM = state.markets.find((m) => m.base === 'BNB');
  const solM = state.markets.find((m) => m.base === 'SOL');

  const btcPrice = btcM?.lastPrice || 58093.52;
  const ethPrice = ethM?.lastPrice || 1622.46;
  const bnbPrice = bnbM?.lastPrice || 546.08;
  const solPrice = solM?.lastPrice || 70.38;

  const totalUsd =
    activeUser.balances.USDT +
    activeUser.balances.BTC * btcPrice +
    activeUser.balances.ETH * ethPrice +
    activeUser.balances.BNB * bnbPrice +
    activeUser.balances.SOL * solPrice;

  const coinRows = [
    {
      sym: 'USDT' as const,
      price: 1,
      chg: null as number | null,
      bal: activeUser.balances.USDT,
      color: '#0ECB81',
      decimals: 4,
    },
    {
      sym: 'BTC' as const,
      price: btcPrice,
      chg: btcM?.change24h ?? -3.92,
      bal: activeUser.balances.BTC,
      color: '#F7931A',
      decimals: 4,
    },
    {
      sym: 'ETH' as const,
      price: ethPrice,
      chg: ethM?.change24h ?? -2.69,
      bal: activeUser.balances.ETH,
      color: '#627EEA',
      decimals: 4,
    },
    {
      sym: 'BNB' as const,
      price: bnbPrice,
      chg: bnbM?.change24h ?? -2.18,
      bal: activeUser.balances.BNB,
      color: '#F0B90B',
      decimals: 4,
    },
    {
      sym: 'SOL' as const,
      price: solPrice,
      chg: solM?.change24h ?? -2.57,
      bal: activeUser.balances.SOL,
      color: '#14F195',
      decimals: 4,
    },
  ];

  const depositAddress =
    selectedAsset === 'USDT'
      ? state.settings.depositUsdtTrc20
      : selectedAsset === 'BTC'
      ? state.settings.depositBtc
      : state.settings.depositEthErc20;

  const depositNetwork =
    selectedAsset === 'USDT' ? 'TRC-20' : selectedAsset === 'BTC' ? 'Bitcoin' : 'ERC-20';

  const openWithdrawWithSaved = (asset: 'USDT' | 'BTC' | 'ETH') => {
    setSelectedAsset(asset);
    const saved =
      asset === 'USDT'
        ? activeUser.savedAddresses.USDT_TRC20
        : asset === 'BTC'
        ? activeUser.savedAddresses.BTC
        : activeUser.savedAddresses.ETH_ERC20;
    setWdAddress(saved || '');
    setModal('withdraw');
  };

  const copyAddr = async () => {
    try {
      await navigator.clipboard.writeText(depositAddress);
      setCopiedAddr(true);
      notify('Address copied', 'success');
      setTimeout(() => setCopiedAddr(false), 1600);
    } catch {
      notify('Copy failed', 'error');
    }
  };

  const handleScreenshotSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setDepScreenshot(dataUrl);
      notify('Payment screenshot attached', 'success');
    } catch {
      notify('Failed to load screenshot image', 'error');
    }
  };

  const userDeposits = state.deposits.filter((d) => d.userId === activeUser.id);
  const userWithdrawals = state.withdrawals.filter((w) => w.userId === activeUser.id);

  return (
    <div className="px-4 pb-6 pt-3 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-lg font-bold text-[#EAECEF]">Wallets</h1>
        <button
          type="button"
          onClick={() => setModal('history')}
          className="text-xs font-semibold text-[#F0B90B] hover:underline cursor-pointer"
        >
          Transfer History
        </button>
      </div>

      {/* Total Balance 3D Gold Vault Card */}
      <Card3D gold className="bn-sheen-overlay p-4" tiltMax={4}>
        <p className="text-xs font-medium text-[#848E9C]">Total balance (USDT)</p>
        <p className="mt-1 font-mono text-2xl font-bold text-[#EAECEF] tabular-nums">
          {formatPrice(totalUsd)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setModal('deposit')}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0ECB81] py-2.5 text-xs font-bold text-[#0B0E11] shadow-[0_8px_18px_-6px_rgba(14,203,129,0.55),inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-[#10dc8c] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Deposit</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => openWithdrawWithSaved('USDT')}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2B3139] bg-[#1E2329] py-2.5 text-xs font-bold text-[#EAECEF] hover:border-[#F0B90B]/60 cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#F0B90B]" />
            <span>Withdraw</span>
          </motion.button>
        </div>
      </Card3D>

      {/* Asset Rows inside 3D Card */}
      <Card3D className="overflow-hidden" tiltMax={2.5}>
        <div className="divide-y divide-[#2B3139]/70">
          {coinRows.map((row, idx) => {
            const logo = getCoinLogo(row.sym, row.color);
            const approxUsd = row.bal * row.price;
            return (
              <motion.button
                key={row.sym}
                type="button"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.03 }}
                whileHover={{ x: 2, backgroundColor: 'rgba(240, 185, 11, 0.04)' }}
                onClick={() => {
                  if (row.sym === 'USDT' || row.sym === 'BTC' || row.sym === 'ETH') {
                    setSelectedAsset(row.sym);
                  }
                  setModal('deposit');
                }}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-[0_4px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]"
                    style={{ backgroundColor: logo.bg }}
                  >
                    {logo.label}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#EAECEF]">{row.sym}</p>
                    <p className="font-mono text-[11px] text-[#848E9C] tabular-nums">
                      Price: {row.sym === 'USDT' ? '1' : formatPrice(row.price)} USDT
                    </p>
                    {row.chg !== null && (
                      <p
                        className={`font-mono text-[11px] tabular-nums ${
                          row.chg >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                        }`}
                      >
                        {row.chg >= 0 ? '+' : ''}
                        {row.chg.toFixed(2)}%
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-sm font-semibold text-[#EAECEF]">
                      {row.bal.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: row.decimals,
                      })}
                    </p>
                    <p className="text-[11px] text-[#848E9C]">
                      ≈{' '}
                      {approxUsd.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{' '}
                      USDT
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#848E9C]" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </Card3D>

      {/* DEPOSIT / WITHDRAW / HISTORY MODAL */}
      <AnimatePresence>
        {modal && (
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
              className="w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-[#2B3139] bg-[#181A20] p-5 max-h-[88vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
                <h3 className="font-display text-base font-bold uppercase text-[#EAECEF]">
                  {modal === 'deposit'
                    ? 'Deposit Crypto'
                    : modal === 'withdraw'
                    ? 'Withdraw Crypto'
                    : 'Transfer History'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="p-1 text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {modal === 'deposit' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = submitDeposit(
                      selectedAsset,
                      depositNetwork,
                      Number(depAmount) || 0,
                      depTxHash,
                      depScreenshot
                    );
                    if (!res.ok && res.error) notify(res.error, 'error');
                    else {
                      setDepAmount('');
                      setDepTxHash('');
                      setDepScreenshot('');
                      setModal('history');
                    }
                  }}
                  className="mt-4 space-y-4"
                >
                  <div className="rounded-xl border border-[#0ECB81]/40 bg-[#0ECB81]/10 px-3 py-2.5 text-xs">
                    <p className="font-bold text-[#0ECB81]">
                      {state.settings.depositCashbackPercent}% Cashback Bonus on $
                      {state.settings.depositCashbackThresholdUsdt.toLocaleString()}+ Deposits
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#EAECEF]/90">
                      Deposit ${state.settings.depositCashbackThresholdUsdt.toLocaleString()} or more and automatically earn{' '}
                      {state.settings.depositCashbackPercent}% USDT cashback on approval.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(['USDT', 'BTC', 'ETH'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setSelectedAsset(a)}
                        className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                          selectedAsset === a
                            ? 'border-[#F0B90B] bg-[#F0B90B]/15 text-[#F0B90B]'
                            : 'border-[#2B3139] bg-[#0B0E11] text-[#848E9C]'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3">
                    <p className="text-[11px] text-[#848E9C]">
                      {selectedAsset} ({depositNetwork}) Deposit Address
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <code className="break-all font-mono text-xs text-[#F0B90B]">
                        {depositAddress}
                      </code>
                      <button
                        type="button"
                        onClick={copyAddr}
                        className="inline-flex items-center gap-1 rounded border border-[#2B3139] px-2 py-1 text-xs text-[#EAECEF] shrink-0 cursor-pointer"
                      >
                        {copiedAddr ? (
                          <Check className="h-3.5 w-3.5 text-[#0ECB81]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>

                  <input
                    type="number"
                    step="any"
                    required
                    value={depAmount}
                    onChange={(e) => setDepAmount(e.target.value)}
                    placeholder={`Amount (${selectedAsset})`}
                    className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-sm text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                  />

                  <input
                    type="text"
                    required
                    value={depTxHash}
                    onChange={(e) => setDepTxHash(e.target.value)}
                    placeholder="Transaction Hash (TXID)"
                    className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-xs text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                  />

                  {/* Payment Proof Screenshot Upload */}
                  <div>
                    <label className="block text-xs font-medium text-[#EAECEF] mb-1.5">
                      Payment Screenshot (Recommended)
                    </label>
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#2B3139] bg-[#0B0E11] p-4 hover:border-[#F0B90B]">
                      {depScreenshot ? (
                        <div className="w-full space-y-2">
                          <img
                            src={depScreenshot}
                            alt="Payment proof screenshot"
                            className="mx-auto max-h-36 rounded-lg object-contain"
                          />
                          <p className="text-center text-[11px] text-[#0ECB81]">
                            Screenshot attached · Tap to replace
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-[#848E9C]">
                          <ImagePlus className="h-6 w-6 text-[#F0B90B]" />
                          <span className="text-xs font-medium text-[#EAECEF]">
                            Upload Deposit Screenshot
                          </span>
                          <span className="text-[10px] text-[#5E6673]">
                            PNG or JPG payment confirmation
                          </span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotSelect}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#0ECB81] py-3 text-sm font-bold text-[#0B0E11] shadow-[0_8px_18px_-6px_rgba(14,203,129,0.5)] hover:bg-[#10dc8c] cursor-pointer"
                  >
                    Submit Deposit
                  </button>
                </form>
              )}

              {modal === 'withdraw' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = submitWithdrawal(
                      selectedAsset,
                      depositNetwork,
                      wdAddress,
                      Number(wdAmount) || 0
                    );
                    if (!res.ok && res.error) notify(res.error, 'error');
                    else {
                      setWdAmount('');
                      setModal('history');
                    }
                  }}
                  className="mt-4 space-y-4"
                >
                  {activeUser.kycStatus !== 'VERIFIED' && (
                    <div className="rounded-xl border border-[#F6465D]/45 bg-[#F6465D]/10 p-3 text-xs space-y-2">
                      <p className="font-bold text-[#F6465D]">
                        {activeUser.kycStatus === 'PENDING'
                          ? 'KYC Verification Pending'
                          : 'KYC Verification Required'}
                      </p>
                      <p className="text-[#EAECEF]/85">
                        {activeUser.kycStatus === 'PENDING'
                          ? 'Your ID verification is awaiting Admin approval. Withdrawals unlock once verified.'
                          : 'Withdrawals are disabled until your Identity (KYC) is verified.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setModal(null);
                          setActiveTab('account');
                        }}
                        className="rounded-lg bg-[#F0B90B] px-3 py-1.5 text-[11px] font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                      >
                        Go to KYC Verification
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    {(['USDT', 'BTC', 'ETH'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => openWithdrawWithSaved(a)}
                        className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                          selectedAsset === a
                            ? 'border-[#F0B90B] bg-[#F0B90B]/15 text-[#F0B90B]'
                            : 'border-[#2B3139] bg-[#0B0E11] text-[#848E9C]'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#848E9C]">
                    <span>
                      Available: {activeUser.balances[selectedAsset]} {selectedAsset}
                    </span>
                    <button
                      type="button"
                      onClick={() => setWdAmount(String(activeUser.balances[selectedAsset]))}
                      className="text-[#F0B90B] font-semibold cursor-pointer"
                    >
                      Max
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    disabled={activeUser.kycStatus !== 'VERIFIED'}
                    value={wdAddress}
                    onChange={(e) => setWdAddress(e.target.value)}
                    placeholder={`Destination ${selectedAsset} address`}
                    className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-xs text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none disabled:opacity-50"
                  />
                  <input
                    type="number"
                    step="any"
                    required
                    disabled={activeUser.kycStatus !== 'VERIFIED'}
                    value={wdAmount}
                    onChange={(e) => setWdAmount(e.target.value)}
                    placeholder={`Amount (${selectedAsset})`}
                    className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-sm text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={activeUser.kycStatus !== 'VERIFIED'}
                    className="bn-3d-btn w-full rounded-xl bg-[#F0B90B] py-3 text-sm font-bold text-[#0B0E11] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {activeUser.kycStatus === 'VERIFIED'
                      ? 'Confirm Withdrawal'
                      : 'Verify KYC to Withdraw'}
                  </button>
                </form>
              )}

              {modal === 'history' && (
                <div className="mt-4 divide-y divide-[#2B3139] text-xs">
                  {userDeposits.length === 0 && userWithdrawals.length === 0 ? (
                    <p className="py-6 text-center text-[#848E9C]">No transfer records.</p>
                  ) : (
                    <>
                      {userDeposits.map((d) => (
                        <div key={d.id} className="flex items-center justify-between py-3">
                          <div className="flex items-center gap-2.5">
                            {d.screenshotUrl && (
                              <img
                                src={d.screenshotUrl}
                                alt="Proof"
                                className="h-8 w-8 rounded object-cover border border-[#2B3139]"
                              />
                            )}
                            <div>
                              <p className="font-semibold text-[#EAECEF]">
                                Deposit +{d.amount} {d.asset}
                              </p>
                              <p className="font-mono text-[10px] text-[#848E9C]">
                                {d.createdAt}
                                {d.cashbackUsdt && d.cashbackUsdt > 0
                                  ? ` · +$${d.cashbackUsdt} Cashback`
                                  : ''}
                              </p>
                            </div>
                          </div>
                          <span className="capitalize font-semibold text-[#F0B90B]">
                            {d.status}
                          </span>
                        </div>
                      ))}
                      {userWithdrawals.map((w) => (
                        <div key={w.id} className="flex items-center justify-between py-3">
                          <div>
                            <p className="font-semibold text-[#EAECEF]">
                              Withdraw -{w.amount} {w.asset}
                            </p>
                            <p className="font-mono text-[10px] text-[#848E9C]">
                              {w.createdAt}
                            </p>
                          </div>
                          <span className="capitalize font-semibold text-[#0ECB81]">
                            {w.status}
                          </span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
