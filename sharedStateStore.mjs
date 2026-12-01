import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'pool-state.json');

export function getDefaultSharedState() {
  return {
    version: 5,
    settingsUpdatedAt: 1,
    settings: {
      siteTitle: 'BITCOIN MINING POOL',
      announcement: 'USA SHA-256 Cloud Mining & Daily Liquidity Staking Live',
      country: 'United States (USA)',
      language: 'English',
      promoBannerTitle: 'Sign Up & Claim 1 BTC Bonus',
      promoBannerSubtitle:
        'Instant welcome mining allocation credited on new USA-verified registrations.',
      signUpBonusEnabled: true,
      signUpBonusBtc: 1.0,
      signUpBonusUsdt: 100,
      depositCashbackThresholdUsdt: 1000,
      depositCashbackPercent: 20,
      supportEmail: 'support@bitcoinminingpool.io',
      supportTelegram: '@btcminingpool_usa',
      depositUsdtTrc20: 'TX9K8pQ2mR7nV4xJ6cB3wL1zN5yF8dA4eP',
      depositBtc: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
      depositEthErc20: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      minDepositUsdt: 50,
      minWithdrawUsdt: 20,
      withdrawFeeUsdt: 1.5,
      adminUsername: 'admin',
      adminPassword: 'admin123',
      adminEmails: ['mehararif630@gmail.com', 'arifmahr993@gmail.com'],
      useLiveMarketFeed: true,
      tempLinksRevokedBefore: 0,
    },
    plans: [
      {
        id: 'plan-starter',
        name: 'Starter Hashrate Pool',
        subtitle: '7-Day Flexible Mining',
        asset: 'USDT',
        dailyYieldPercent: 1.2,
        durationDays: 7,
        minAmountUsdt: 100,
        maxAmountUsdt: 2500,
        hashrateEquivalent: '25 TH/s',
        featured: false,
        active: true,
        updatedAt: 1,
      },
      {
        id: 'plan-pro',
        name: 'Pro Antminer S21 Share',
        subtitle: '30-Day High Yield Pool',
        asset: 'USDT',
        dailyYieldPercent: 1.85,
        durationDays: 30,
        minAmountUsdt: 500,
        maxAmountUsdt: 25000,
        hashrateEquivalent: '200 TH/s',
        featured: true,
        active: true,
        updatedAt: 1,
      },
      {
        id: 'plan-vip',
        name: 'Institutional Rack Mining',
        subtitle: '90-Day Dedicated Node',
        asset: 'USDT',
        dailyYieldPercent: 2.4,
        durationDays: 90,
        minAmountUsdt: 5000,
        maxAmountUsdt: 250000,
        hashrateEquivalent: '1,200 TH/s',
        featured: false,
        active: true,
        updatedAt: 1,
      },
    ],
    users: [
      {
        id: 'user-1',
        uid: '804291',
        name: 'Alex Carter',
        email: 'mehararif630@gmail.com',
        password: 'password123',
        country: 'United States',
        referredByCode: 'USA-BTC-2026',
        level: 0,
        creditScore: 80,
        invitationCode: 'REFC63D90',
        kycStatus: 'NONE',
        balances: { USDT: 3179.08, BTC: 1.0, ETH: 0.0, BNB: 0.0, SOL: 0.0 },
        savedAddresses: { USDT_TRC20: '', BTC: '', ETH_ERC20: '' },
        isAdmin: true,
        status: 'active',
        joinedAt: '2026-09-12',
        updatedAt: 1,
      },
      {
        id: 'user-2',
        uid: '804318',
        name: 'Austin Mining LLC',
        email: 'ops@austinpool.us',
        password: 'password123',
        country: 'United States',
        referredByCode: 'POOL-VIP-777',
        level: 3,
        creditScore: 95,
        invitationCode: 'NV902188',
        kycStatus: 'VERIFIED',
        kycFullName: 'Austin Mining Operations LLC',
        kycDocType: 'ID Card',
        kycDocNumber: 'US-88412',
        balances: { USDT: 14800.0, BTC: 0.312, ETH: 4.2, BNB: 10.0, SOL: 45.0 },
        savedAddresses: {
          USDT_TRC20: 'TVj7RNVHy6thbM7BWdSe9G6gXwKhjhdNZS',
          BTC: 'bc1q9v4k8p3x7m2n6r5w0y8z4c1d7f9g2h6j0l3s5a',
          ETH_ERC20: '',
        },
        isAdmin: false,
        status: 'active',
        joinedAt: '2026-10-04',
        updatedAt: 1,
      },
    ],
    referralCodes: [
      {
        id: 'ref-1',
        code: 'USA-BTC-2026',
        note: 'USA Welcome Allocation',
        createdAt: '2026-11-01 09:00 UTC',
        usedCount: 1,
        active: true,
        updatedAt: 1,
      },
      {
        id: 'ref-2',
        code: 'POOL-VIP-777',
        note: 'VIP Miner Invite',
        createdAt: '2026-11-10 14:30 UTC',
        usedCount: 1,
        active: true,
        updatedAt: 1,
      },
      {
        id: 'ref-3',
        code: 'MINER-USA-01',
        note: 'General USA Sign-Up',
        createdAt: '2026-11-25 11:15 UTC',
        usedCount: 0,
        active: true,
        updatedAt: 1,
      },
    ],
    tickets: [],
    deposits: [],
    withdrawals: [],
    positions: [],
    trades: [],
    rigs: [],
    notifications: [
      {
        id: 'noti-1',
        title: 'USA Stratum V2 Relays Live',
        body: 'US mining nodes in Virginia, Texas, and Wyoming are operating at 99.98% uptime.',
        createdAt: '2026-11-30 08:00 UTC',
        read: false,
        updatedAt: 1,
      },
      {
        id: 'noti-2',
        title: '20% Cashback on $1,000+ Deposits',
        body: 'Deposit $1,000 or more to automatically receive 20% USDT cashback upon approval.',
        createdAt: '2026-11-29 00:05 UTC',
        read: true,
        updatedAt: 1,
      },
    ],
    deletedUserIds: [],
    deletedReferralIds: [],
    deletedPlanIds: [],
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readSharedState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.settings && Array.isArray(parsed.users)) {
        return {
          ...getDefaultSharedState(),
          ...parsed,
        };
      }
    }
  } catch {
    // fall back to default seed
  }
  const fresh = getDefaultSharedState();
  writeSharedState(fresh);
  return fresh;
}

export function writeSharedState(state) {
  try {
    ensureDataDir();
    const tmp = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmp, STATE_FILE);
  } catch {
    // ignore disk errors on read-only filesystems
  }
}

function mergeArrayById(serverArr, clientArr, deletedIds, tieBreaker) {
  const deleted = new Set(Array.isArray(deletedIds) ? deletedIds : []);
  const map = new Map();

  if (Array.isArray(serverArr)) {
    for (const item of serverArr) {
      if (item && item.id && !deleted.has(item.id)) {
        map.set(item.id, item);
      }
    }
  }

  if (Array.isArray(clientArr)) {
    for (const item of clientArr) {
      if (!item || !item.id || deleted.has(item.id)) continue;
      const existing = map.get(item.id);
      if (!existing) {
        map.set(item.id, item);
        continue;
      }
      const cTime = Number(item.updatedAt || 0);
      const sTime = Number(existing.updatedAt || 0);
      if (cTime > sTime) {
        map.set(item.id, item);
      } else if (cTime === sTime && typeof tieBreaker === 'function') {
        map.set(item.id, tieBreaker(existing, item));
      }
    }
  }

  return Array.from(map.values());
}

export function mergeSharedState(payload) {
  const current = readSharedState();

  if (payload && payload.replaceAll && payload.data) {
    const d = payload.data;
    const next = {
      ...getDefaultSharedState(),
      settingsUpdatedAt: Number(d.settingsUpdatedAt || Date.now()),
      settings: d.settings || current.settings,
      plans: Array.isArray(d.plans) ? d.plans : current.plans,
      users: Array.isArray(d.users) ? d.users : current.users,
      referralCodes: Array.isArray(d.referralCodes)
        ? d.referralCodes
        : current.referralCodes,
      tickets: Array.isArray(d.tickets) ? d.tickets : [],
      deposits: Array.isArray(d.deposits) ? d.deposits : [],
      withdrawals: Array.isArray(d.withdrawals) ? d.withdrawals : [],
      positions: Array.isArray(d.positions) ? d.positions : [],
      trades: Array.isArray(d.trades) ? d.trades : [],
      rigs: Array.isArray(d.rigs) ? d.rigs : [],
      notifications: Array.isArray(d.notifications)
        ? d.notifications
        : current.notifications,
      deletedUserIds: [],
      deletedReferralIds: [],
      deletedPlanIds: [],
    };
    writeSharedState(next);
    return next;
  }

  const d = (payload && payload.data) || {};
  const deletedUserIds = Array.from(
    new Set([...(current.deletedUserIds || []), ...(payload?.deletedUserIds || [])])
  ).slice(-500);
  const deletedReferralIds = Array.from(
    new Set([
      ...(current.deletedReferralIds || []),
      ...(payload?.deletedReferralIds || []),
    ])
  ).slice(-500);
  const deletedPlanIds = Array.from(
    new Set([...(current.deletedPlanIds || []), ...(payload?.deletedPlanIds || [])])
  ).slice(-500);

  const clientSettingsTime = Number(d.settingsUpdatedAt || 0);
  const serverSettingsTime = Number(current.settingsUpdatedAt || 0);
  const useClientSettings = clientSettingsTime > serverSettingsTime && d.settings;

  const mergedUsersRaw = mergeArrayById(current.users, d.users, deletedUserIds);
  // Prevent duplicate emails from concurrent signups on two browsers
  const seenEmails = new Set();
  const mergedUsers = [];
  for (const u of mergedUsersRaw) {
    const emailKey = String(u.email || '').trim().toLowerCase();
    if (!emailKey) continue;
    if (!seenEmails.has(emailKey)) {
      seenEmails.add(emailKey);
      mergedUsers.push(u);
    }
  }

  const next = {
    version: 5,
    settingsUpdatedAt: useClientSettings ? clientSettingsTime : serverSettingsTime,
    settings: useClientSettings ? d.settings : current.settings,
    plans: mergeArrayById(current.plans, d.plans, deletedPlanIds),
    users: mergedUsers,
    referralCodes: mergeArrayById(
      current.referralCodes,
      d.referralCodes,
      deletedReferralIds,
      (s, c) => (Number(c.usedCount || 0) >= Number(s.usedCount || 0) ? c : s)
    ),
    tickets: mergeArrayById(current.tickets, d.tickets, []),
    deposits: mergeArrayById(current.deposits, d.deposits, []),
    withdrawals: mergeArrayById(current.withdrawals, d.withdrawals, []),
    positions: mergeArrayById(current.positions, d.positions, []),
    trades: mergeArrayById(current.trades, d.trades, []),
    rigs: mergeArrayById(current.rigs, d.rigs, []),
    notifications: mergeArrayById(current.notifications, d.notifications, []),
    deletedUserIds,
    deletedReferralIds,
    deletedPlanIds,
  };

  writeSharedState(next);
  return next;
}
