import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bell,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Edit3,
  Eye,
  Gift,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  RotateCcw,
  Settings,
  Snowflake,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { formatPrice, usePool } from '../context/PoolContext';
import { DepositRequest, StakingPlan, TradeOrder, UserAccount, UserBalances } from '../types/pool';
import { buildTempAdminUrl } from '../utils/tempAdmin';
import { Card3D } from './Card3D';

type AdminSection =
  | 'overview'
  | 'users'
  | 'bonus'
  | 'referrals'
  | 'deposits'
  | 'withdrawals'
  | 'orders'
  | 'tickets'
  | 'plans'
  | 'markets'
  | 'settings';

export const AdminConsole: React.FC = () => {
  const {
    state,
    isAdminAuthed,
    tempAdminExpiresAt,
    loginAdmin,
    logoutAdmin,
    revokeTempAdminLinks,
    setActiveTab,
    updateSettings,
    adjustUserBalance,
    updateUserMeta,
    updateUserFull,
    deleteUser,
    registerUser,
    generateReferralCode,
    toggleReferralCode,
    deleteReferralCode,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
    settleTradeOrder,
    editTradeOrder,
    replySupportTicket,
    createPlan,
    updatePlan,
    deletePlan,
    updateMarketPrice,
    sendNotification,
    importJsonState,
    resetAllData,
    notify,
  } = usePool();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [section, setSection] = useState<AdminSection>('overview');

  // Users state
  const [userSearch, setUserSearch] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('password123');
  const [inspectKycUser, setInspectKycUser] = useState<UserAccount | null>(null);
  const [detailsUser, setDetailsUser] = useState<UserAccount | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  // Full Edit User Modal state
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserDraft, setEditUserDraft] = useState<{
    name: string;
    email: string;
    password: string;
    level: number;
    creditScore: number;
    kycStatus: UserAccount['kycStatus'];
    status: UserAccount['status'];
    isAdmin: boolean;
    referredByCode: string;
    invitationCode: string;
    balances: UserBalances;
  }>({
    name: '',
    email: '',
    password: '',
    level: 0,
    creditScore: 80,
    kycStatus: 'NONE',
    status: 'active',
    isAdmin: false,
    referredByCode: '',
    invitationCode: '',
    balances: { USDT: 0, BTC: 0, ETH: 0, BNB: 0, SOL: 0 },
  });

  // Sign-Up Bonus section draft state
  const [bonusDraft, setBonusDraft] = useState({
    signUpBonusEnabled: state.settings.signUpBonusEnabled,
    signUpBonusBtc: state.settings.signUpBonusBtc,
    signUpBonusUsdt: state.settings.signUpBonusUsdt,
    promoBannerTitle: state.settings.promoBannerTitle,
    promoBannerSubtitle: state.settings.promoBannerSubtitle,
  });
  const [userBonusEdits, setUserBonusEdits] = useState<
    Record<string, { btc: string; usdt: string }>
  >({});

  // Referral codes state
  const [customRefCode, setCustomRefCode] = useState('');
  const [refNote, setRefNote] = useState('');

  // Deposit proof modal
  const [inspectDeposit, setInspectDeposit] = useState<DepositRequest | null>(null);

  // Order edit state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderDraft, setOrderDraft] = useState<{
    side: 'buy' | 'sell';
    totalUsdt: string;
    price: string;
    yieldPercent: string;
  }>({
    side: 'buy',
    totalUsdt: '0',
    price: '0',
    yieldPercent: '30',
  });

  // Support tickets reply draft
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  // Plan CRUD state
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planForm, setPlanForm] = useState<Omit<StakingPlan, 'id'>>({
    name: '',
    subtitle: '14-Day Mining Pool',
    asset: 'USDT',
    dailyYieldPercent: 1.6,
    durationDays: 14,
    minAmountUsdt: 200,
    maxAmountUsdt: 50000,
    hashrateEquivalent: '100 TH/s',
    featured: false,
    active: true,
  });

  // Notification broadcast / individual state
  const [notiTargetUserId, setNotiTargetUserId] = useState<string>('all');
  const [notiTitle, setNotiTitle] = useState('');
  const [notiBody, setNotiBody] = useState('');

  // Settings draft
  const [draft, setDraft] = useState(state.settings);
  const [importJson, setImportJson] = useState('');
  const [tempLinkHours, setTempLinkHours] = useState<'1' | '24' | '168'>('24');
  const [generatedTempLink, setGeneratedTempLink] = useState('');

  if (!isAdminAuthed) {
    return (
      <div className="min-h-screen bg-transparent px-4 py-10">
        <Card3D gold className="mx-auto max-w-md rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-[#2B3139] pb-4">
            <div className="flex items-center gap-2.5 text-[#F0B90B]">
              <img
                src="/src/assets/images/btc_pool_app_icon_1796075475066.jpg"
                alt="Bitcoin Mining Pool"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="h-8 w-8 rounded-lg object-cover border border-[#F0B90B]/50"
              />
              <div>
                <h1 className="font-display text-lg font-bold text-[#EAECEF]">
                  Admin Panel Login
                </h1>
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#F0B90B]">
                  <Lock className="h-3 w-3" />
                  <span>Binance USA Console</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className="inline-flex items-center gap-1 text-xs text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loginAdmin(username, password);
            }}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="block text-xs text-[#848E9C]">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-sm text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#848E9C]">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-xl border border-[#2B3139] bg-[#0B0E11] px-3 py-2.5 text-sm text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="bn-3d-btn w-full rounded-xl bg-[#F0B90B] py-2.5 text-sm font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
            >
              Unlock Admin Panel
            </button>
          </form>
        </Card3D>
      </div>
    );
  }

  const pendingDeposits = state.deposits.filter((d) => d.status === 'pending');
  const pendingWithdrawals = state.withdrawals.filter((w) => w.status === 'pending');
  const openOrders = state.trades.filter((t) => t.status === 'open');
  const pendingKyc = state.users.filter((u) => u.kycStatus === 'PENDING');
  const openTickets = state.tickets.filter((t) => t.status === 'open');
  const totalUserUsdt = state.users.reduce((a, u) => a + u.balances.USDT, 0);

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'users',
      label: 'Users & KYC',
      icon: <Users className="h-4 w-4" />,
      badge: pendingKyc.length,
    },
    { id: 'bonus', label: 'Sign-Up Bonus', icon: <Gift className="h-4 w-4" /> },
    { id: 'referrals', label: 'Referral Codes', icon: <KeyRound className="h-4 w-4" /> },
    {
      id: 'deposits',
      label: 'Deposits',
      icon: <Wallet className="h-4 w-4" />,
      badge: pendingDeposits.length,
    },
    {
      id: 'withdrawals',
      label: 'Withdrawals',
      icon: <CreditCard className="h-4 w-4" />,
      badge: pendingWithdrawals.length,
    },
    {
      id: 'orders',
      label: 'Trade Orders',
      icon: <Activity className="h-4 w-4" />,
      badge: openOrders.length,
    },
    {
      id: 'tickets',
      label: 'Support Tickets',
      icon: <MessageSquare className="h-4 w-4" />,
      badge: openTickets.length,
    },
    { id: 'plans', label: 'Staking Plans', icon: <Package className="h-4 w-4" /> },
    { id: 'markets', label: 'Market Tickers', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings & Deploy', icon: <Settings className="h-4 w-4" /> },
  ];

  const openEditUserModal = (u: UserAccount) => {
    setEditingUserId(u.id);
    setEditUserDraft({
      name: u.name,
      email: u.email,
      password: u.password,
      level: u.level,
      creditScore: u.creditScore,
      kycStatus: u.kycStatus,
      status: u.status,
      isAdmin: Boolean(
        u.isAdmin ||
          (state.settings.adminEmails || [])
            .map((e) => e.trim().toLowerCase())
            .includes(u.email.trim().toLowerCase())
      ),
      referredByCode: u.referredByCode || '',
      invitationCode: u.invitationCode,
      balances: { ...u.balances },
    });
  };

  const levelOptions = [
    { value: 0, label: 'L0 Starter' },
    { value: 1, label: 'L1 Silver' },
    { value: 2, label: 'L2 Gold' },
    { value: 3, label: 'L3 Platinum' },
    { value: 4, label: 'L4 Diamond' },
    { value: 5, label: 'L5 VIP' },
  ];

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `btc-mining-pool-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported backup JSON', 'success');
  };

  const beginEditOrder = (t: TradeOrder) => {
    setEditingOrderId(t.id);
    setOrderDraft({
      side: t.side,
      totalUsdt: String(t.totalUsdt),
      price: String(t.price),
      yieldPercent: String(t.yieldPercent ?? 30),
    });
  };

  const saveEditOrder = (orderId: string) => {
    const totalUsdt = Math.max(0, Number(orderDraft.totalUsdt) || 0);
    const price = Math.max(0.0001, Number(orderDraft.price) || 1);
    const yieldPercent = Math.max(0, Number(orderDraft.yieldPercent) || 0);
    const amountBase = Number((totalUsdt / price).toFixed(5));
    editTradeOrder(orderId, {
      side: orderDraft.side,
      totalUsdt,
      price,
      yieldPercent,
      amountBase,
    });
    setEditingOrderId(null);
  };

  const getDepositUsdValue = (d: DepositRequest) => {
    if (d.asset === 'USDT') return d.amount;
    const price = state.markets.find((m) => m.base === d.asset)?.lastPrice || 1;
    return d.amount * price;
  };

  return (
    <div className="min-h-screen bg-transparent text-[#EAECEF]">
      <header className="border-b border-[#2B3139] bg-[#181A20]/96 sticky top-0 z-30">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/src/assets/images/btc_pool_app_icon_1796075475066.jpg"
              alt="Admin Icon"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="h-7 w-7 rounded-lg object-cover border border-[#F0B90B]/50"
            />
            <span className="font-display text-sm sm:text-base font-bold tracking-wide text-[#EAECEF]">
              <span className="text-[#F0B90B]">USA ADMIN</span> · {state.settings.siteTitle}
            </span>
            {tempAdminExpiresAt && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-md border border-[#F0B90B]/40 bg-[#F0B90B]/15 px-2 py-0.5 text-[11px] font-semibold text-[#F0B90B]">
                <Clock className="h-3 w-3" />
                Temp Admin · Ends{' '}
                {new Date(tempAdminExpiresAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3139] bg-[#1E2329] px-3 py-1.5 text-xs font-medium text-[#EAECEF] hover:border-[#F0B90B] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#F0B90B]" />
              <span>Live Site</span>
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E2329] border border-[#2B3139] px-3 py-1.5 text-xs font-medium text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-60">
          <nav className="bn-3d-card flex flex-row gap-1 overflow-x-auto rounded-xl p-2 lg:flex-col">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  if (item.id === 'settings') setDraft(state.settings);
                  if (item.id === 'bonus') {
                    setBonusDraft({
                      signUpBonusEnabled: state.settings.signUpBonusEnabled,
                      signUpBonusBtc: state.settings.signUpBonusBtc,
                      signUpBonusUsdt: state.settings.signUpBonusUsdt,
                      promoBannerTitle: state.settings.promoBannerTitle,
                      promoBannerSubtitle: state.settings.promoBannerSubtitle,
                    });
                  }
                }}
                className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  section === item.id
                    ? 'bg-[#F0B90B] text-[#0B0E11] font-bold shadow-[0_6px_14px_-4px_rgba(240,185,11,0.45)]'
                    : 'text-[#848E9C] hover:bg-[#1E2329] hover:text-[#EAECEF]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      section === item.id ? 'text-[#0B0E11] font-bold' : 'text-[#F0B90B]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        <motion.main
          key={section}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="min-w-0 flex-1 space-y-6"
        >
          {/* OVERVIEW */}
          {section === 'overview' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card3D className="p-4" delay={0}>
                  <p className="text-xs text-[#848E9C]">Pending Deposits</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#0ECB81] tabular-nums">
                    {pendingDeposits.length}
                  </p>
                </Card3D>
                <Card3D gold className="p-4" delay={0.04}>
                  <p className="text-xs text-[#848E9C]">Pending Withdrawals</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#F0B90B] tabular-nums">
                    {pendingWithdrawals.length}
                  </p>
                </Card3D>
                <Card3D className="p-4" delay={0.08}>
                  <p className="text-xs text-[#848E9C]">Open Support Tickets</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#F0B90B] tabular-nums">
                    {openTickets.length}
                  </p>
                </Card3D>
                <Card3D gold className="p-4" delay={0.12}>
                  <p className="text-xs text-[#848E9C]">Total User USDT</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-[#EAECEF] tabular-nums">
                    ${totalUserUsdt.toLocaleString()}
                  </p>
                </Card3D>
              </div>

              {/* Individual or All-User Notification Sender */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!notiTitle.trim() || !notiBody.trim()) return;
                  sendNotification(notiTitle, notiBody, notiTargetUserId);
                  setNotiTitle('');
                  setNotiBody('');
                }}
                className="rounded-xl border border-[#2B3139] bg-[#181A20] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Bell className="h-4 w-4 text-[#F0B90B]" />
                    <span>Send Notification (All Users or Specific User)</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <select
                    value={notiTargetUserId}
                    onChange={(e) => setNotiTargetUserId(e.target.value)}
                    className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                  >
                    <option value="all">All Users (Broadcast)</option>
                    {state.users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={notiTitle}
                    onChange={(e) => setNotiTitle(e.target.value)}
                    placeholder="Notification title"
                    className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={notiBody}
                    onChange={(e) => setNotiBody(e.target.value)}
                    placeholder="Message body"
                    className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#F0B90B] px-4 py-2 text-xs font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                  >
                    Send Notification
                  </button>
                </div>
              </form>
            </>
          )}

          {/* USERS & KYC */}
          {section === 'users' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newUserEmail.trim()) return;
                  registerUser(
                    newUserName,
                    newUserEmail,
                    newUserPassword || 'password123',
                    '',
                    true
                  );
                  setNewUserName('');
                  setNewUserEmail('');
                  setNewUserPassword('password123');
                }}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#2B3139] bg-[#181A20] p-4 sm:grid-cols-4"
              >
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Full Name"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                />
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Email Address"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="Password (min 6)"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0ECB81] px-4 py-2 text-xs font-bold text-[#0B0E11] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add User (Level 0)</span>
                </button>
              </form>

              <div className="rounded-xl border border-[#2B3139] bg-[#181A20]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B3139] px-4 py-3">
                  <h2 className="text-sm font-semibold text-white">
                    Users Management ({state.users.length})
                  </h2>
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, email or referral..."
                    className="w-full sm:w-72 rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-1.5 text-xs text-white focus:border-[#F0B90B] focus:outline-none"
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#2B3139] text-[11px] uppercase tracking-wider text-[#848E9C]">
                        <th className="px-4 py-3">User</th>
                        <th className="px-4 py-3">Balance</th>
                        <th className="px-4 py-3">Level</th>
                        <th className="px-4 py-3">Credit</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Referral</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2B3139]/70">
                      {state.users
                        .filter((u) => {
                          const q = userSearch.trim().toLowerCase();
                          return (
                            !q ||
                            u.name.toLowerCase().includes(q) ||
                            u.email.toLowerCase().includes(q) ||
                            u.uid.includes(q) ||
                            (u.referredByCode || '').toLowerCase().includes(q) ||
                            u.invitationCode.toLowerCase().includes(q)
                          );
                        })
                        .map((u) => {
                          const hasKycDocs = Boolean(
                            u.kycFullName ||
                              u.kycFrontImage ||
                              u.kycBackImage ||
                              u.kycSelfieImage ||
                              u.kycStatus !== 'NONE'
                          );
                          return (
                            <tr key={u.id} className="hover:bg-white/[0.02]">
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5">
                                  <p className="font-semibold text-white">{u.name}</p>
                                  {(u.isAdmin ||
                                    (state.settings.adminEmails || [])
                                      .map((e) => e.trim().toLowerCase())
                                      .includes(u.email.trim().toLowerCase())) && (
                                    <span className="rounded bg-[#0ECB81]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#0ECB81]">
                                      ADMIN
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#848E9C]">{u.email}</p>
                                <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px]">
                                  <span className="text-zinc-500">UID {u.uid}</span>
                                  <span
                                    className={
                                      u.kycStatus === 'VERIFIED'
                                        ? 'text-[#0ECB81] font-bold'
                                        : u.kycStatus === 'PENDING'
                                        ? 'text-[#F0B90B] font-bold'
                                        : u.kycStatus === 'REJECTED'
                                        ? 'text-[#F6465D] font-bold'
                                        : 'text-zinc-500'
                                    }
                                  >
                                    KYC: {u.kycStatus}
                                  </span>
                                </div>
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5 font-mono tabular-nums">
                                  <button
                                    type="button"
                                    title="-$100 USDT"
                                    onClick={() => adjustUserBalance(u.id, 'USDT', -100)}
                                    className="rounded p-0.5 text-[#F6465D] hover:bg-zinc-800 cursor-pointer"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="font-semibold text-white">
                                    $
                                    {u.balances.USDT.toLocaleString('en-US', {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    })}
                                  </span>
                                  <button
                                    type="button"
                                    title="+$100 USDT"
                                    onClick={() => adjustUserBalance(u.id, 'USDT', 100)}
                                    className="rounded p-0.5 text-[#0ECB81] hover:bg-zinc-800 cursor-pointer"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <p className="mt-0.5 font-mono text-[10px] text-[#F0B90B]">
                                  {u.balances.BTC.toFixed(4)} BTC
                                </p>
                              </td>

                              <td className="px-4 py-3.5">
                                <select
                                  value={u.level}
                                  onChange={(e) =>
                                    updateUserMeta(u.id, {
                                      level: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#F0B90B] focus:outline-none cursor-pointer"
                                >
                                  {levelOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5 font-mono tabular-nums">
                                  <button
                                    type="button"
                                    title="-5 Credit Score"
                                    onClick={() =>
                                      updateUserMeta(u.id, {
                                        creditScore: Math.max(0, u.creditScore - 5),
                                      })
                                    }
                                    className="rounded p-0.5 text-[#F6465D] hover:bg-zinc-800 cursor-pointer"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="font-semibold text-white">
                                    {u.creditScore}
                                  </span>
                                  <button
                                    type="button"
                                    title="+5 Credit Score"
                                    onClick={() =>
                                      updateUserMeta(u.id, {
                                        creditScore: Math.min(100, u.creditScore + 5),
                                      })
                                    }
                                    className="rounded p-0.5 text-[#0ECB81] hover:bg-zinc-800 cursor-pointer"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>

                              <td className="px-4 py-3.5">
                                <span
                                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                    u.status === 'active'
                                      ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                                      : 'bg-[#F6465D]/15 text-[#F6465D]'
                                  }`}
                                >
                                  {u.status === 'active' ? 'Active' : 'Frozen'}
                                </span>
                              </td>

                              <td className="px-4 py-3.5 font-mono text-[11px] text-zinc-300">
                                <p>{u.referredByCode || '—'}</p>
                                <p className="text-[10px] text-zinc-500">
                                  Own: {u.invitationCode}
                                </p>
                              </td>

                              <td className="px-4 py-3.5 text-right">
                                <div className="inline-flex flex-wrap justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openEditUserModal(u)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#0ECB81]/50 bg-[#0ECB81]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0ECB81] hover:bg-[#0ECB81]/20 cursor-pointer"
                                  >
                                    <Edit3 className="h-3 w-3" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDetailsUser(u)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-[#0B0E11] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-[#F0B90B] cursor-pointer"
                                  >
                                    <Eye className="h-3 w-3" />
                                    <span>Details</span>
                                  </button>
                                  {hasKycDocs && (
                                    <button
                                      type="button"
                                      onClick={() => setInspectKycUser(u)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#F0B90B]/50 bg-[#F0B90B]/10 px-2.5 py-1 text-[11px] font-semibold text-[#F0B90B] cursor-pointer"
                                    >
                                      <span>Docs</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateUserMeta(u.id, {
                                        status:
                                          u.status === 'active' ? 'suspended' : 'active',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-[#0B0E11] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 cursor-pointer"
                                  >
                                    <Snowflake className="h-3 w-3" />
                                    <span>{u.status === 'active' ? 'Freeze' : 'Unfreeze'}</span>
                                  </button>
                                  {confirmDeleteUserId === u.id ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        deleteUser(u.id);
                                        setConfirmDeleteUserId(null);
                                      }}
                                      className="inline-flex items-center gap-1 rounded-lg bg-[#F6465D] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                                    >
                                      Confirm?
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(u.id)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#F6465D]/40 bg-[#F6465D]/10 px-2.5 py-1 text-[11px] font-semibold text-[#F6465D] hover:bg-[#F6465D]/20 cursor-pointer"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                      <span>Delete</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SIGN-UP BONUS SECTION */}
          {section === 'bonus' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSettings(bonusDraft);
                }}
                className="rounded-xl border border-[#2B3139] bg-[#181A20] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B3139] pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Gift className="h-4 w-4 text-[#F0B90B]" />
                      <span>Sign-Up Welcome Bonus Configuration</span>
                    </h2>
                    <p className="text-[11px] text-[#848E9C]">
                      Control the automatic BTC & USDT bonus credited to every newly registered user and the Home promo banner.
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#F0B90B] px-4 py-1.5 text-xs font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                  >
                    Save Bonus Settings
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#2B3139] bg-[#0B0E11] px-4 py-3">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Automatic Sign-Up Bonus Status
                    </p>
                    <p className="text-[11px] text-[#848E9C]">
                      When enabled, new accounts automatically receive the BTC & USDT bonus below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBonusDraft({
                        ...bonusDraft,
                        signUpBonusEnabled: !bonusDraft.signUpBonusEnabled,
                      })
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      bonusDraft.signUpBonusEnabled
                        ? 'bg-[#0ECB81] text-[#0B0E11]'
                        : 'bg-zinc-800 text-[#848E9C]'
                    }`}
                  >
                    {bonusDraft.signUpBonusEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Welcome Bonus Amount (BTC)
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={bonusDraft.signUpBonusBtc}
                      onChange={(e) =>
                        setBonusDraft({
                          ...bonusDraft,
                          signUpBonusBtc: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-[#F0B90B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Welcome Bonus Amount (USDT)
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={bonusDraft.signUpBonusUsdt}
                      onChange={(e) =>
                        setBonusDraft({
                          ...bonusDraft,
                          signUpBonusUsdt: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-[#0ECB81]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Promo Banner Headline
                    </label>
                    <input
                      type="text"
                      value={bonusDraft.promoBannerTitle}
                      onChange={(e) =>
                        setBonusDraft({ ...bonusDraft, promoBannerTitle: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Promo Banner Subtitle
                    </label>
                    <input
                      type="text"
                      value={bonusDraft.promoBannerSubtitle}
                      onChange={(e) =>
                        setBonusDraft({
                          ...bonusDraft,
                          promoBannerSubtitle: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </form>

              <div className="rounded-xl border border-[#2B3139] bg-[#181A20]">
                <div className="border-b border-[#2B3139] px-4 py-3">
                  <h3 className="text-sm font-semibold text-white">
                    Per-User Sign-Up Bonus & BTC/USDT Editor
                  </h3>
                  <p className="text-[11px] text-[#848E9C]">
                    Directly edit any user&apos;s BTC or USDT bonus allocation or grant the active welcome bonus.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#2B3139] text-[11px] uppercase text-[#848E9C]">
                        <th className="px-4 py-3">User</th>
                        <th className="px-4 py-3">Edit BTC Balance</th>
                        <th className="px-4 py-3">Edit USDT Balance</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2B3139]/70">
                      {state.users.map((u) => {
                        const rowDraft = userBonusEdits[u.id] ?? {
                          btc: String(u.balances.BTC),
                          usdt: String(u.balances.USDT),
                        };
                        return (
                          <tr key={u.id}>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-white">{u.name}</p>
                              <p className="text-[11px] text-[#848E9C]">
                                {u.email} · Level {u.level}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                step="any"
                                min={0}
                                value={rowDraft.btc}
                                onChange={(e) =>
                                  setUserBonusEdits({
                                    ...userBonusEdits,
                                    [u.id]: { ...rowDraft, btc: e.target.value },
                                  })
                                }
                                className="w-28 rounded-lg border border-zinc-700 bg-[#0B0E11] px-2.5 py-1.5 font-mono text-xs text-[#F0B90B]"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                step="any"
                                min={0}
                                value={rowDraft.usdt}
                                onChange={(e) =>
                                  setUserBonusEdits({
                                    ...userBonusEdits,
                                    [u.id]: { ...rowDraft, usdt: e.target.value },
                                  })
                                }
                                className="w-32 rounded-lg border border-zinc-700 bg-[#0B0E11] px-2.5 py-1.5 font-mono text-xs text-[#0ECB81]"
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextBtc = Math.max(0, Number(rowDraft.btc) || 0);
                                    const nextUsdt = Math.max(0, Number(rowDraft.usdt) || 0);
                                    updateUserFull(u.id, {
                                      name: u.name,
                                      email: u.email,
                                      password: u.password,
                                      level: u.level,
                                      creditScore: u.creditScore,
                                      kycStatus: u.kycStatus,
                                      status: u.status,
                                      referredByCode: u.referredByCode || '',
                                      invitationCode: u.invitationCode,
                                      balances: {
                                        ...u.balances,
                                        BTC: nextBtc,
                                        USDT: nextUsdt,
                                      },
                                    });
                                  }}
                                  className="rounded-lg bg-[#F0B90B] px-3 py-1.5 text-[11px] font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                                >
                                  Save Bonus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    adjustUserBalance(
                                      u.id,
                                      'BTC',
                                      state.settings.signUpBonusBtc
                                    );
                                    if (state.settings.signUpBonusUsdt > 0) {
                                      adjustUserBalance(
                                        u.id,
                                        'USDT',
                                        state.settings.signUpBonusUsdt
                                      );
                                    }
                                    setUserBonusEdits((prev) => {
                                      const copy = { ...prev };
                                      delete copy[u.id];
                                      return copy;
                                    });
                                  }}
                                  className="rounded-lg border border-[#0ECB81]/50 bg-[#0ECB81]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#0ECB81] cursor-pointer"
                                >
                                  +Grant +{state.settings.signUpBonusBtc} BTC
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* REFERRAL CODES GENERATOR */}
          {section === 'referrals' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  generateReferralCode(customRefCode, refNote);
                  setCustomRefCode('');
                  setRefNote('');
                }}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#2B3139] bg-[#181A20] p-4 sm:grid-cols-3"
              >
                <input
                  type="text"
                  value={customRefCode}
                  onChange={(e) => setCustomRefCode(e.target.value.toUpperCase())}
                  placeholder="Custom Code (blank = auto generate)"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs uppercase text-white"
                />
                <input
                  type="text"
                  value={refNote}
                  onChange={(e) => setRefNote(e.target.value)}
                  placeholder="Note (e.g. VIP Client Invite)"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F0B90B] px-4 py-2 text-xs font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Generate Referral Code</span>
                </button>
              </form>

              <div className="rounded-xl border border-[#2B3139] bg-[#181A20] divide-y divide-[#2B3139]/70">
                {state.referralCodes.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-mono text-sm font-bold text-[#F0B90B]">{r.code}</p>
                      <p className="text-[11px] text-[#848E9C]">
                        {r.note} · Used {r.usedCount} times · {r.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(r.code);
                          notify(`Copied ${r.code}`, 'success');
                        }}
                        className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 text-zinc-200 cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleReferralCode(r.id)}
                        className={`rounded border px-2.5 py-1 cursor-pointer ${
                          r.active
                            ? 'border-[#0ECB81]/50 text-[#0ECB81]'
                            : 'border-zinc-700 text-zinc-500'
                        }`}
                      >
                        {r.active ? 'Active' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReferralCode(r.id)}
                        className="rounded border border-zinc-700 p-1.5 text-[#848E9C] hover:text-[#F6465D] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DEPOSITS */}
          {section === 'deposits' && (
            <div className="rounded-xl border border-[#2B3139] bg-[#181A20] overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[#848E9C]">
                    <th className="px-4 py-3">ID / User</th>
                    <th className="px-4 py-3">Asset</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">20% Cashback</th>
                    <th className="px-4 py-3">Screenshot Proof</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/70">
                  {state.deposits.map((d) => {
                    const usdVal = getDepositUsdValue(d);
                    const qualifies = usdVal >= state.settings.depositCashbackThresholdUsdt;
                    const expectedCashback = qualifies
                      ? Number(((usdVal * state.settings.depositCashbackPercent) / 100).toFixed(2))
                      : 0;
                    return (
                      <tr key={d.id}>
                        <td className="px-4 py-3">
                          <p className="font-mono text-zinc-300">{d.id}</p>
                          <p className="text-[11px] text-zinc-500">{d.userEmail}</p>
                        </td>
                        <td className="px-4 py-3 text-white">
                          {d.asset} ({d.network})
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-white tabular-nums">
                          {d.amount}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {d.cashbackUsdt && d.cashbackUsdt > 0 ? (
                            <span className="text-[#0ECB81] font-semibold">
                              +${d.cashbackUsdt} Paid
                            </span>
                          ) : qualifies ? (
                            <span className="text-[#F0B90B]">+${expectedCashback} Eligible</span>
                          ) : (
                            <span className="text-zinc-600">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {d.screenshotUrl ? (
                            <button
                              type="button"
                              onClick={() => setInspectDeposit(d)}
                              className="inline-flex items-center gap-2 rounded-lg border border-[#F0B90B]/40 bg-[#F0B90B]/10 px-2 py-1 text-[11px] font-semibold text-[#F0B90B] hover:border-[#F0B90B] cursor-pointer"
                            >
                              <img
                                src={d.screenshotUrl}
                                alt="Proof thumbnail"
                                className="h-5 w-5 rounded object-cover"
                              />
                              <span>View Proof</span>
                            </button>
                          ) : (
                            <span className="text-zinc-600">No screenshot</span>
                          )}
                        </td>
                        <td className="px-4 py-3 capitalize">
                          <span
                            className={
                              d.status === 'approved'
                                ? 'text-[#0ECB81] font-semibold'
                                : d.status === 'pending'
                                ? 'text-[#F0B90B] font-semibold'
                                : 'text-[#F6465D] font-semibold'
                            }
                          >
                            {d.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {d.status === 'pending' ? (
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                onClick={() => approveDeposit(d.id)}
                                className="rounded bg-[#0ECB81] px-2.5 py-1 font-bold text-[#0B0E11] cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => rejectDeposit(d.id)}
                                className="rounded border border-zinc-700 px-2.5 py-1 text-zinc-300 cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-zinc-600">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* WITHDRAWALS */}
          {section === 'withdrawals' && (
            <div className="rounded-xl border border-[#2B3139] bg-[#181A20] overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[#848E9C]">
                    <th className="px-4 py-3">ID / User</th>
                    <th className="px-4 py-3">Destination</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/70">
                  {state.withdrawals.map((w) => (
                    <tr key={w.id}>
                      <td className="px-4 py-3">
                        <p className="font-mono text-zinc-300">{w.id}</p>
                        <p className="text-[11px] text-zinc-500">{w.userEmail}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#848E9C]">{w.address}</td>
                      <td className="px-4 py-3 text-right font-mono text-white tabular-nums">
                        {w.amount} {w.asset}
                      </td>
                      <td className="px-4 py-3 capitalize">
                        {w.status === 'paid' && (
                          <span className="inline-flex items-center gap-1 text-[#0ECB81]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                          </span>
                        )}
                        {w.status === 'pending' && (
                          <span className="text-[#F0B90B]">Pending</span>
                        )}
                        {w.status === 'rejected' && (
                          <span className="inline-flex items-center gap-1 text-[#F6465D]">
                            <XCircle className="h-3.5 w-3.5" /> Rejected
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {w.status === 'pending' ? (
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => approveWithdrawal(w.id)}
                              className="rounded bg-[#F0B90B] px-2.5 py-1 font-bold text-[#0B0E11] cursor-pointer"
                            >
                              Approve & Pay
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectWithdrawal(w.id)}
                              className="rounded border border-zinc-700 px-2.5 py-1 text-zinc-300 cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TRADE ORDERS CONTROL */}
          {section === 'orders' && (
            <div className="rounded-xl border border-[#2B3139] bg-[#181A20] overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[#848E9C]">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Pair / Side</th>
                    <th className="px-4 py-3 text-right">Entry Price</th>
                    <th className="px-4 py-3 text-right">Amount (USDT)</th>
                    <th className="px-4 py-3 text-right">Yield %</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/70">
                  {state.trades.map((t) => {
                    const isEditing = editingOrderId === t.id;
                    return (
                      <tr key={t.id}>
                        <td className="px-4 py-3 font-mono text-zinc-300">{t.id}</td>
                        <td className="px-4 py-3">
                          {isEditing ? (
                            <select
                              value={orderDraft.side}
                              onChange={(e) =>
                                setOrderDraft({
                                  ...orderDraft,
                                  side: e.target.value as 'buy' | 'sell',
                                })
                              }
                              className="rounded border border-zinc-700 bg-[#0B0E11] px-2 py-1 text-xs text-white"
                            >
                              <option value="buy">BUY {t.pair}</option>
                              <option value="sell">SELL {t.pair}</option>
                            </select>
                          ) : (
                            <>
                              <span
                                className={`uppercase font-bold ${
                                  t.side === 'buy' ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                }`}
                              >
                                {t.side} {t.pair}
                              </span>
                              <p className="text-[11px] text-zinc-500">
                                {t.durationLabel || 'Spot'}
                              </p>
                            </>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-white tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={orderDraft.price}
                              onChange={(e) =>
                                setOrderDraft({ ...orderDraft, price: e.target.value })
                              }
                              className="w-24 rounded border border-zinc-700 bg-[#0B0E11] px-2 py-1 text-right font-mono text-xs text-white"
                            />
                          ) : (
                            formatPrice(t.price)
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-white tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={orderDraft.totalUsdt}
                              onChange={(e) =>
                                setOrderDraft({ ...orderDraft, totalUsdt: e.target.value })
                              }
                              className="w-24 rounded border border-[#F0B90B] bg-[#0B0E11] px-2 py-1 text-right font-mono text-xs text-white"
                            />
                          ) : (
                            `$${t.totalUsdt.toFixed(2)}`
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[#F0B90B] tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={orderDraft.yieldPercent}
                              onChange={(e) =>
                                setOrderDraft({ ...orderDraft, yieldPercent: e.target.value })
                              }
                              className="w-16 rounded border border-zinc-700 bg-[#0B0E11] px-2 py-1 text-right font-mono text-xs text-white"
                            />
                          ) : (
                            `${t.yieldPercent ?? 0}%`
                          )}
                        </td>
                        <td className="px-4 py-3 uppercase font-semibold">
                          <span
                            className={
                              t.status === 'lost'
                                ? 'text-[#F6465D]'
                                : t.status === 'open'
                                ? 'text-[#F0B90B]'
                                : 'text-[#0ECB81]'
                            }
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveEditOrder(t.id)}
                                  className="rounded bg-[#0ECB81] px-2.5 py-1 font-bold text-[#0B0E11] cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingOrderId(null)}
                                  className="rounded border border-zinc-700 px-2.5 py-1 text-zinc-300 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => beginEditOrder(t)}
                                  className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2 py-1 text-zinc-200 hover:border-[#F0B90B] cursor-pointer"
                                >
                                  <Edit3 className="h-3 w-3" />
                                  <span>Edit</span>
                                </button>
                                {t.status === 'open' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => settleTradeOrder(t.id, 'won')}
                                      className="rounded bg-[#0ECB81] px-2.5 py-1 font-bold text-[#0B0E11] cursor-pointer"
                                    >
                                      Win
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => settleTradeOrder(t.id, 'lost')}
                                      className="rounded bg-[#F6465D] px-2.5 py-1 font-bold text-white cursor-pointer"
                                    >
                                      Loss
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* SUPPORT TICKETS */}
          {section === 'tickets' && (
            <div className="space-y-3">
              {state.tickets.length === 0 ? (
                <div className="rounded-xl border border-[#2B3139] bg-[#181A20] p-8 text-center text-xs text-zinc-500">
                  No support tickets submitted yet.
                </div>
              ) : (
                state.tickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-[#2B3139] bg-[#181A20] p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B3139] pb-2">
                      <div>
                        <span className="font-mono font-bold text-[#F0B90B]">{t.id}</span> ·{' '}
                        <span className="font-semibold text-white">{t.subject}</span>
                        <p className="text-[11px] text-[#848E9C]">
                          {t.userEmail} · {t.createdAt}
                        </p>
                      </div>
                      <span
                        className={`uppercase font-mono font-bold ${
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

                    <p className="text-zinc-200">{t.message}</p>

                    {t.adminReply && (
                      <div className="rounded-lg border border-[#0ECB81]/30 bg-[#0ECB81]/10 p-2.5 text-zinc-200">
                        <span className="font-semibold text-[#0ECB81]">Current Reply: </span>
                        {t.adminReply}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={ticketReplies[t.id] ?? ''}
                        onChange={(e) =>
                          setTicketReplies({ ...ticketReplies, [t.id]: e.target.value })
                        }
                        placeholder="Write reply to user..."
                        className="flex-1 rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const reply = ticketReplies[t.id] || '';
                          if (!reply.trim()) return;
                          replySupportTicket(t.id, reply, 'replied');
                          setTicketReplies({ ...ticketReplies, [t.id]: '' });
                        }}
                        className="rounded-lg bg-[#0ECB81] px-3 py-2 font-bold text-[#0B0E11] cursor-pointer"
                      >
                        Send Reply
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          replySupportTicket(t.id, t.adminReply || 'Resolved by USA Support.', 'closed')
                        }
                        className="rounded-lg border border-zinc-700 px-3 py-2 text-zinc-300 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* STAKING PLANS CRUD */}
          {section === 'plans' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!planForm.name.trim()) return;
                  if (editingPlanId) {
                    updatePlan(editingPlanId, planForm);
                    setEditingPlanId(null);
                  } else {
                    createPlan(planForm);
                  }
                  setPlanForm({
                    name: '',
                    subtitle: '14-Day Mining Pool',
                    asset: 'USDT',
                    dailyYieldPercent: 1.6,
                    durationDays: 14,
                    minAmountUsdt: 200,
                    maxAmountUsdt: 50000,
                    hashrateEquivalent: '100 TH/s',
                    featured: false,
                    active: true,
                  });
                }}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#2B3139] bg-[#181A20] p-4 sm:grid-cols-3"
              >
                <input
                  type="text"
                  required
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  placeholder="Plan Name"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  step="0.05"
                  required
                  value={planForm.dailyYieldPercent}
                  onChange={(e) =>
                    setPlanForm({
                      ...planForm,
                      dailyYieldPercent: Number(e.target.value) || 1,
                    })
                  }
                  placeholder="Daily Yield %"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-white"
                />
                <input
                  type="number"
                  required
                  value={planForm.durationDays}
                  onChange={(e) =>
                    setPlanForm({
                      ...planForm,
                      durationDays: Number(e.target.value) || 7,
                    })
                  }
                  placeholder="Duration Days"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-white"
                />
                <input
                  type="number"
                  required
                  value={planForm.minAmountUsdt}
                  onChange={(e) =>
                    setPlanForm({
                      ...planForm,
                      minAmountUsdt: Number(e.target.value) || 50,
                    })
                  }
                  placeholder="Min USDT"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-white"
                />
                <input
                  type="text"
                  value={planForm.hashrateEquivalent}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, hashrateEquivalent: e.target.value })
                  }
                  placeholder="Hashrate (e.g. 200 TH/s)"
                  className="rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#F0B90B] px-4 py-2 text-xs font-bold text-[#0B0E11] cursor-pointer"
                >
                  {editingPlanId ? 'Update Plan' : 'Create Plan'}
                </button>
              </form>

              <div className="rounded-xl border border-[#2B3139] bg-[#181A20] divide-y divide-[#2B3139]/70">
                {state.plans.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{p.name}</p>
                      <p className="font-mono text-[#848E9C]">
                        {p.dailyYieldPercent}%/day · {p.durationDays}d · Min ${p.minAmountUsdt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updatePlan(p.id, { active: !p.active })}
                        className={`rounded border px-2.5 py-1 cursor-pointer ${
                          p.active
                            ? 'border-[#0ECB81]/50 text-[#0ECB81]'
                            : 'border-zinc-700 text-zinc-500'
                        }`}
                      >
                        {p.active ? 'Visible' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPlanId(p.id);
                          setPlanForm({
                            name: p.name,
                            subtitle: p.subtitle,
                            asset: p.asset,
                            dailyYieldPercent: p.dailyYieldPercent,
                            durationDays: p.durationDays,
                            minAmountUsdt: p.minAmountUsdt,
                            maxAmountUsdt: p.maxAmountUsdt,
                            hashrateEquivalent: p.hashrateEquivalent,
                            featured: p.featured,
                            active: p.active,
                          });
                        }}
                        className="rounded border border-zinc-700 px-2.5 py-1 text-zinc-200 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePlan(p.id)}
                        className="rounded border border-zinc-700 p-1.5 text-[#848E9C] hover:text-[#F6465D] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MARKETS */}
          {section === 'markets' && (
            <div className="rounded-xl border border-[#2B3139] bg-[#181A20] p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
                <h2 className="text-sm font-semibold text-white">
                  Live Auto Market Ticker Control
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({ useLiveMarketFeed: !state.settings.useLiveMarketFeed })
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    state.settings.useLiveMarketFeed
                      ? 'bg-[#0ECB81] text-[#0B0E11]'
                      : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  {state.settings.useLiveMarketFeed ? 'Auto Live Feed: ON' : 'Auto Live Feed: OFF'}
                </button>
              </div>
              <div className="divide-y divide-[#2B3139]/70">
                {state.markets.map((m) => (
                  <div
                    key={m.symbol}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-white">{m.symbol}</span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-zinc-300">{formatPrice(m.lastPrice)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateMarketPrice(
                            m.symbol,
                            Number((m.lastPrice * 1.01).toFixed(4)),
                            Number((m.change24h + 1).toFixed(2))
                          )
                        }
                        className="rounded border border-zinc-700 px-2 py-1 text-[#0ECB81] cursor-pointer"
                      >
                        +1%
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateMarketPrice(
                            m.symbol,
                            Number((m.lastPrice * 0.99).toFixed(4)),
                            Number((m.change24h - 1).toFixed(2))
                          )
                        }
                        className="rounded border border-zinc-700 px-2 py-1 text-[#F6465D] cursor-pointer"
                      >
                        -1%
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS & DEPLOY */}
          {section === 'settings' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSettings(draft);
                }}
                className="rounded-xl border border-[#2B3139] bg-[#181A20] p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      USA Platform, Bonus, Cashback & Wallet Settings
                    </h2>
                    <p className="text-[11px] text-[#848E9C]">
                      Region: {state.settings.country} · Language: {state.settings.language} (Locked)
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#F0B90B] px-4 py-1.5 text-xs font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                  >
                    Save Settings
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#848E9C]">App Header Title</label>
                    <input
                      type="text"
                      value={draft.siteTitle}
                      onChange={(e) => setDraft({ ...draft, siteTitle: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Sign-Up Bonus (BTC)
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={draft.signUpBonusBtc}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          signUpBonusBtc: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-[#F0B90B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Deposit Cashback Threshold (USDT)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draft.depositCashbackThresholdUsdt}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          depositCashbackThresholdUsdt: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-[#0ECB81]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Deposit Cashback Percent (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={draft.depositCashbackPercent}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          depositCashbackPercent: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-[#0ECB81]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">Promo Banner Title</label>
                    <input
                      type="text"
                      value={draft.promoBannerTitle}
                      onChange={(e) =>
                        setDraft({ ...draft, promoBannerTitle: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      Promo Banner Subtitle
                    </label>
                    <input
                      type="text"
                      value={draft.promoBannerSubtitle}
                      onChange={(e) =>
                        setDraft({ ...draft, promoBannerSubtitle: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">Support Email</label>
                    <input
                      type="text"
                      value={draft.supportEmail}
                      onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">Support Telegram</label>
                    <input
                      type="text"
                      value={draft.supportTelegram}
                      onChange={(e) =>
                        setDraft({ ...draft, supportTelegram: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      USDT (TRC-20) Deposit Wallet
                    </label>
                    <input
                      type="text"
                      value={draft.depositUsdtTrc20}
                      onChange={(e) =>
                        setDraft({ ...draft, depositUsdtTrc20: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">BTC Deposit Wallet</label>
                    <input
                      type="text"
                      value={draft.depositBtc}
                      onChange={(e) => setDraft({ ...draft, depositBtc: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">
                      ETH (ERC-20) Deposit Wallet
                    </label>
                    <input
                      type="text"
                      value={draft.depositEthErc20}
                      onChange={(e) =>
                        setDraft({ ...draft, depositEthErc20: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">Admin Username</label>
                    <input
                      type="text"
                      value={draft.adminUsername}
                      onChange={(e) =>
                        setDraft({ ...draft, adminUsername: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#848E9C]">Admin Password</label>
                    <input
                      type="text"
                      value={draft.adminPassword}
                      onChange={(e) =>
                        setDraft({ ...draft, adminPassword: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#848E9C]">
                      Admin Button Access Emails (comma-separated — only these emails see ADMIN PANEL)
                    </label>
                    <input
                      type="text"
                      value={(draft.adminEmails || []).join(', ')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          adminEmails: e.target.value
                            .split(',')
                            .map((s) => s.trim().toLowerCase())
                            .filter(Boolean),
                        })
                      }
                      placeholder="admin@domain.com, owner@domain.com"
                      className="mt-1 w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                </div>
              </form>

              <div className="rounded-xl border border-[#F0B90B]/35 bg-[#181A20] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Link2 className="h-4 w-4 text-[#F0B90B]" />
                      <span>Temporary Admin Access Link</span>
                    </h3>
                    <p className="text-xs text-[#848E9C] mt-0.5">
                      Share an expiring link that opens Admin Panel directly without typing credentials.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={tempLinkHours}
                    onChange={(e) => setTempLinkHours(e.target.value as '1' | '24' | '168')}
                    className="rounded-lg border border-[#2B3139] bg-[#0B0E11] px-3 py-1.5 text-xs text-[#EAECEF] focus:border-[#F0B90B] focus:outline-none"
                  >
                    <option value="1">Valid 1 Hour</option>
                    <option value="24">Valid 24 Hours</option>
                    <option value="168">Valid 7 Days</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const hours = Number(tempLinkHours) || 24;
                      const expMs = Date.now() + hours * 60 * 60 * 1000;
                      const url = buildTempAdminUrl(
                        window.location.origin,
                        expMs,
                        state.settings.adminPassword
                      );
                      setGeneratedTempLink(url);
                      navigator.clipboard?.writeText(url).catch(() => undefined);
                      notify(`Temporary Admin link copied (valid ${hours}h)`, 'success');
                    }}
                    className="bn-3d-btn inline-flex items-center gap-1.5 rounded-lg bg-[#F0B90B] px-3.5 py-1.5 text-xs font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Generate &amp; Copy Temp Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      revokeTempAdminLinks();
                      setGeneratedTempLink('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F6465D]/45 bg-[#F6465D]/10 px-3 py-1.5 text-xs font-semibold text-[#F6465D] hover:bg-[#F6465D]/20 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Revoke All Temp Links</span>
                  </button>
                </div>
                {generatedTempLink && (
                  <div className="flex items-center gap-2 rounded-lg border border-[#2B3139] bg-[#0B0E11] p-2">
                    <input
                      type="text"
                      readOnly
                      value={generatedTempLink}
                      className="w-full bg-transparent font-mono text-[11px] text-[#EAECEF] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(generatedTempLink).catch(() => undefined);
                        notify('Link copied to clipboard', 'info');
                      }}
                      className="shrink-0 rounded-md border border-[#2B3139] px-2.5 py-1 text-[11px] font-semibold text-[#F0B90B] hover:border-[#F0B90B] cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#2B3139] bg-[#181A20] p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white">
                  Backup & GitHub / Hostinger Deployment
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetAllData}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F6465D]/45 bg-[#F6465D]/10 px-3 py-1.5 text-xs font-semibold text-[#F6465D] hover:bg-[#F6465D]/20 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={importJson}
                  onChange={(e) => setImportJson(e.target.value)}
                  placeholder="Paste backup JSON to restore..."
                  className="w-full rounded-lg border border-[#2B3139] bg-[#0B0E11] p-2.5 font-mono text-xs text-[#EAECEF]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = importJsonState(importJson);
                    if (!res.ok && res.error) notify(res.error, 'error');
                    else setImportJson('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3139] px-3 py-1.5 text-xs text-[#EAECEF] hover:border-[#F0B90B] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import JSON</span>
                </button>
              </div>
            </div>
          )}
        </motion.main>
      </div>

      {/* KYC INSPECTION MODAL */}
      {inspectKycUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-[#2B3139] bg-[#181A20] p-5 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  ID Card / License KYC Verification
                </h3>
                <p className="text-xs text-[#848E9C]">
                  {inspectKycUser.email} · UID {inspectKycUser.uid}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectKycUser(null)}
                className="p-1 text-[#848E9C] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3 text-xs">
              <div>
                <p className="text-zinc-500">Legal Name</p>
                <p className="font-semibold text-white">
                  {inspectKycUser.kycFullName || '—'}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Document Type</p>
                <p className="font-semibold text-white">
                  {inspectKycUser.kycDocType || '—'}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Document Number</p>
                <p className="font-mono font-semibold text-[#F0B90B]">
                  {inspectKycUser.kycDocNumber || '—'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-2.5 space-y-2">
                <p className="font-semibold text-zinc-300">Document Front</p>
                {inspectKycUser.kycFrontImage ? (
                  <img
                    src={inspectKycUser.kycFrontImage}
                    alt="Document Front"
                    className="h-40 w-full rounded-lg object-contain bg-black/40"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center text-zinc-600">
                    Not uploaded
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-2.5 space-y-2">
                <p className="font-semibold text-zinc-300">Document Back</p>
                {inspectKycUser.kycBackImage ? (
                  <img
                    src={inspectKycUser.kycBackImage}
                    alt="Document Back"
                    className="h-40 w-full rounded-lg object-contain bg-black/40"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center text-zinc-600">
                    Not uploaded
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-2.5 space-y-2">
                <p className="font-semibold text-zinc-300">Selfie With Document</p>
                {inspectKycUser.kycSelfieImage ? (
                  <img
                    src={inspectKycUser.kycSelfieImage}
                    alt="Selfie with Document"
                    className="h-40 w-full rounded-lg object-contain bg-black/40"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center text-zinc-600">
                    Not uploaded
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2B3139]">
              <button
                type="button"
                onClick={() => {
                  updateUserMeta(inspectKycUser.id, { kycStatus: 'REJECTED' });
                  setInspectKycUser(null);
                }}
                className="rounded-lg border border-[#F6465D]/60 px-4 py-2 text-xs font-bold text-[#F6465D] hover:bg-[#F6465D]/10 cursor-pointer"
              >
                Reject KYC
              </button>
              <button
                type="button"
                onClick={() => {
                  updateUserMeta(inspectKycUser.id, { kycStatus: 'VERIFIED' });
                  setInspectKycUser(null);
                }}
                className="rounded-lg bg-[#0ECB81] px-4 py-2 text-xs font-bold text-[#0B0E11] hover:bg-[#10dc8c] cursor-pointer"
              >
                Verify & Approve KYC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEPOSIT SCREENSHOT PROOF MODAL */}
      {inspectDeposit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#2B3139] bg-[#181A20] p-5 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Deposit Screenshot Proof · {inspectDeposit.id}
                </h3>
                <p className="text-xs text-[#848E9C]">
                  {inspectDeposit.userEmail} · {inspectDeposit.amount} {inspectDeposit.asset} (
                  {inspectDeposit.network})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectDeposit(null)}
                className="p-1 text-[#848E9C] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3 text-xs font-mono text-zinc-300">
              TX Hash: {inspectDeposit.txHash}
            </div>

            {inspectDeposit.screenshotUrl && (
              <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-2">
                <img
                  src={inspectDeposit.screenshotUrl}
                  alt="Deposit Payment Proof"
                  className="mx-auto max-h-96 rounded-lg object-contain"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2B3139]">
              {inspectDeposit.status === 'pending' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      rejectDeposit(inspectDeposit.id);
                      setInspectDeposit(null);
                    }}
                    className="rounded-lg border border-[#F6465D]/60 px-4 py-2 text-xs font-bold text-[#F6465D] cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      approveDeposit(inspectDeposit.id);
                      setInspectDeposit(null);
                    }}
                    className="rounded-lg bg-[#0ECB81] px-4 py-2 text-xs font-bold text-[#0B0E11] cursor-pointer"
                  >
                    Approve & Credit Balance
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setInspectDeposit(null)}
                  className="rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULL EDIT USER MODAL (EDIT EVERYTHING) */}
      {editingUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUserFull(editingUserId, editUserDraft);
              setEditingUserId(null);
            }}
            className="w-full max-w-2xl rounded-2xl border border-[#2B3139] bg-[#181A20] p-5 max-h-[92vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Edit User Profile & Balances
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Update account details, level (0–5), credit, KYC, password & all coin balances
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUserId(null)}
                className="p-1 text-[#848E9C] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#848E9C] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editUserDraft.name}
                  onChange={(e) =>
                    setEditUserDraft({ ...editUserDraft, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editUserDraft.email}
                  onChange={(e) =>
                    setEditUserDraft({ ...editUserDraft, email: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">Password</label>
                <input
                  type="text"
                  required
                  value={editUserDraft.password}
                  onChange={(e) =>
                    setEditUserDraft({ ...editUserDraft, password: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">Account Level (0–5)</label>
                <select
                  value={editUserDraft.level}
                  onChange={(e) =>
                    setEditUserDraft({
                      ...editUserDraft,
                      level: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-white"
                >
                  {levelOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">Credit Score (0–100)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editUserDraft.creditScore}
                  onChange={(e) =>
                    setEditUserDraft({
                      ...editUserDraft,
                      creditScore: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">KYC Verification Status</label>
                <select
                  value={editUserDraft.kycStatus}
                  onChange={(e) =>
                    setEditUserDraft({
                      ...editUserDraft,
                      kycStatus: e.target.value as UserAccount['kycStatus'],
                    })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-white"
                >
                  <option value="NONE">NONE</option>
                  <option value="PENDING">PENDING</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">Account Status</label>
                <select
                  value={editUserDraft.status}
                  onChange={(e) =>
                    setEditUserDraft({
                      ...editUserDraft,
                      status: e.target.value as UserAccount['status'],
                    })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-white"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Frozen / Suspended</option>
                </select>
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">Referred By Code</label>
                <input
                  type="text"
                  value={editUserDraft.referredByCode}
                  onChange={(e) =>
                    setEditUserDraft({
                      ...editUserDraft,
                      referredByCode: e.target.value.toUpperCase(),
                    })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono uppercase text-white"
                />
              </div>
              <div>
                <label className="block text-[#848E9C] mb-1">Own Invitation Code</label>
                <input
                  type="text"
                  value={editUserDraft.invitationCode}
                  onChange={(e) =>
                    setEditUserDraft({
                      ...editUserDraft,
                      invitationCode: e.target.value.toUpperCase(),
                    })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 font-mono uppercase text-white"
                />
              </div>
              <div>
                <label className="block text-[#F0B90B] mb-1">Admin Panel Access</label>
                <select
                  value={editUserDraft.isAdmin ? 'yes' : 'no'}
                  onChange={(e) =>
                    setEditUserDraft({
                      ...editUserDraft,
                      isAdmin: e.target.value === 'yes',
                    })
                  }
                  className="w-full rounded-lg border border-zinc-700 bg-[#0B0E11] px-3 py-2 text-white"
                >
                  <option value="no">No — Standard User</option>
                  <option value="yes">Yes — Show ADMIN PANEL Button</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3.5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F0B90B]">
                Wallet Balances
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                {(['USDT', 'BTC', 'ETH', 'BNB', 'SOL'] as (keyof UserBalances)[]).map(
                  (asset) => (
                    <div key={asset}>
                      <label className="block text-[#848E9C] mb-1">{asset}</label>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        value={editUserDraft.balances[asset]}
                        onChange={(e) =>
                          setEditUserDraft({
                            ...editUserDraft,
                            balances: {
                              ...editUserDraft.balances,
                              [asset]: Math.max(0, Number(e.target.value) || 0),
                            },
                          })
                        }
                        className="w-full rounded-lg border border-zinc-700 bg-[#181A20] px-2.5 py-2 font-mono text-white"
                      />
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2B3139]">
              <button
                type="button"
                onClick={() => setEditingUserId(null)}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#0ECB81] px-4 py-2 text-xs font-bold text-[#0B0E11] hover:bg-[#10dc8c] cursor-pointer"
              >
                Save All Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* USER DETAILS MODAL */}
      {detailsUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#2B3139] bg-[#181A20] p-5 max-h-[90vh] overflow-y-auto space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  User Account Details
                </h3>
                <p className="text-[#848E9C]">
                  {detailsUser.name} · {detailsUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                className="p-1 text-[#848E9C] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3">
              <div>
                <p className="text-zinc-500">UID</p>
                <p className="font-mono font-bold text-white">{detailsUser.uid}</p>
              </div>
              <div>
                <p className="text-zinc-500">Level</p>
                <p className="font-bold text-[#F0B90B]">Level {detailsUser.level}</p>
              </div>
              <div>
                <p className="text-zinc-500">Credit Score</p>
                <p className="font-mono font-bold text-[#0ECB81]">{detailsUser.creditScore}</p>
              </div>
              <div>
                <p className="text-zinc-500">Status</p>
                <p className="font-bold text-white uppercase">{detailsUser.status}</p>
              </div>
              <div>
                <p className="text-zinc-500">Joined</p>
                <p className="font-mono text-zinc-300">{detailsUser.joinedAt}</p>
              </div>
              <div>
                <p className="text-zinc-500">Country</p>
                <p className="text-zinc-300">{detailsUser.country}</p>
              </div>
              <div>
                <p className="text-zinc-500">Referred By</p>
                <p className="font-mono text-zinc-200">{detailsUser.referredByCode || '—'}</p>
              </div>
              <div>
                <p className="text-zinc-500">Invite Code</p>
                <p className="font-mono text-zinc-200">{detailsUser.invitationCode}</p>
              </div>
              <div>
                <p className="text-zinc-500">Password</p>
                <p className="font-mono text-zinc-300">{detailsUser.password}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3 space-y-2">
              <p className="font-semibold text-zinc-300">Asset Balances</p>
              <div className="grid grid-cols-5 gap-2 font-mono text-center">
                {(['USDT', 'BTC', 'ETH', 'BNB', 'SOL'] as (keyof UserBalances)[]).map(
                  (asset) => (
                    <div key={asset} className="rounded-lg border border-[#2B3139] p-2">
                      <p className="text-[10px] text-zinc-500">{asset}</p>
                      <p className="font-bold text-white">
                        {detailsUser.balances[asset].toFixed(asset === 'USDT' ? 2 : 4)}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3 space-y-1.5">
              <p className="font-semibold text-zinc-300">Saved Withdrawal Addresses</p>
              <p className="font-mono text-[11px] text-[#848E9C]">
                USDT TRC-20: {detailsUser.savedAddresses.USDT_TRC20 || 'Not set'}
              </p>
              <p className="font-mono text-[11px] text-[#848E9C]">
                BTC: {detailsUser.savedAddresses.BTC || 'Not set'}
              </p>
              <p className="font-mono text-[11px] text-[#848E9C]">
                ETH ERC-20: {detailsUser.savedAddresses.ETH_ERC20 || 'Not set'}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center rounded-xl border border-[#2B3139] bg-[#0B0E11] p-3">
              <div>
                <p className="text-[10px] text-zinc-500">Deposits</p>
                <p className="font-mono font-bold text-white">
                  {state.deposits.filter((d) => d.userId === detailsUser.id).length}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500">Withdrawals</p>
                <p className="font-mono font-bold text-white">
                  {state.withdrawals.filter((w) => w.userId === detailsUser.id).length}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500">Trades</p>
                <p className="font-mono font-bold text-white">
                  {state.trades.filter((t) => t.userId === detailsUser.id).length}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500">Tickets</p>
                <p className="font-mono font-bold text-white">
                  {state.tickets.filter((t) => t.userId === detailsUser.id).length}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2B3139]">
              <button
                type="button"
                onClick={() => {
                  const target = detailsUser;
                  setDetailsUser(null);
                  openEditUserModal(target);
                }}
                className="rounded-lg bg-[#F0B90B] px-4 py-2 font-bold text-[#0B0E11] cursor-pointer"
              >
                Edit This User
              </button>
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                className="rounded-lg bg-zinc-800 px-4 py-2 font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
