export type AppTab =
  | 'home'
  | 'market'
  | 'trade'
  | 'features'
  | 'wallets'
  | 'account'
  | 'admin';

export interface MarketPair {
  symbol: string;
  base: string;
  quote: string;
  name: string;
  lastPrice: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: string;
  color: string;
}

export interface StakingPlan {
  id: string;
  name: string;
  subtitle: string;
  asset: string;
  dailyYieldPercent: number;
  durationDays: number;
  minAmountUsdt: number;
  maxAmountUsdt: number;
  hashrateEquivalent: string;
  featured: boolean;
  active: boolean;
  updatedAt?: number;
}

export interface UserBalances {
  USDT: number;
  BTC: number;
  ETH: number;
  BNB: number;
  SOL: number;
}

export interface SavedAddresses {
  USDT_TRC20: string;
  BTC: string;
  ETH_ERC20: string;
}

export interface UserAccount {
  id: string;
  uid: string;
  name: string;
  email: string;
  password: string;
  country: 'United States';
  referredByCode?: string;
  level: number;
  creditScore: number;
  invitationCode: string;
  kycStatus: 'NONE' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  kycFullName?: string;
  kycDocType?: string;
  kycDocNumber?: string;
  kycFrontImage?: string;
  kycBackImage?: string;
  kycSelfieImage?: string;
  balances: UserBalances;
  savedAddresses: SavedAddresses;
  isAdmin?: boolean;
  status: 'active' | 'suspended';
  joinedAt: string;
  updatedAt?: number;
}

export interface ReferralCode {
  id: string;
  code: string;
  note: string;
  createdAt: string;
  usedCount: number;
  active: boolean;
  updatedAt?: number;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userEmail: string;
  subject: string;
  message: string;
  adminReply?: string;
  status: 'open' | 'replied' | 'closed';
  createdAt: string;
  updatedAt?: number;
}

export interface DepositRequest {
  id: string;
  userId: string;
  userEmail: string;
  asset: 'USDT' | 'BTC' | 'ETH';
  network: string;
  amount: number;
  txHash: string;
  screenshotUrl?: string;
  cashbackUsdt?: number;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  updatedAt?: number;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userEmail: string;
  asset: 'USDT' | 'BTC' | 'ETH';
  network: string;
  address: string;
  amount: number;
  fee: number;
  createdAt: string;
  txid: string;
  status: 'pending' | 'paid' | 'rejected';
  updatedAt?: number;
}

export interface StakingPosition {
  id: string;
  userId: string;
  userEmail: string;
  planId: string;
  planName: string;
  amountUsdt: number;
  dailyYieldPercent: number;
  earnedUsdt: number;
  durationDays: number;
  startedAt: string;
  status: 'active' | 'completed';
  updatedAt?: number;
}

export interface TradeOrder {
  id: string;
  userId: string;
  pair: string;
  side: 'buy' | 'sell';
  orderType: 'spot' | 'timed';
  price: number;
  amountBase: number;
  totalUsdt: number;
  durationLabel?: string;
  yieldPercent?: number;
  profitUsdt?: number;
  createdAt: string;
  status: 'open' | 'filled' | 'won' | 'lost';
  updatedAt?: number;
}

export interface MinerRig {
  id: string;
  userId: string;
  name: string;
  model: string;
  hashrateTh: number;
  dailyBtc: number;
  status: 'online' | 'offline';
  updatedAt?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  targetUserId?: string;
  createdAt: string;
  read: boolean;
  updatedAt?: number;
}

export interface SiteSettings {
  siteTitle: string;
  announcement: string;
  country: 'United States (USA)';
  language: 'English';
  promoBannerTitle: string;
  promoBannerSubtitle: string;
  signUpBonusEnabled: boolean;
  signUpBonusBtc: number;
  signUpBonusUsdt: number;
  depositCashbackThresholdUsdt: number;
  depositCashbackPercent: number;
  supportEmail: string;
  supportTelegram: string;
  depositUsdtTrc20: string;
  depositBtc: string;
  depositEthErc20: string;
  minDepositUsdt: number;
  minWithdrawUsdt: number;
  withdrawFeeUsdt: number;
  adminUsername: string;
  adminPassword: string;
  adminEmails?: string[];
  useLiveMarketFeed: boolean;
  tempLinksRevokedBefore?: number;
}

export interface PoolAppState {
  settings: SiteSettings;
  settingsUpdatedAt?: number;
  markets: MarketPair[];
  plans: StakingPlan[];
  users: UserAccount[];
  referralCodes: ReferralCode[];
  tickets: SupportTicket[];
  activeUserId: string | null;
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  positions: StakingPosition[];
  trades: TradeOrder[];
  rigs: MinerRig[];
  notifications: NotificationItem[];
}
