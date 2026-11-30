import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Gift,
  Globe,
  Headphones,
  History,
  ImagePlus,
  Info,
  KeyRound,
  LogOut,
  MessageSquarePlus,
  Send,
  Shield,
  ShieldCheck,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { formatPrice, usePool } from '../context/PoolContext';
import { compressImageToDataUrl } from '../utils/imageUpload';
import { PWAInstallButton } from './PWAInstallButton';
import { Card3D } from './Card3D';

type AccountSubModal =
  | null
  | 'verifications'
  | 'trade-history'
  | 'language'
  | 'withdrawal-address'
  | 'password'
  | 'notifications'
  | 'invitation'
  | 'about'
  | 'msb'
  | 'support';

interface AccountViewProps {
  initialModal?: AccountSubModal;
}

export const AccountView: React.FC<AccountViewProps> = ({ initialModal = null }) => {
  const {
    state,
    activeUser,
    canAccessAdminButton,
    setActiveTab,
    signInUser,
    registerUser,
    signOutUser,
    submitKyc,
    saveWithdrawalAddresses,
    changeUserPassword,
    markNotificationsRead,
    submitSupportTicket,
    notify,
  } = usePool();

  const [subModal, setSubModal] = useState<AccountSubModal>(initialModal);
  const [copiedCode, setCopiedCode] = useState(false);

  // Auth form when signed out
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authReferralCode, setAuthReferralCode] = useState('');
  const [authError, setAuthError] = useState('');

  // KYC form
  const [kycName, setKycName] = useState(activeUser?.kycFullName || '');
  const [kycType, setKycType] = useState(activeUser?.kycDocType || 'ID Card');
  const [kycNum, setKycNum] = useState(activeUser?.kycDocNumber || '');
  const [kycFront, setKycFront] = useState(activeUser?.kycFrontImage || '');
  const [kycBack, setKycBack] = useState(activeUser?.kycBackImage || '');
  const [kycSelfie, setKycSelfie] = useState(activeUser?.kycSelfieImage || '');

  // Withdrawal addresses form
  const [addrUsdt, setAddrUsdt] = useState(activeUser?.savedAddresses.USDT_TRC20 || '');
  const [addrBtc, setAddrBtc] = useState(activeUser?.savedAddresses.BTC || '');
  const [addrEth, setAddrEth] = useState(activeUser?.savedAddresses.ETH_ERC20 || '');

  // Password form
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  // Support ticket form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  const handleKycImageUpload = async (
    slot: 'front' | 'back' | 'selfie',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      if (slot === 'front') setKycFront(dataUrl);
      if (slot === 'back') setKycBack(dataUrl);
      if (slot === 'selfie') setKycSelfie(dataUrl);
      notify('Document image uploaded', 'success');
    } catch {
      notify('Could not process image file', 'error');
    }
  };

  if (!activeUser) {
    return (
      <div className="px-4 pb-8 pt-4 space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="p-1 text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="font-display text-sm font-bold tracking-wider text-[#EAECEF]">
            {authMode === 'login' ? 'SIGN IN (USA)' : 'CREATE ACCOUNT (USA)'}
          </h1>
          <span className="text-[11px] font-semibold text-[#F0B90B]">EN · US</span>
        </div>

        {/* Sign-up Welcome Bonus 3D Gold Banner */}
        {state.settings.signUpBonusEnabled && (
          <Card3D gold className="bn-sheen-overlay p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F0B90B]">
                  <Gift className="h-3.5 w-3.5" />
                  <span>USA Welcome Bonus</span>
                </p>
                <p className="mt-1 text-sm font-bold text-[#EAECEF]">
                  Sign Up & Claim +{state.settings.signUpBonusBtc} BTC
                  {state.settings.signUpBonusUsdt > 0
                    ? ` + $${state.settings.signUpBonusUsdt} USDT`
                    : ''}
                </p>
                <p className="text-[11px] text-[#848E9C]">
                  Use an Admin Referral Code to register & unlock your bonus.
                </p>
              </div>
              {authMode !== 'register' && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthEmail('');
                    setAuthPassword('');
                    setAuthReferralCode('');
                    setAuthError('');
                  }}
                  className="bn-3d-btn shrink-0 rounded-lg bg-[#F0B90B] px-3 py-1.5 text-xs font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                >
                  Sign Up
                </button>
              )}
            </div>
          </Card3D>
        )}

        <Card3D className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#0B0E11] p-1 border border-[#2B3139]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`rounded-md py-2 text-xs font-bold transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-[#F0B90B] text-[#0B0E11]'
                  : 'text-[#848E9C] hover:text-[#EAECEF]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`rounded-md py-2 text-xs font-bold transition-colors cursor-pointer ${
                authMode === 'register'
                  ? 'bg-[#F0B90B] text-[#0B0E11]'
                  : 'text-[#848E9C] hover:text-[#EAECEF]'
              }`}
            >
              Register
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAuthError('');
              if (authMode === 'login') {
                const res = signInUser(authEmail, authPassword);
                if (!res.ok && res.error) {
                  setAuthError(res.error);
                  notify(res.error, 'error');
                }
              } else {
                const res = registerUser(
                  authName,
                  authEmail,
                  authPassword,
                  authReferralCode
                );
                if (!res.ok && res.error) {
                  setAuthError(res.error);
                  notify(res.error, 'error');
                }
              }
            }}
            className="space-y-3"
          >
            {authMode === 'register' && (
              <div>
                <label className="block text-[11px] font-medium text-[#848E9C] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-sm text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-medium text-[#848E9C] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-sm text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#848E9C] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-sm text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
              />
            </div>

            {authMode === 'register' && (
              <div>
                <label className="block text-[11px] font-medium text-[#F0B90B] mb-1">
                  Referral Code (Required · Admin Generated)
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={authReferralCode}
                  onChange={(e) => {
                    setAuthReferralCode(e.target.value.toUpperCase());
                    if (authError) setAuthError('');
                  }}
                  placeholder="Enter admin referral code"
                  className="w-full rounded-xl border border-[#F0B90B]/40 bg-[#0B0E11] px-3 py-2.5 font-mono text-sm uppercase text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-[#848E9C]">
                  Registration is invite-only and cannot be completed without a valid referral code.
                </p>
              </div>
            )}

            {authError && (
              <div className="rounded-xl border border-[#F6465D]/45 bg-[#F6465D]/10 px-3 py-2 text-xs font-medium text-[#F6465D]">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="bn-3d-btn w-full rounded-xl bg-[#F0B90B] py-3 text-sm font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
            >
              {authMode === 'login'
                ? 'Sign In'
                : state.settings.signUpBonusEnabled
                ? `Sign Up (+${state.settings.signUpBonusBtc} BTC${
                    state.settings.signUpBonusUsdt > 0
                      ? ` + $${state.settings.signUpBonusUsdt}`
                      : ''
                  })`
                : 'Sign Up'}
            </button>
          </form>

          <PWAInstallButton variant="card" />
        </Card3D>
      </div>
    );
  }

  const copyInvitation = async () => {
    try {
      await navigator.clipboard.writeText(activeUser.invitationCode);
      setCopiedCode(true);
      notify('Invitation code copied', 'success');
      setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      notify('Copy failed', 'error');
    }
  };

  const openVerificationsModal = () => {
    setKycName(activeUser.kycFullName || '');
    setKycType(
      activeUser.kycDocType && activeUser.kycDocType !== 'National ID'
        ? activeUser.kycDocType
        : 'ID Card'
    );
    setKycNum(activeUser.kycDocNumber || '');
    setKycFront(activeUser.kycFrontImage || '');
    setKycBack(activeUser.kycBackImage || '');
    setKycSelfie(activeUser.kycSelfieImage || '');
    setSubModal('verifications');
  };

  const btcLivePrice =
    state.markets.find((m) => m.base === 'BTC')?.lastPrice || 58093.52;
  const btcLiveUsd = activeUser.balances.BTC * btcLivePrice;

  const visibleNotifications = state.notifications.filter(
    (n) => !n.targetUserId || n.targetUserId === activeUser.id
  );
  const unreadCount = visibleNotifications.filter((n) => !n.read).length;
  const userTrades = state.trades.filter((t) => t.userId === activeUser.id);
  const userTickets = state.tickets.filter((t) => t.userId === activeUser.id);

  const frontLabel =
    kycType === 'Driving License'
      ? 'Driving License Front'
      : kycType === 'Passport'
      ? 'Passport Bio Page'
      : 'ID Card Front Side';
  const backLabel =
    kycType === 'Driving License'
      ? 'Driving License Back'
      : kycType === 'Passport'
      ? 'Passport Back Page'
      : 'ID Card Back Side';
  const selfieLabel =
    kycType === 'Driving License'
      ? 'Selfie Holding Driving License'
      : kycType === 'Passport'
      ? 'Selfie Holding Passport'
      : 'Selfie Holding ID Card';

  const telegramClean = state.settings.supportTelegram.replace(/^@/, '');

  return (
    <div className="px-4 pb-8 pt-3 space-y-3.5">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Back"
          onClick={() => setActiveTab('home')}
          className="p-1 text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-sm font-bold tracking-wider text-[#EAECEF]">
          ACCOUNT INFO
        </h1>
        <button
          type="button"
          aria-label="Support"
          onClick={() => setSubModal('support')}
          className="p-1 text-[#848E9C] hover:text-[#F0B90B] cursor-pointer"
        >
          <Headphones className="h-5 w-5" />
        </button>
      </div>

      {/* User Identity 3D Gold Card */}
      <Card3D gold className="bn-sheen-overlay p-3.5" tiltMax={4}>
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#F0B90B]/60 bg-gradient-to-b from-[#2B220B] to-[#181A20] font-display text-lg font-bold text-[#F0B90B] shadow-[0_6px_16px_rgba(240,185,11,0.28)]">
            {(activeUser.name || activeUser.email).charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-bold text-[#EAECEF]">{activeUser.email}</p>
              <span className="shrink-0 font-mono text-[10px] font-semibold text-[#F0B90B]">
                USA · EN
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-[#848E9C]">
              LEVEL: <span className="text-[#EAECEF]">{activeUser.level}</span> · UID:{' '}
              <span className="font-mono text-[#EAECEF]">{activeUser.uid}</span> · SCORE:{' '}
              <span className="font-mono text-[#EAECEF]">{activeUser.creditScore}</span>
            </p>
            <p className="font-mono text-[11px] text-[#848E9C] tabular-nums">
              <span className="text-[#0ECB81]">{activeUser.balances.USDT.toFixed(2)} USDT</span> ·{' '}
              <span className="text-[#F0B90B]">
                {activeUser.balances.BTC.toFixed(4)} BTC (≈ ${formatPrice(btcLiveUsd)})
              </span>
            </p>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#848E9C]">
              <span>
                INVITE:{' '}
                <span className="font-mono text-[#EAECEF]">{activeUser.invitationCode}</span>
              </span>
              <button
                type="button"
                aria-label="Copy invitation code"
                onClick={copyInvitation}
                className="text-[#848E9C] hover:text-[#F0B90B] cursor-pointer"
              >
                {copiedCode ? (
                  <Check className="h-3.5 w-3.5 text-[#0ECB81]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
              <span className="ml-auto">
                KYC:{' '}
                <span
                  className={
                    activeUser.kycStatus === 'VERIFIED'
                      ? 'text-[#0ECB81] font-semibold'
                      : activeUser.kycStatus === 'PENDING'
                      ? 'text-[#F0B90B] font-semibold'
                      : activeUser.kycStatus === 'REJECTED'
                      ? 'text-[#F6465D] font-semibold'
                      : 'text-[#EAECEF]'
                  }
                >
                  {activeUser.kycStatus}
                </span>
              </span>
            </div>
          </div>
        </div>
      </Card3D>

      {/* Binance Gold ADMIN PANEL 3D button — ONLY visible to authorized Admin emails */}
      {canAccessAdminButton && (
        <motion.button
          type="button"
          whileHover={{ y: -2, scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('admin')}
          className="bn-3d-gold-card flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left transition-colors hover:border-[#F0B90B] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-xs font-bold tracking-wide text-[#EAECEF]">
            <Shield className="h-4 w-4 text-[#F0B90B]" />
            <span>ADMIN PANEL</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#F0B90B]" />
        </motion.button>
      )}

      {/* Install App for Mobile & PC (Features Generated 3D App Icon) */}
      <PWAInstallButton variant="card" />

      {/* Group 1: Verifications & Trade History */}
      <Card3D className="overflow-hidden" tiltMax={2}>
        <div className="divide-y divide-[#2B3139]/70">
          <button
            type="button"
            onClick={openVerificationsModal}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <ShieldCheck className="h-4 w-4 text-[#F0B90B]" />
              <span>VERIFICATIONS (KYC)</span>
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-semibold ${
                  activeUser.kycStatus === 'VERIFIED'
                    ? 'text-[#0ECB81]'
                    : activeUser.kycStatus === 'PENDING'
                    ? 'text-[#F0B90B]'
                    : activeUser.kycStatus === 'REJECTED'
                    ? 'text-[#F6465D]'
                    : 'text-[#848E9C]'
                }`}
              >
                {activeUser.kycStatus}
              </span>
              <ChevronRight className="h-4 w-4 text-[#848E9C]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSubModal('trade-history')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <History className="h-4 w-4 text-[#848E9C]" />
              <span>TRADE HISTORY</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#848E9C]" />
          </button>
        </div>
      </Card3D>

      {/* Group 2: Region & Language (USA / English), Withdrawal Address, Password */}
      <Card3D className="overflow-hidden" tiltMax={2}>
        <div className="divide-y divide-[#2B3139]/70">
          <button
            type="button"
            onClick={() => setSubModal('language')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <Globe className="h-4 w-4 text-[#848E9C]" />
              <span>LANGUAGE & REGION</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#848E9C]">English · USA</span>
              <ChevronRight className="h-4 w-4 text-[#848E9C]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setAddrUsdt(activeUser.savedAddresses.USDT_TRC20);
              setAddrBtc(activeUser.savedAddresses.BTC);
              setAddrEth(activeUser.savedAddresses.ETH_ERC20);
              setSubModal('withdrawal-address');
            }}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <Wallet className="h-4 w-4 text-[#848E9C]" />
              <span>WITHDRAWAL ADDRESS</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#848E9C]" />
          </button>

          <button
            type="button"
            onClick={() => setSubModal('password')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <KeyRound className="h-4 w-4 text-[#848E9C]" />
              <span>PASSWORD</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#848E9C]" />
          </button>
        </div>
      </Card3D>

      {/* Group 3: Notifications, Support, Invitation, About Us, MSB Approval */}
      <Card3D className="overflow-hidden" tiltMax={2}>
        <div className="divide-y divide-[#2B3139]/70">
          <button
            type="button"
            onClick={() => {
              markNotificationsRead();
              setSubModal('notifications');
            }}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <Bell className="h-4 w-4 text-[#848E9C]" />
              <span>NOTIFICATIONS</span>
            </span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-[#0ECB81]">
                  {unreadCount} new
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-[#848E9C]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSubModal('support')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <Headphones className="h-4 w-4 text-[#F0B90B]" />
              <span>CUSTOMER SUPPORT (TELEGRAM & TICKET)</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#848E9C]" />
          </button>

          <button
            type="button"
            onClick={() => setSubModal('invitation')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <UserPlus className="h-4 w-4 text-[#848E9C]" />
              <span>MY INVITATION</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#848E9C]" />
          </button>

          <button
            type="button"
            onClick={() => setSubModal('about')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <Info className="h-4 w-4 text-[#848E9C]" />
              <span>ABOUT US (USA)</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#848E9C]" />
          </button>

          <button
            type="button"
            onClick={() => setSubModal('msb')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#1E2329]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3 text-xs font-semibold tracking-wide text-[#EAECEF]">
              <CheckCircle2 className="h-4 w-4 text-[#848E9C]" />
              <span>USA MSB APPROVAL</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#848E9C]" />
          </button>
        </div>
      </Card3D>

      {/* Sign out button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.99 }}
        onClick={signOutUser}
        className="bn-3d-card flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-semibold text-[#F6465D] hover:border-[#F6465D]/40 cursor-pointer"
      >
        <LogOut className="h-4 w-4" />
        <span>Sign out</span>
      </motion.button>

      {/* ACTIVE SUB-MODALS */}
      <AnimatePresence>
        {subModal && (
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
                <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#EAECEF]">
                  {subModal === 'support'
                    ? 'Customer Support (USA)'
                    : subModal.replace('-', ' ')}
                </h3>
                <button
                  type="button"
                  onClick={() => setSubModal(null)}
                  className="p-1 text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {subModal === 'verifications' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!kycFront || !kycBack || !kycSelfie) {
                      notify('Please upload Front, Back, and Selfie images.', 'error');
                      return;
                    }
                    submitKyc(kycName, kycType, kycNum, kycFront, kycBack, kycSelfie);
                    setSubModal(null);
                  }}
                  className="mt-4 space-y-3.5 text-xs"
                >
                  <div className="flex items-center justify-between rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5">
                    <span className="text-[#848E9C]">USA Verification Status</span>
                    <span
                      className={`font-bold ${
                        activeUser.kycStatus === 'VERIFIED'
                          ? 'text-[#0ECB81]'
                          : activeUser.kycStatus === 'PENDING'
                          ? 'text-[#F0B90B]'
                          : activeUser.kycStatus === 'REJECTED'
                          ? 'text-[#F6465D]'
                          : 'text-[#EAECEF]'
                      }`}
                    >
                      {activeUser.kycStatus}
                    </span>
                  </div>

                  <div>
                    <label className="block text-[#848E9C] mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      value={kycName}
                      onChange={(e) => setKycName(e.target.value)}
                      placeholder="As shown on your ID Card / Driving License"
                      className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#848E9C] mb-1">Document Type</label>
                    <select
                      value={kycType}
                      onChange={(e) => setKycType(e.target.value)}
                      className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                    >
                      <option value="ID Card">ID Card</option>
                      <option value="Driving License">Driving License</option>
                      <option value="Passport">Passport</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#848E9C] mb-1">Document Number</label>
                    <input
                      type="text"
                      required
                      value={kycNum}
                      onChange={(e) => setKycNum(e.target.value)}
                      placeholder="ID Card / Driving License Number"
                      className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                    />
                  </div>

                  {/* Front & Back Document Photos */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#2B3139] bg-[#0B0E11] p-3 text-center hover:border-[#F0B90B]">
                      {kycFront ? (
                        <div className="w-full space-y-1.5">
                          <img
                            src={kycFront}
                            alt={frontLabel}
                            className="h-20 w-full rounded-lg object-cover"
                          />
                          <p className="text-[10px] font-semibold text-[#0ECB81]">
                            Front Uploaded
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1 py-2">
                          <ImagePlus className="h-5 w-5 text-[#F0B90B]" />
                          <span className="text-[11px] font-semibold text-[#EAECEF]">
                            {frontLabel}
                          </span>
                          <span className="text-[10px] text-[#5E6673]">Tap to upload</span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleKycImageUpload('front', e)}
                        className="hidden"
                      />
                    </label>

                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#2B3139] bg-[#0B0E11] p-3 text-center hover:border-[#F0B90B]">
                      {kycBack ? (
                        <div className="w-full space-y-1.5">
                          <img
                            src={kycBack}
                            alt={backLabel}
                            className="h-20 w-full rounded-lg object-cover"
                          />
                          <p className="text-[10px] font-semibold text-[#0ECB81]">
                            Back Uploaded
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1 py-2">
                          <ImagePlus className="h-5 w-5 text-[#F0B90B]" />
                          <span className="text-[11px] font-semibold text-[#EAECEF]">
                            {backLabel}
                          </span>
                          <span className="text-[10px] text-[#5E6673]">Tap to upload</span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleKycImageUpload('back', e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Selfie with Document */}
                  <div>
                    <label className="block text-[#848E9C] mb-1">{selfieLabel}</label>
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#2B3139] bg-[#0B0E11] p-3.5 text-center hover:border-[#F0B90B]">
                      {kycSelfie ? (
                        <div className="w-full space-y-1.5">
                          <img
                            src={kycSelfie}
                            alt={selfieLabel}
                            className="mx-auto max-h-32 rounded-lg object-contain"
                          />
                          <p className="text-[11px] font-semibold text-[#0ECB81]">
                            Selfie with Document Uploaded · Tap to replace
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 py-2">
                          <Camera className="h-6 w-6 text-[#F0B90B]" />
                          <span className="text-xs font-semibold text-[#EAECEF]">
                            Upload {selfieLabel}
                          </span>
                          <span className="text-[10px] text-[#5E6673]">
                            Clear face + readable ID Card or Driving License
                          </span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleKycImageUpload('selfie', e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="bn-3d-btn w-full rounded-xl bg-[#F0B90B] py-3 font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                  >
                    Submit KYC Verification
                  </button>
                </form>
              )}

              {subModal === 'trade-history' && (
                <div className="mt-4 divide-y divide-[#2B3139] text-xs">
                  {userTrades.length === 0 ? (
                    <p className="py-6 text-center text-[#848E9C]">No trade history yet.</p>
                  ) : (
                    userTrades.map((t) => (
                      <div key={t.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="font-semibold text-[#EAECEF]">
                            {t.side.toUpperCase()} {t.pair}
                          </p>
                          <p className="font-mono text-[10px] text-[#848E9C]">
                            {t.createdAt} · ${t.totalUsdt.toFixed(2)}
                          </p>
                        </div>
                        <span
                          className={`font-mono uppercase font-semibold ${
                            t.status === 'lost' ? 'text-[#F6465D]' : 'text-[#0ECB81]'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {subModal === 'language' && (
                <div className="mt-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-[#F0B90B]/50 bg-[#0B0E11] px-4 py-3.5">
                    <div>
                      <p className="font-bold text-[#EAECEF]">English (United States)</p>
                      <p className="text-[11px] text-[#848E9C]">
                        Country Base: {state.settings.country}
                      </p>
                    </div>
                    <Check className="h-4 w-4 text-[#F0B90B]" />
                  </div>
                  <p className="text-[11px] text-[#848E9C]">
                    Platform language and regional compliance are locked to English (USA).
                  </p>
                </div>
              )}

              {subModal === 'withdrawal-address' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveWithdrawalAddresses({
                      USDT_TRC20: addrUsdt.trim(),
                      BTC: addrBtc.trim(),
                      ETH_ERC20: addrEth.trim(),
                    });
                    setSubModal(null);
                  }}
                  className="mt-4 space-y-3 text-xs"
                >
                  <div>
                    <label className="block text-[#848E9C] mb-1">USDT (TRC-20) Address</label>
                    <input
                      type="text"
                      value={addrUsdt}
                      onChange={(e) => setAddrUsdt(e.target.value)}
                      placeholder="T..."
                      className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-[#EAECEF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#848E9C] mb-1">Bitcoin (BTC) Address</label>
                    <input
                      type="text"
                      value={addrBtc}
                      onChange={(e) => setAddrBtc(e.target.value)}
                      placeholder="bc1q..."
                      className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-[#EAECEF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#848E9C] mb-1">ETH (ERC-20) Address</label>
                    <input
                      type="text"
                      value={addrEth}
                      onChange={(e) => setAddrEth(e.target.value)}
                      placeholder="0x..."
                      className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 font-mono text-[#EAECEF]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#0ECB81] py-3 font-bold text-[#0B0E11] cursor-pointer"
                  >
                    Save Withdrawal Addresses
                  </button>
                </form>
              )}

              {subModal === 'password' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = changeUserPassword(curPwd, newPwd);
                    if (!res.ok && res.error) notify(res.error, 'error');
                    else {
                      setCurPwd('');
                      setNewPwd('');
                      setSubModal(null);
                    }
                  }}
                  className="mt-4 space-y-3 text-xs"
                >
                  <input
                    type="password"
                    required
                    value={curPwd}
                    onChange={(e) => setCurPwd(e.target.value)}
                    placeholder="Current password"
                    className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-[#EAECEF]"
                  />
                  <input
                    type="password"
                    required
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="New password (min 6 chars)"
                    className="w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-[#EAECEF]"
                  />
                  <button
                    type="submit"
                    className="bn-3d-btn w-full rounded-xl bg-[#F0B90B] py-3 font-bold text-[#0B0E11] cursor-pointer"
                  >
                    Update Password
                  </button>
                </form>
              )}

              {subModal === 'notifications' && (
                <div className="mt-4 space-y-3 text-xs">
                  {visibleNotifications.length === 0 ? (
                    <p className="py-6 text-center text-[#848E9C]">No notifications yet.</p>
                  ) : (
                    visibleNotifications.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-[#EAECEF]">{n.title}</p>
                          {n.targetUserId && (
                            <span className="text-[10px] font-semibold text-[#F0B90B]">
                              Direct
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[#848E9C]">{n.body}</p>
                        <p className="mt-1.5 font-mono text-[10px] text-[#5E6673]">
                          {n.createdAt}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {subModal === 'invitation' && (
                <div className="mt-4 space-y-4 text-xs">
                  <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-4 text-center">
                    <p className="text-[#848E9C]">Your USA Account Referral Code</p>
                    <p className="mt-1.5 font-mono text-xl font-bold text-[#F0B90B]">
                      {activeUser.invitationCode}
                    </p>
                  </div>
                  <p className="text-[#848E9C] leading-relaxed">
                    Share your invitation code with miners and earn 5% of their daily pool
                    staking rewards directly into your USDT wallet.
                  </p>
                  <button
                    type="button"
                    onClick={copyInvitation}
                    className="bn-3d-btn w-full rounded-xl bg-[#F0B90B] py-3 font-bold text-[#0B0E11] cursor-pointer"
                  >
                    Copy Invitation Code
                  </button>
                </div>
              )}

              {subModal === 'about' && (
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#EAECEF]">
                  <p>
                    <strong className="text-white">{state.settings.siteTitle}</strong> is a
                    United States (USA) based SHA-256 Bitcoin mining infrastructure, spot
                    liquidity, and daily yield staking platform.
                  </p>
                  <p className="text-[#848E9C]">
                    Our US data centers in Texas, Virginia, and Wyoming maintain redundant
                    fiber routing and 99.98% uptime.
                  </p>
                </div>
              )}

              {subModal === 'msb' && (
                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-xl border border-[#0ECB81]/40 bg-[#0B0E11] p-4 space-y-1.5">
                    <p className="font-semibold text-[#0ECB81]">
                      USA FinCEN MSB Registration Verified
                    </p>
                    <p className="font-mono text-[#EAECEF]">
                      Jurisdiction: United States (USA)
                    </p>
                    <p className="font-mono text-[#EAECEF]">MSB Reg ID: 31000284910284</p>
                    <p className="text-[#848E9C]">
                      Authorized for Digital Asset Exchange, Custody, and Pool Settlement
                      Operations in the United States.
                    </p>
                  </div>
                </div>
              )}

              {subModal === 'support' && (
                <div className="mt-4 space-y-4 text-xs">
                  {/* Telegram Support Card */}
                  <div className="rounded-xl border border-[#F0B90B]/40 bg-[#0B0E11] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#EAECEF] flex items-center gap-2">
                        <Send className="h-4 w-4 text-[#F0B90B]" />
                        <span>Telegram Live Support</span>
                      </span>
                      <span className="font-mono text-[#F0B90B]">
                        {state.settings.supportTelegram}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <a
                        href={`https://t.me/${telegramClean}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bn-3d-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F0B90B] py-2 font-bold text-[#0B0E11] hover:bg-[#FCD535]"
                      >
                        <span>Chat on Telegram</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(state.settings.supportTelegram);
                          notify('Telegram handle copied', 'success');
                        }}
                        className="rounded-lg border border-[#2B3139] px-3 py-2 text-[#EAECEF] cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                    <p className="text-[11px] text-[#848E9C] font-mono">
                      Email: {state.settings.supportEmail}
                    </p>
                  </div>

                  {/* Support Ticket Form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = submitSupportTicket(ticketSubject, ticketMessage);
                      if (!res.ok && res.error) notify(res.error, 'error');
                      else {
                        setTicketSubject('');
                        setTicketMessage('');
                      }
                    }}
                    className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3.5 space-y-2.5"
                  >
                    <p className="font-bold text-[#EAECEF] flex items-center gap-2">
                      <MessageSquarePlus className="h-4 w-4 text-[#0ECB81]" />
                      <span>Open a Support Ticket</span>
                    </p>
                    <input
                      type="text"
                      required
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="Ticket Subject (e.g. Deposit / Trade / KYC)"
                      className="w-full rounded-lg border border-[#2B3139] bg-[#181A20] px-3 py-2 text-xs text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      required
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      placeholder="Describe your issue or question..."
                      className="w-full rounded-lg border border-[#2B3139] bg-[#181A20] px-3 py-2 text-xs text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-[#0ECB81] py-2 font-bold text-[#0B0E11] hover:bg-[#10dc8c] cursor-pointer"
                    >
                      Submit Support Ticket
                    </button>
                  </form>

                  {/* User's Tickets History */}
                  <div className="space-y-2">
                    <p className="font-semibold text-[#EAECEF]">
                      My Tickets ({userTickets.length})
                    </p>
                    {userTickets.length === 0 ? (
                      <p className="text-[#848E9C]">No support tickets yet.</p>
                    ) : (
                      userTickets.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#EAECEF]">
                              {t.id} · {t.subject}
                            </span>
                            <span
                              className={`uppercase font-mono text-[10px] font-bold ${
                                t.status === 'replied'
                                  ? 'text-[#0ECB81]'
                                  : t.status === 'closed'
                                  ? 'text-[#848E9C]'
                                  : 'text-[#F0B90B]'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                          <p className="text-[#848E9C]">{t.message}</p>
                          {t.adminReply && (
                            <div className="rounded-lg border border-[#0ECB81]/30 bg-[#0ECB81]/10 p-2 text-[#EAECEF]">
                              <span className="font-semibold text-[#0ECB81]">Admin Reply: </span>
                              {t.adminReply}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
