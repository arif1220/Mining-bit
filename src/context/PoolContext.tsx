import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { INITIAL_POOL_STATE } from '../data/initialPoolData';
import { verifyTempAdminToken } from '../utils/tempAdmin';
import {
  AppTab,
  DepositRequest,
  NotificationItem,
  PoolAppState,
  ReferralCode,
  SavedAddresses,
  SiteSettings,
  StakingPlan,
  StakingPosition,
  SupportTicket,
  TradeOrder,
  UserAccount,
  UserBalances,
  WithdrawalRequest,
} from '../types/pool';

const STORAGE_KEY = 'btc_mining_pool_app_v5';
const ACTIVE_UID_KEY = 'btc_mining_pool_active_uid_v5';
const ADMIN_AUTH_KEY = 'btc_mining_pool_admin_v5';
const ADMIN_TEMP_EXP_KEY = 'btc_mining_pool_temp_admin_exp_v5';

function safeGetSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetSession(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function safeRemoveSession(key: string): void {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // ignore
  }
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface PoolContextValue {
  state: PoolAppState;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectedPairSymbol: string;
  setSelectedPairSymbol: (symbol: string) => void;
  isAdminAuthed: boolean;
  canAccessAdminButton: boolean;
  tempAdminExpiresAt: number | null;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  revokeTempAdminLinks: () => void;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;

  // User Auth & Profile
  activeUser: UserAccount | null;
  signInUser: (email: string, password: string) => { ok: boolean; error?: string };
  registerUser: (
    name: string,
    email: string,
    password: string,
    referralCode?: string,
    bypassReferralCheck?: boolean
  ) => { ok: boolean; error?: string };
  signOutUser: () => void;
  setActiveUserId: (userId: string) => void;
  submitKyc: (
    fullName: string,
    docType: string,
    docNumber: string,
    frontImage: string,
    backImage: string,
    selfieImage: string
  ) => void;
  saveWithdrawalAddresses: (addresses: SavedAddresses) => void;
  changeUserPassword: (currentPwd: string, newPwd: string) => { ok: boolean; error?: string };
  markNotificationsRead: () => void;

  // Support Tickets
  submitSupportTicket: (subject: string, message: string) => { ok: boolean; error?: string };
  replySupportTicket: (
    ticketId: string,
    adminReply: string,
    status?: SupportTicket['status']
  ) => void;

  // Trading, Rigs, Wallets & Staking
  submitDeposit: (
    asset: DepositRequest['asset'],
    network: string,
    amount: number,
    txHash: string,
    screenshotUrl?: string
  ) => { ok: boolean; error?: string };
  submitWithdrawal: (
    asset: WithdrawalRequest['asset'],
    network: string,
    address: string,
    amount: number
  ) => { ok: boolean; error?: string };
  startStaking: (planId: string, amountUsdt: number) => { ok: boolean; error?: string };
  executeOrder: (params: {
    pairSymbol: string;
    side: 'buy' | 'sell';
    orderType: 'spot' | 'timed';
    limitPrice: number;
    quantity: number;
    durationLabel?: string;
    yieldPercent?: number;
    amountUsdtOverride?: number;
  }) => { ok: boolean; error?: string };
  addRig: (name: string, model: string, hashrateTh: number) => void;
  toggleRig: (rigId: string) => void;

  // Admin actions
  updateSettings: (patch: Partial<SiteSettings>) => void;
  adjustUserBalance: (userId: string, asset: keyof UserBalances, delta: number) => void;
  updateUserMeta: (
    userId: string,
    patch: Partial<Pick<UserAccount, 'level' | 'creditScore' | 'kycStatus' | 'status' | 'isAdmin'>>
  ) => void;
  updateUserFull: (
    userId: string,
    patch: {
      name: string;
      email: string;
      password: string;
      level: number;
      creditScore: number;
      kycStatus: UserAccount['kycStatus'];
      status: UserAccount['status'];
      isAdmin?: boolean;
      referredByCode: string;
      invitationCode: string;
      balances: UserBalances;
    }
  ) => void;
  deleteUser: (userId: string) => void;
  generateReferralCode: (customCode?: string, note?: string) => void;
  toggleReferralCode: (id: string) => void;
  deleteReferralCode: (id: string) => void;
  approveDeposit: (depositId: string) => void;
  rejectDeposit: (depositId: string) => void;
  approveWithdrawal: (withdrawalId: string, customTxid?: string) => void;
  rejectWithdrawal: (withdrawalId: string) => void;
  settleTradeOrder: (orderId: string, outcome: 'won' | 'lost' | 'filled') => void;
  editTradeOrder: (
    orderId: string,
    patch: Partial<Pick<TradeOrder, 'totalUsdt' | 'price' | 'yieldPercent' | 'side' | 'amountBase'>>
  ) => void;
  createPlan: (plan: Omit<StakingPlan, 'id'>) => void;
  updatePlan: (id: string, patch: Partial<StakingPlan>) => void;
  deletePlan: (id: string) => void;
  updateMarketPrice: (symbol: string, lastPrice: number, change24h: number) => void;
  sendNotification: (title: string, body: string, targetUserId?: string) => void;
  importJsonState: (raw: string) => { ok: boolean; error?: string };
  resetAllData: () => void;
}

const PoolContext = createContext<PoolContextValue | null>(null);

function readActiveUid(): string | null {
  try {
    return localStorage.getItem(ACTIVE_UID_KEY) || null;
  } catch {
    return null;
  }
}

function writeActiveUid(uid: string | null): void {
  try {
    if (uid) localStorage.setItem(ACTIVE_UID_KEY, uid);
    else localStorage.removeItem(ACTIVE_UID_KEY);
  } catch {
    // ignore
  }
}

function loadState(): PoolAppState {
  const localUid = readActiveUid();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PoolAppState>;
      if (parsed && parsed.settings && Array.isArray(parsed.markets)) {
        const users = (parsed.users || INITIAL_POOL_STATE.users).map((u) => ({
          ...u,
          level: typeof u.level === 'number' ? Math.max(0, u.level) : 0,
          country: 'United States' as const,
        }));
        const validActiveUid =
          localUid && users.some((u) => u.id === localUid) ? localUid : null;
        return {
          ...INITIAL_POOL_STATE,
          ...parsed,
          activeUserId: validActiveUid,
          settings: {
            ...INITIAL_POOL_STATE.settings,
            ...parsed.settings,
            language: 'English',
            country: 'United States (USA)',
          },
          users,
          referralCodes: Array.isArray(parsed.referralCodes)
            ? parsed.referralCodes
            : INITIAL_POOL_STATE.referralCodes,
          tickets: Array.isArray(parsed.tickets) ? parsed.tickets : [],
        };
      }
    }
  } catch {
    // fallback
  }
  return { ...INITIAL_POOL_STATE, activeUserId: null };
}

function nowUtc(): string {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const h = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min} UTC`;
}

function randomHex(len: number): string {
  const c = '0123456789ABCDEF';
  let s = '';
  for (let i = 0; i < len; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
}

function roundMarketPrice(price: number): number {
  if (price >= 1000) return Number(price.toFixed(2));
  if (price >= 1) return Number(price.toFixed(3));
  if (price >= 0.1) return Number(price.toFixed(5));
  return Number(price.toFixed(6));
}

export const PoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PoolAppState>(loadState);
  const [activeTab, setActiveTabState] = useState<AppTab>(() => {
    const p = window.location.pathname.replace('/', '').toLowerCase();
    if (
      p === 'market' ||
      p === 'trade' ||
      p === 'features' ||
      p === 'wallets' ||
      p === 'account' ||
      p === 'admin'
    ) {
      return p;
    }
    return 'home';
  });
  const [selectedPairSymbol, setSelectedPairSymbol] = useState<string>('BTC/USDT');
  const [tempAdminExpiresAt, setTempAdminExpiresAt] = useState<number | null>(() => {
    const raw = safeGetSession(ADMIN_TEMP_EXP_KEY);
    if (!raw) return null;
    const exp = Number(raw);
    if (Number.isFinite(exp) && exp > Date.now()) return exp;
    safeRemoveSession(ADMIN_TEMP_EXP_KEY);
    return null;
  });
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(() => {
    const tempExpRaw = safeGetSession(ADMIN_TEMP_EXP_KEY);
    if (tempExpRaw) {
      const exp = Number(tempExpRaw);
      if (Number.isFinite(exp) && exp > Date.now()) return true;
      safeRemoveSession(ADMIN_TEMP_EXP_KEY);
      safeRemoveSession(ADMIN_AUTH_KEY);
      return false;
    }
    return safeGetSession(ADMIN_AUTH_KEY) === 'true';
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeUser =
    state.activeUserId
      ? state.users.find((u) => u.id === state.activeUserId) || null
      : null;

  const canAccessAdminButton = Boolean(
    isAdminAuthed ||
      (activeUser &&
        (activeUser.isAdmin === true ||
          (state.settings.adminEmails || [])
            .map((e) => e.trim().toLowerCase())
            .includes(activeUser.email.trim().toLowerCase())))
  );

  const notify = (text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setActiveTab = (tab: AppTab) => {
    setActiveTabState(tab);
    const target = tab === 'home' ? '/home' : `/${tab}`;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPop = () => {
      const p = window.location.pathname.replace('/', '').toLowerCase();
      if (
        p === 'market' ||
        p === 'trade' ||
        p === 'features' ||
        p === 'wallets' ||
        p === 'account' ||
        p === 'admin'
      ) {
        setActiveTabState(p);
      } else {
        setActiveTabState('home');
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Validate expiring temporary admin access links (?temp_key=...&exp=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tempKey = params.get('temp_key');
    const expParam = params.get('exp');
    if (!tempKey && !expParam) return;

    const expMs = Number(expParam);
    const ok = verifyTempAdminToken(
      tempKey,
      expMs,
      state.settings.adminPassword,
      state.settings.tempLinksRevokedBefore || 0
    );

    if (ok) {
      setIsAdminAuthed(true);
      setTempAdminExpiresAt(expMs);
      safeSetSession(ADMIN_AUTH_KEY, 'true');
      safeSetSession(ADMIN_TEMP_EXP_KEY, String(expMs));
      setActiveTabState('admin');
      window.history.replaceState({}, '', '/admin');
      notify('Temporary Admin session unlocked', 'success');
    } else {
      window.history.replaceState({}, '', window.location.pathname || '/admin');
      notify('Temporary Admin link is expired or revoked', 'error');
    }
    // Run once on initial page load with URL params
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-expire temporary admin session when timer hits expiry or links are revoked
  useEffect(() => {
    if (!tempAdminExpiresAt) return;
    const checkExpiry = () => {
      const revokedBefore = state.settings.tempLinksRevokedBefore || 0;
      if (Date.now() >= tempAdminExpiresAt || tempAdminExpiresAt <= revokedBefore) {
        setIsAdminAuthed(false);
        setTempAdminExpiresAt(null);
        safeRemoveSession(ADMIN_AUTH_KEY);
        safeRemoveSession(ADMIN_TEMP_EXP_KEY);
        notify('Temporary Admin session expired', 'info');
      }
    };
    checkExpiry();
    const timer = setInterval(checkExpiry, 15000);
    return () => clearInterval(timer);
  }, [tempAdminExpiresAt, state.settings.tempLinksRevokedBefore]);

  const pendingSyncRef = useRef<number>(0);
  const serverAvailableRef = useRef<boolean | null>(null);

  const applyServerSnapshot = (serverData: Partial<PoolAppState>) => {
    if (!serverData || !serverData.settings || !Array.isArray(serverData.users)) return;
    setState((prev) => {
      const localUid = readActiveUid() ?? prev.activeUserId;
      const validUid =
        localUid && serverData.users!.some((u) => u.id === localUid) ? localUid : null;
      return {
        ...prev,
        settingsUpdatedAt: serverData.settingsUpdatedAt ?? prev.settingsUpdatedAt,
        settings: {
          ...INITIAL_POOL_STATE.settings,
          ...serverData.settings,
          language: 'English',
          country: 'United States (USA)',
        },
        plans: Array.isArray(serverData.plans) ? serverData.plans : prev.plans,
        users: serverData.users!.map((u) => ({
          ...u,
          level: typeof u.level === 'number' ? Math.max(0, u.level) : 0,
          country: 'United States',
        })),
        referralCodes: Array.isArray(serverData.referralCodes)
          ? serverData.referralCodes
          : prev.referralCodes,
        tickets: Array.isArray(serverData.tickets) ? serverData.tickets : prev.tickets,
        deposits: Array.isArray(serverData.deposits) ? serverData.deposits : prev.deposits,
        withdrawals: Array.isArray(serverData.withdrawals)
          ? serverData.withdrawals
          : prev.withdrawals,
        positions: Array.isArray(serverData.positions)
          ? serverData.positions
          : prev.positions,
        trades: Array.isArray(serverData.trades) ? serverData.trades : prev.trades,
        rigs: Array.isArray(serverData.rigs) ? serverData.rigs : prev.rigs,
        notifications: Array.isArray(serverData.notifications)
          ? serverData.notifications
          : prev.notifications,
        activeUserId: validUid,
      };
    });
  };

  const pullSharedState = async () => {
    if (pendingSyncRef.current > 0) return;
    if (serverAvailableRef.current === false) return;
    try {
      const res = await fetch('/api/pool-state', { cache: 'no-store' });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        serverAvailableRef.current = false;
        return;
      }
      const json = (await res.json()) as { ok?: boolean; data?: Partial<PoolAppState> };
      serverAvailableRef.current = true;
      if (pendingSyncRef.current === 0 && json?.ok && json.data) {
        applyServerSnapshot(json.data);
      }
    } catch {
      // ignore offline/static mode
    }
  };

  const pushSharedState = async (
    nextState: PoolAppState,
    opts?: {
      deletedUserIds?: string[];
      deletedReferralIds?: string[];
      deletedPlanIds?: string[];
      replaceAll?: boolean;
    }
  ) => {
    if (serverAvailableRef.current === false) return;
    pendingSyncRef.current += 1;
    try {
      const { markets: _m, activeUserId: _u, ...sharedPayload } = nextState;
      void _m;
      void _u;
      const res = await fetch('/api/pool-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: sharedPayload,
          deletedUserIds: opts?.deletedUserIds || [],
          deletedReferralIds: opts?.deletedReferralIds || [],
          deletedPlanIds: opts?.deletedPlanIds || [],
          replaceAll: Boolean(opts?.replaceAll),
        }),
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const json = (await res.json()) as { ok?: boolean; data?: Partial<PoolAppState> };
        serverAvailableRef.current = true;
        if (pendingSyncRef.current <= 1 && json?.ok && json.data) {
          applyServerSnapshot(json.data);
        }
      }
    } catch {
      // ignore offline/static fallback
    } finally {
      pendingSyncRef.current = Math.max(0, pendingSyncRef.current - 1);
    }
  };

  const commitSharedChange = (
    updater: (prev: PoolAppState) => PoolAppState,
    opts?: {
      deletedUserIds?: string[];
      deletedReferralIds?: string[];
      deletedPlanIds?: string[];
      replaceAll?: boolean;
    }
  ) => {
    setState((prev) => {
      const next = updater(prev);
      void pushSharedState(next, opts);
      return next;
    });
  };

  useEffect(() => {
    void pullSharedState();
    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void pullSharedState();
      }
    }, 3500);
    const onFocus = () => void pullSharedState();
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setState((prev) => {
          const reloaded = loadState();
          return { ...reloaded, markets: prev.markets };
        });
      }
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(poll);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      const { activeUserId: uid, ...rest } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, activeUserId: null }));
      writeActiveUid(uid);
    } catch {
      // ignore
    }
  }, [state]);

  // Continuous live auto-updating prices across all coins (Binance API every 5s + smooth 2.5s micro-ticks)
  useEffect(() => {
    if (!state.settings.useLiveMarketFeed) return;
    let cancelled = false;

    const fetchTickers = async () => {
      try {
        const symbols = encodeURIComponent(
          JSON.stringify(state.markets.map((m) => `${m.base}${m.quote}`))
        );
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(
          `https://api.binance.com/api/v3/ticker/24hr?symbols=${symbols}`,
          { signal: controller.signal }
        );
        clearTimeout(timer);
        if (!res.ok || cancelled) return;
        const rows = (await res.json()) as Array<{
          symbol: string;
          lastPrice: string;
          priceChangePercent: string;
          highPrice: string;
          lowPrice: string;
        }>;
        if (!Array.isArray(rows) || cancelled) return;

        setState((prev) => ({
          ...prev,
          markets: prev.markets.map((m) => {
            const found = rows.find((r) => r.symbol === `${m.base}${m.quote}`);
            if (!found) return m;
            return {
              ...m,
              lastPrice: Number(found.lastPrice) || m.lastPrice,
              change24h: Number(Number(found.priceChangePercent).toFixed(2)),
              high24h: Number(found.highPrice) || m.high24h,
              low24h: Number(found.lowPrice) || m.low24h,
            };
          }),
        }));
      } catch {
        // Silent fallback when network/CORS blocks external polling
      }
    };

    // Smooth real-time ticker pulse every 2.5s so every coin price (and user's BTC balance value) ticks automatically
    const pulseTickers = () => {
      if (cancelled) return;
      setState((prev) => ({
        ...prev,
        markets: prev.markets.map((m) => {
          const deltaPct = (Math.random() - 0.495) * 0.0014;
          const nextPrice = roundMarketPrice(Math.max(0.0001, m.lastPrice * (1 + deltaPct)));
          const nextChg = Number((m.change24h + deltaPct * 100).toFixed(2));
          return {
            ...m,
            lastPrice: nextPrice,
            change24h: nextChg,
          };
        }),
      }));
    };

    fetchTickers();
    const apiTimer = setInterval(fetchTickers, 5000);
    const pulseTimer = setInterval(pulseTickers, 2500);
    return () => {
      cancelled = true;
      clearInterval(apiTimer);
      clearInterval(pulseTimer);
    };
  }, [state.settings.useLiveMarketFeed]);

  const loginAdmin = (username: string, password: string): boolean => {
    if (
      username.trim() === state.settings.adminUsername &&
      password === state.settings.adminPassword
    ) {
      setIsAdminAuthed(true);
      setTempAdminExpiresAt(null);
      safeSetSession(ADMIN_AUTH_KEY, 'true');
      safeRemoveSession(ADMIN_TEMP_EXP_KEY);
      notify('Signed in to Admin Panel', 'success');
      return true;
    }
    notify('Invalid admin username or password', 'error');
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuthed(false);
    setTempAdminExpiresAt(null);
    safeRemoveSession(ADMIN_AUTH_KEY);
    safeRemoveSession(ADMIN_TEMP_EXP_KEY);
    notify('Signed out of Admin Panel', 'info');
  };

  const revokeTempAdminLinks = () => {
    const now = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      settingsUpdatedAt: now,
      settings: {
        ...prev.settings,
        tempLinksRevokedBefore: now,
      },
    }));
    if (tempAdminExpiresAt) {
      setIsAdminAuthed(false);
      setTempAdminExpiresAt(null);
      safeRemoveSession(ADMIN_AUTH_KEY);
      safeRemoveSession(ADMIN_TEMP_EXP_KEY);
    }
    notify('All temporary admin links revoked', 'info');
  };

  const signInUser = (email: string, password: string): { ok: boolean; error?: string } => {
    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) return { ok: false, error: 'No account found for that email.' };
    if (found.password !== password) return { ok: false, error: 'Incorrect password.' };
    if (found.status === 'suspended') return { ok: false, error: 'Account is suspended.' };
    const signInNow = () => {
      writeActiveUid(found.id);
      setState((prev) => ({ ...prev, activeUserId: found.id }));
    };
    signInNow();
    notify(`Welcome back, ${found.name || found.email}`, 'success');
    return { ok: true };
  };

  const registerUser = (
    name: string,
    email: string,
    password: string,
    referralCode?: string,
    bypassReferralCheck = false
  ): { ok: boolean; error?: string } => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) return { ok: false, error: 'Enter a valid email.' };
    if (!password || password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const cleanRef = (referralCode || '').trim().toUpperCase();
    const allowBypass = Boolean(bypassReferralCheck && isAdminAuthed);
    let matchedRef: ReferralCode | undefined;
    if (!allowBypass) {
      if (!cleanRef) {
        return { ok: false, error: 'Referral Code is required to sign up. Ask Admin for an invite code.' };
      }
      matchedRef = state.referralCodes.find(
        (r) => r.active && r.code.toUpperCase() === cleanRef
      );
      if (!matchedRef) {
        return { ok: false, error: 'Invalid or disabled Referral Code. Sign up requires a valid Admin code.' };
      }
    }

    const isEmailAdmin = (state.settings.adminEmails || [])
      .map((e) => e.trim().toLowerCase())
      .includes(cleanEmail);

    const bonusBtc = state.settings.signUpBonusEnabled ? state.settings.signUpBonusBtc || 0 : 0;
    const bonusUsdt = state.settings.signUpBonusEnabled ? state.settings.signUpBonusUsdt || 0 : 0;
    const nowTs = Date.now();

    const newUser: UserAccount = {
      id: `user-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
      uid: String(Math.floor(800000 + Math.random() * 99999)),
      name: name.trim() || cleanEmail.split('@')[0],
      email: cleanEmail,
      password,
      country: 'United States',
      referredByCode: cleanRef || 'ADMIN-DIRECT',
      level: 0,
      creditScore: 80,
      invitationCode: `REF${randomHex(6)}`,
      kycStatus: 'NONE',
      balances: {
        USDT: bonusUsdt,
        BTC: bonusBtc,
        ETH: 0,
        BNB: 0,
        SOL: 0,
      },
      savedAddresses: { USDT_TRC20: '', BTC: '', ETH_ERC20: '' },
      isAdmin: isEmailAdmin,
      status: 'active',
      joinedAt: new Date().toISOString().slice(0, 10),
      updatedAt: nowTs,
    };

    if (!allowBypass) {
      writeActiveUid(newUser.id);
    }

    commitSharedChange((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      referralCodes: matchedRef
        ? prev.referralCodes.map((r) =>
            r.id === matchedRef!.id
              ? { ...r, usedCount: r.usedCount + 1, updatedAt: nowTs }
              : r
          )
        : prev.referralCodes,
      activeUserId: allowBypass ? prev.activeUserId : newUser.id,
    }));

    const bonusSummary = state.settings.signUpBonusEnabled
      ? ` +${bonusBtc} BTC & +$${bonusUsdt} USDT bonus credited`
      : '';
    notify(`Account created!${bonusSummary}`, 'success');
    return { ok: true };
  };

  const signOutUser = () => {
    writeActiveUid(null);
    setState((prev) => ({ ...prev, activeUserId: null }));
    notify('Signed out', 'info');
  };

  const setActiveUserId = (userId: string) => {
    writeActiveUid(userId);
    setState((prev) => ({ ...prev, activeUserId: userId }));
  };

  const submitKyc = (
    fullName: string,
    docType: string,
    docNumber: string,
    frontImage: string,
    backImage: string,
    selfieImage: string
  ) => {
    if (!activeUser) return;
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === activeUser.id
          ? {
              ...u,
              kycStatus: 'PENDING',
              kycFullName: fullName.trim(),
              kycDocType: docType,
              kycDocNumber: docNumber.trim(),
              kycFrontImage: frontImage,
              kycBackImage: backImage,
              kycSelfieImage: selfieImage,
              updatedAt: nowTs,
            }
          : u
      ),
    }));
    notify('KYC documents & selfie submitted for admin review', 'success');
  };

  const saveWithdrawalAddresses = (addresses: SavedAddresses) => {
    if (!activeUser) return;
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === activeUser.id ? { ...u, savedAddresses: addresses, updatedAt: nowTs } : u
      ),
    }));
    notify('Withdrawal addresses saved', 'success');
  };

  const changeUserPassword = (
    currentPwd: string,
    newPwd: string
  ): { ok: boolean; error?: string } => {
    if (!activeUser) return { ok: false, error: 'Not signed in.' };
    if (activeUser.password !== currentPwd) {
      return { ok: false, error: 'Current password does not match.' };
    }
    if (newPwd.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === activeUser.id ? { ...u, password: newPwd, updatedAt: nowTs } : u
      ),
    }));
    notify('Account password updated', 'success');
    return { ok: true };
  };

  const markNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        !n.targetUserId || n.targetUserId === activeUser?.id ? { ...n, read: true } : n
      ),
    }));
  };

  const submitSupportTicket = (
    subject: string,
    message: string
  ): { ok: boolean; error?: string } => {
    if (!activeUser) return { ok: false, error: 'Please sign in first.' };
    if (!subject.trim() || !message.trim()) {
      return { ok: false, error: 'Enter both subject and message.' };
    }
    const nowTs = Date.now();
    const ticket: SupportTicket = {
      id: `TKT-${Math.floor(100 + Math.random() * 900)}`,
      userId: activeUser.id,
      userEmail: activeUser.email,
      subject: subject.trim(),
      message: message.trim(),
      status: 'open',
      createdAt: nowUtc(),
      updatedAt: nowTs,
    };
    commitSharedChange((prev) => ({ ...prev, tickets: [ticket, ...prev.tickets] }));
    notify(`Support ticket ${ticket.id} submitted`, 'success');
    return { ok: true };
  };

  const replySupportTicket = (
    ticketId: string,
    adminReply: string,
    status: SupportTicket['status'] = 'replied'
  ) => {
    const ticket = state.tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, adminReply: adminReply.trim(), status, updatedAt: nowTs }
          : t
      ),
      notifications: [
        {
          id: `noti-${nowTs}`,
          title: `Support Ticket ${ticketId} Updated`,
          body: adminReply.trim() || `Your ticket status is now ${status}.`,
          targetUserId: ticket.userId,
          createdAt: nowUtc(),
          read: false,
          updatedAt: nowTs,
        },
        ...prev.notifications,
      ],
    }));
    notify(`Replied to ticket ${ticketId}`, 'success');
  };

  const submitDeposit = (
    asset: DepositRequest['asset'],
    network: string,
    amount: number,
    txHash: string,
    screenshotUrl?: string
  ): { ok: boolean; error?: string } => {
    if (!activeUser) return { ok: false, error: 'Please sign in first.' };
    if (amount <= 0) return { ok: false, error: 'Enter a valid deposit amount.' };
    if (asset === 'USDT' && amount < state.settings.minDepositUsdt) {
      return {
        ok: false,
        error: `Minimum USDT deposit is ${state.settings.minDepositUsdt} USDT.`,
      };
    }

    const nowTs = Date.now();
    const dep: DepositRequest = {
      id: `DEP-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: activeUser.id,
      userEmail: activeUser.email,
      asset,
      network,
      amount,
      txHash: txHash.trim() || `tx-${randomHex(12).toLowerCase()}`,
      screenshotUrl,
      createdAt: nowUtc(),
      status: 'pending',
      updatedAt: nowTs,
    };

    commitSharedChange((prev) => ({ ...prev, deposits: [dep, ...prev.deposits] }));
    notify(`Deposit ${dep.id} submitted for approval`, 'success');
    return { ok: true };
  };

  const submitWithdrawal = (
    asset: WithdrawalRequest['asset'],
    network: string,
    address: string,
    amount: number
  ): { ok: boolean; error?: string } => {
    if (!activeUser) return { ok: false, error: 'Please sign in first.' };
    if (activeUser.status === 'suspended') return { ok: false, error: 'Account is suspended.' };
    if (activeUser.kycStatus !== 'VERIFIED') {
      return {
        ok: false,
        error:
          activeUser.kycStatus === 'PENDING'
            ? 'Withdrawal blocked: Your KYC verification is still pending admin approval.'
            : 'KYC verification is required before withdrawing. Complete KYC in Account Info first.',
      };
    }
    if (!address.trim() || address.trim().length < 12) {
      return { ok: false, error: 'Enter a valid destination wallet address.' };
    }
    if (asset === 'USDT' && amount < state.settings.minWithdrawUsdt) {
      return {
        ok: false,
        error: `Minimum withdrawal is ${state.settings.minWithdrawUsdt} USDT.`,
      };
    }
    const available = activeUser.balances[asset];
    if (amount > available) {
      return { ok: false, error: `Insufficient ${asset} balance.` };
    }

    const nowTs = Date.now();
    const fee = asset === 'USDT' ? state.settings.withdrawFeeUsdt : 0.0002;
    const req: WithdrawalRequest = {
      id: `WDR-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: activeUser.id,
      userEmail: activeUser.email,
      asset,
      network,
      address: address.trim(),
      amount,
      fee,
      createdAt: nowUtc(),
      txid: '',
      status: 'pending',
      updatedAt: nowTs,
    };

    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === activeUser.id
          ? {
              ...u,
              balances: {
                ...u.balances,
                [asset]: Number(Math.max(0, u.balances[asset] - amount).toFixed(6)),
              },
              updatedAt: nowTs,
            }
          : u
      ),
      withdrawals: [req, ...prev.withdrawals],
    }));

    notify(`Withdrawal ${req.id} submitted`, 'success');
    return { ok: true };
  };

  const startStaking = (
    planId: string,
    amountUsdt: number
  ): { ok: boolean; error?: string } => {
    if (!activeUser) return { ok: false, error: 'Please sign in first.' };
    const plan = state.plans.find((p) => p.id === planId);
    if (!plan) return { ok: false, error: 'Plan not found.' };
    if (amountUsdt < plan.minAmountUsdt || amountUsdt > plan.maxAmountUsdt) {
      return {
        ok: false,
        error: `Amount must be between $${plan.minAmountUsdt} and $${plan.maxAmountUsdt}.`,
      };
    }
    if (activeUser.balances.USDT < amountUsdt) {
      return { ok: false, error: 'Insufficient USDT balance.' };
    }

    const nowTs = Date.now();
    const pos: StakingPosition = {
      id: `STK-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: activeUser.id,
      userEmail: activeUser.email,
      planId: plan.id,
      planName: plan.name,
      amountUsdt,
      dailyYieldPercent: plan.dailyYieldPercent,
      earnedUsdt: 0,
      durationDays: plan.durationDays,
      startedAt: new Date().toISOString().slice(0, 10),
      status: 'active',
      updatedAt: nowTs,
    };

    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === activeUser.id
          ? {
              ...u,
              balances: {
                ...u.balances,
                USDT: Number((u.balances.USDT - amountUsdt).toFixed(2)),
              },
              updatedAt: nowTs,
            }
          : u
      ),
      positions: [pos, ...prev.positions],
    }));

    notify(`Subscribed to ${plan.name}`, 'success');
    return { ok: true };
  };

  const executeOrder: PoolContextValue['executeOrder'] = ({
    pairSymbol,
    side,
    orderType,
    limitPrice,
    quantity,
    durationLabel,
    yieldPercent,
    amountUsdtOverride,
  }) => {
    if (!activeUser) return { ok: false, error: 'Please sign in first.' };
    const market = state.markets.find((m) => m.symbol === pairSymbol);
    if (!market) return { ok: false, error: 'Market not found.' };

    const totalUsdt =
      amountUsdtOverride !== undefined
        ? Number(amountUsdtOverride.toFixed(2))
        : Number((quantity * limitPrice).toFixed(2));

    if (totalUsdt <= 0) {
      return { ok: false, error: 'Enter trade amount or select a percentage tier.' };
    }

    const baseKey = market.base as keyof UserBalances;
    const nowTs = Date.now();

    if (orderType === 'timed') {
      if (activeUser.balances.USDT < totalUsdt) {
        return { ok: false, error: 'Insufficient USDT balance.' };
      }
      const order: TradeOrder = {
        id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        userId: activeUser.id,
        pair: pairSymbol,
        side,
        orderType: 'timed',
        price: limitPrice || market.lastPrice,
        amountBase: Number((totalUsdt / Math.max(0.0001, market.lastPrice)).toFixed(5)),
        totalUsdt,
        durationLabel,
        yieldPercent,
        createdAt: nowUtc(),
        status: 'open',
        updatedAt: nowTs,
      };
      commitSharedChange((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === activeUser.id
            ? {
                ...u,
                balances: {
                  ...u.balances,
                  USDT: Number((u.balances.USDT - totalUsdt).toFixed(2)),
                },
                updatedAt: nowTs,
              }
            : u
        ),
        trades: [order, ...prev.trades],
      }));
      notify(`${side.toUpperCase()} ${pairSymbol} (${durationLabel}) opened for $${totalUsdt}`, 'success');
      return { ok: true };
    }

    // Spot order
    if (side === 'buy' && activeUser.balances.USDT < totalUsdt) {
      return { ok: false, error: 'Insufficient USDT balance.' };
    }
    if (side === 'sell' && baseKey in activeUser.balances && activeUser.balances[baseKey] < quantity) {
      return { ok: false, error: `Insufficient ${market.base} balance.` };
    }

    const spotOrder: TradeOrder = {
      id: `TRD-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: activeUser.id,
      pair: pairSymbol,
      side,
      orderType: 'spot',
      price: limitPrice || market.lastPrice,
      amountBase: quantity,
      totalUsdt,
      createdAt: nowUtc(),
      status: 'filled',
      updatedAt: nowTs,
    };

    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== activeUser.id) return u;
        const nextBal = { ...u.balances };
        nextBal.USDT = Number(
          (nextBal.USDT + (side === 'sell' ? totalUsdt : -totalUsdt)).toFixed(2)
        );
        if (baseKey in nextBal) {
          nextBal[baseKey] = Number(
            (nextBal[baseKey] + (side === 'buy' ? quantity : -quantity)).toFixed(6)
          );
        }
        return { ...u, balances: nextBal, updatedAt: nowTs };
      }),
      trades: [spotOrder, ...prev.trades],
    }));

    notify(`${side.toUpperCase()} ${quantity} ${market.base} filled`, 'success');
    return { ok: true };
  };

  const addRig = (name: string, model: string, hashrateTh: number) => {
    if (!activeUser) return;
    const nowTs = Date.now();
    const dailyBtc = Number(((hashrateTh / 234) * 0.000185).toFixed(6));
    commitSharedChange((prev) => ({
      ...prev,
      rigs: [
        {
          id: `rig-${nowTs}`,
          userId: activeUser.id,
          name: name.trim(),
          model: model.trim() || `${hashrateTh} TH/s`,
          hashrateTh,
          dailyBtc,
          status: 'online',
          updatedAt: nowTs,
        },
        ...prev.rigs,
      ],
    }));
    notify(`Miner "${name}" added`, 'success');
  };

  const toggleRig = (rigId: string) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      rigs: prev.rigs.map((r) =>
        r.id === rigId
          ? { ...r, status: r.status === 'online' ? 'offline' : 'online', updatedAt: nowTs }
          : r
      ),
    }));
  };

  // Admin actions
  const updateSettings = (patch: Partial<SiteSettings>) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      settingsUpdatedAt: nowTs,
      settings: {
        ...prev.settings,
        ...patch,
        language: 'English',
        country: 'United States (USA)',
      },
    }));
    notify('Settings saved', 'success');
  };

  const adjustUserBalance = (
    userId: string,
    asset: keyof UserBalances,
    delta: number
  ) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              balances: {
                ...u.balances,
                [asset]: Number(Math.max(0, u.balances[asset] + delta).toFixed(6)),
              },
              updatedAt: nowTs,
            }
          : u
      ),
    }));
    notify(`Updated ${asset} balance`, 'success');
  };

  const updateUserMeta: PoolContextValue['updateUserMeta'] = (userId, patch) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, ...patch, updatedAt: nowTs } : u
      ),
    }));
    notify('User profile updated', 'success');
  };

  const updateUserFull: PoolContextValue['updateUserFull'] = (userId, patch) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              name: patch.name.trim() || u.name,
              email: patch.email.trim().toLowerCase() || u.email,
              password: patch.password || u.password,
              level: Math.max(0, Math.min(5, Math.floor(patch.level))),
              creditScore: Math.max(0, Math.min(100, Math.floor(patch.creditScore))),
              kycStatus: patch.kycStatus,
              status: patch.status,
              isAdmin: typeof patch.isAdmin === 'boolean' ? patch.isAdmin : u.isAdmin,
              referredByCode: patch.referredByCode.trim(),
              invitationCode: patch.invitationCode.trim().toUpperCase() || u.invitationCode,
              balances: {
                USDT: Math.max(0, Number(patch.balances.USDT) || 0),
                BTC: Math.max(0, Number(patch.balances.BTC) || 0),
                ETH: Math.max(0, Number(patch.balances.ETH) || 0),
                BNB: Math.max(0, Number(patch.balances.BNB) || 0),
                SOL: Math.max(0, Number(patch.balances.SOL) || 0),
              },
              updatedAt: nowTs,
            }
          : u
      ),
    }));
    notify('All user details & balances updated', 'success');
  };

  const deleteUser = (userId: string) => {
    if (readActiveUid() === userId) writeActiveUid(null);
    commitSharedChange(
      (prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
        activeUserId: prev.activeUserId === userId ? null : prev.activeUserId,
      }),
      { deletedUserIds: [userId] }
    );
    notify('User deleted', 'info');
  };

  const generateReferralCode = (customCode?: string, note?: string) => {
    const code = (customCode || '').trim().toUpperCase() || `USA-${randomHex(6)}`;
    if (state.referralCodes.some((r) => r.code.toUpperCase() === code)) {
      notify('Referral code already exists', 'error');
      return;
    }
    const nowTs = Date.now();
    const newRef: ReferralCode = {
      id: `ref-${nowTs}`,
      code,
      note: (note || '').trim() || 'Admin Generated USA Invite',
      createdAt: nowUtc(),
      usedCount: 0,
      active: true,
      updatedAt: nowTs,
    };
    commitSharedChange((prev) => ({
      ...prev,
      referralCodes: [newRef, ...prev.referralCodes],
    }));
    notify(`Generated Referral Code: ${code}`, 'success');
  };

  const toggleReferralCode = (id: string) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      referralCodes: prev.referralCodes.map((r) =>
        r.id === id ? { ...r, active: !r.active, updatedAt: nowTs } : r
      ),
    }));
  };

  const deleteReferralCode = (id: string) => {
    commitSharedChange(
      (prev) => ({
        ...prev,
        referralCodes: prev.referralCodes.filter((r) => r.id !== id),
      }),
      { deletedReferralIds: [id] }
    );
    notify('Referral code deleted', 'info');
  };

  const approveDeposit = (depositId: string) => {
    const dep = state.deposits.find((d) => d.id === depositId);
    if (!dep || dep.status !== 'pending') return;

    const nowTs = Date.now();
    const assetPrice =
      dep.asset === 'USDT'
        ? 1
        : state.markets.find((m) => m.base === dep.asset)?.lastPrice || 1;
    const usdValue = dep.amount * assetPrice;
    const threshold = state.settings.depositCashbackThresholdUsdt || 1000;
    const cashbackPct = state.settings.depositCashbackPercent || 20;
    const cashbackUsdt =
      usdValue >= threshold ? Number(((usdValue * cashbackPct) / 100).toFixed(2)) : 0;

    const noti: NotificationItem | null =
      cashbackUsdt > 0
        ? {
            id: `noti-${nowTs}`,
            title: `+$${cashbackUsdt} Deposit Cashback Credited`,
            body: `Your deposit ${dep.id} ($${usdValue.toFixed(2)}) qualified for the ${cashbackPct}% cashback bonus (+$${cashbackUsdt} USDT).`,
            targetUserId: dep.userId,
            createdAt: nowUtc(),
            read: false,
            updatedAt: nowTs,
          }
        : null;

    commitSharedChange((prev) => ({
      ...prev,
      deposits: prev.deposits.map((d) =>
        d.id === depositId
          ? { ...d, status: 'approved', cashbackUsdt, updatedAt: nowTs }
          : d
      ),
      users: prev.users.map((u) => {
        if (u.id !== dep.userId) return u;
        const nextBalances = {
          ...u.balances,
          [dep.asset]: Number((u.balances[dep.asset] + dep.amount).toFixed(6)),
        };
        if (cashbackUsdt > 0) {
          nextBalances.USDT = Number((nextBalances.USDT + cashbackUsdt).toFixed(2));
        }
        return { ...u, balances: nextBalances, updatedAt: nowTs };
      }),
      notifications: noti ? [noti, ...prev.notifications] : prev.notifications,
    }));

    notify(
      cashbackUsdt > 0
        ? `Approved ${dep.id} + $${cashbackUsdt} (${cashbackPct}%) cashback credited!`
        : `Approved ${dep.id}`,
      'success'
    );
  };

  const rejectDeposit = (depositId: string) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      deposits: prev.deposits.map((d) =>
        d.id === depositId ? { ...d, status: 'rejected', updatedAt: nowTs } : d
      ),
    }));
    notify(`Rejected ${depositId}`, 'info');
  };

  const approveWithdrawal = (withdrawalId: string, customTxid?: string) => {
    const wd = state.withdrawals.find((w) => w.id === withdrawalId);
    if (!wd || wd.status !== 'pending') return;
    const nowTs = Date.now();
    const txid = customTxid?.trim() || randomHex(32).toLowerCase();
    commitSharedChange((prev) => ({
      ...prev,
      withdrawals: prev.withdrawals.map((w) =>
        w.id === withdrawalId ? { ...w, status: 'paid', txid, updatedAt: nowTs } : w
      ),
    }));
    notify(`Paid withdrawal ${wd.id}`, 'success');
  };

  const rejectWithdrawal = (withdrawalId: string) => {
    const wd = state.withdrawals.find((w) => w.id === withdrawalId);
    if (!wd || wd.status !== 'pending') return;
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      withdrawals: prev.withdrawals.map((w) =>
        w.id === withdrawalId ? { ...w, status: 'rejected', updatedAt: nowTs } : w
      ),
      users: prev.users.map((u) =>
        u.id === wd.userId
          ? {
              ...u,
              balances: {
                ...u.balances,
                [wd.asset]: Number((u.balances[wd.asset] + wd.amount).toFixed(6)),
              },
              updatedAt: nowTs,
            }
          : u
      ),
    }));
    notify(`Rejected ${wd.id} and refunded balance`, 'info');
  };

  const settleTradeOrder = (orderId: string, outcome: 'won' | 'lost' | 'filled') => {
    const ord = state.trades.find((t) => t.id === orderId);
    if (!ord || ord.status !== 'open') return;
    const nowTs = Date.now();
    const profit =
      outcome === 'won'
        ? Number((ord.totalUsdt * ((ord.yieldPercent || 30) / 100)).toFixed(2))
        : 0;
    const creditBack =
      outcome === 'won'
        ? ord.totalUsdt + profit
        : outcome === 'filled'
        ? ord.totalUsdt
        : 0;

    commitSharedChange((prev) => ({
      ...prev,
      trades: prev.trades.map((t) =>
        t.id === orderId
          ? { ...t, status: outcome, profitUsdt: profit, updatedAt: nowTs }
          : t
      ),
      users:
        creditBack > 0
          ? prev.users.map((u) =>
              u.id === ord.userId
                ? {
                    ...u,
                    balances: {
                      ...u.balances,
                      USDT: Number((u.balances.USDT + creditBack).toFixed(2)),
                    },
                    updatedAt: nowTs,
                  }
                : u
            )
          : prev.users,
    }));
    notify(`Settled order ${orderId} (${outcome.toUpperCase()})`, 'success');
  };

  const editTradeOrder: PoolContextValue['editTradeOrder'] = (orderId, patch) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      trades: prev.trades.map((t) =>
        t.id === orderId ? { ...t, ...patch, updatedAt: nowTs } : t
      ),
    }));
    notify(`Updated order ${orderId}`, 'success');
  };

  const createPlan = (plan: Omit<StakingPlan, 'id'>) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      plans: [...prev.plans, { ...plan, id: `plan-${nowTs}`, updatedAt: nowTs }],
    }));
    notify('Plan created', 'success');
  };

  const updatePlan = (id: string, patch: Partial<StakingPlan>) => {
    const nowTs = Date.now();
    commitSharedChange((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: nowTs } : p
      ),
    }));
    notify('Plan updated', 'success');
  };

  const deletePlan = (id: string) => {
    commitSharedChange(
      (prev) => ({
        ...prev,
        plans: prev.plans.filter((p) => p.id !== id),
      }),
      { deletedPlanIds: [id] }
    );
    notify('Plan deleted', 'info');
  };

  const updateMarketPrice = (symbol: string, lastPrice: number, change24h: number) => {
    setState((prev) => ({
      ...prev,
      markets: prev.markets.map((m) =>
        m.symbol === symbol ? { ...m, lastPrice, change24h } : m
      ),
    }));
    notify(`Updated ${symbol}`, 'success');
  };

  const sendNotification = (title: string, body: string, targetUserId?: string) => {
    const nowTs = Date.now();
    const cleanTarget = targetUserId && targetUserId !== 'all' ? targetUserId : undefined;
    commitSharedChange((prev) => ({
      ...prev,
      notifications: [
        {
          id: `noti-${nowTs}`,
          title: title.trim(),
          body: body.trim(),
          targetUserId: cleanTarget,
          createdAt: nowUtc(),
          read: false,
          updatedAt: nowTs,
        },
        ...prev.notifications,
      ],
    }));
    notify(
      cleanTarget ? 'Personal notification sent to user' : 'Notification sent to all users',
      'success'
    );
  };

  const importJsonState = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as PoolAppState;
      if (!parsed.settings || !Array.isArray(parsed.markets)) {
        return { ok: false, error: 'Invalid backup JSON.' };
      }
      commitSharedChange(() => parsed, { replaceAll: true });
      notify('Database restored', 'success');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON.' };
    }
  };

  const resetAllData = () => {
    writeActiveUid(null);
    commitSharedChange(() => ({ ...INITIAL_POOL_STATE, activeUserId: null }), {
      replaceAll: true,
    });
    localStorage.removeItem(STORAGE_KEY);
    notify('Reset to factory defaults', 'info');
  };

  return (
    <PoolContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        selectedPairSymbol,
        setSelectedPairSymbol,
        isAdminAuthed,
        canAccessAdminButton,
        tempAdminExpiresAt,
        loginAdmin,
        logoutAdmin,
        revokeTempAdminLinks,
        toasts,
        notify,
        dismissToast,
        activeUser,
        signInUser,
        registerUser,
        signOutUser,
        setActiveUserId,
        submitKyc,
        saveWithdrawalAddresses,
        changeUserPassword,
        markNotificationsRead,
        submitSupportTicket,
        replySupportTicket,
        submitDeposit,
        submitWithdrawal,
        startStaking,
        executeOrder,
        addRig,
        toggleRig,
        updateSettings,
        adjustUserBalance,
        updateUserMeta,
        updateUserFull,
        deleteUser,
        generateReferralCode,
        toggleReferralCode,
        deleteReferralCode,
        approveDeposit,
        rejectDeposit,
        approveWithdrawal,
        rejectWithdrawal,
        settleTradeOrder,
        editTradeOrder,
        createPlan,
        updatePlan,
        deletePlan,
        updateMarketPrice,
        sendNotification,
        importJsonState,
        resetAllData,
      }}
    >
      {children}
    </PoolContext.Provider>
  );
};

export function usePool() {
  const ctx = useContext(PoolContext);
  if (!ctx) throw new Error('usePool must be used inside PoolProvider');
  return ctx;
}

export function formatPrice(price: number): string {
  if (price >= 1000) {
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  if (price >= 1) {
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    });
  }
  if (price >= 0.1) {
    return price.toFixed(5);
  }
  return price.toFixed(6);
}

export function getCoinLogo(base: string, color: string): { label: string; bg: string } {
  const map: Record<string, string> = {
    BTC: '₿',
    ETH: 'Ξ',
    BNB: '◆',
    SOL: 'S',
    XRP: '✕',
    DOGE: 'Ð',
    TRX: '◈',
    LTC: 'Ł',
    BCH: '₿',
    UNI: 'U',
    LINK: '⬡',
    AVAX: 'A',
    XLM: '*',
  };
  return { label: map[base] || base[0], bg: color };
}
