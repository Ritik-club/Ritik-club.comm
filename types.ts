
export enum ColorType { RED = 'RED', GREEN = 'GREEN', VIOLET = 'VIOLET' }
export type BigSmallType = 'Big' | 'Small';
export type BetStatus = 'Pending' | 'Win' | 'Loss';
export type TransactionStatus = 'Pending' | 'Completed' | 'Rejected';
export type TransactionType = 'Deposit' | 'Withdrawal' | 'Gift' | 'Reward';
export type GameMode = '30sec'; // Only 30sec mode remains
export type ImageSize = '1K' | '2K' | '4K';

export enum GameType {
  WINGO = 'WINGO', K3 = 'K3', D5 = '5D', TRX = 'TRX', AVIATOR = 'AVIATOR',
  AVIA_MASTER = 'AVIA_MASTER', MINES = 'MINES', CHICKEN = 'CHICKEN',
  CHICKEN_ROAD_2 = 'CHICKEN_ROAD_2', VORTEX = 'VORTEX', CRICKET = 'CRICKET',
  DRAGON_TIGER = 'DRAGON_TIGER', PLINKO = 'PLINKO', BACCARAT = 'BACCARAT'
}

export interface UserState {
  balance: number;
  id: string;
  phone: string;
  password?: string;
  referralCode: string;
  avatarUrl?: string;
  vipLevel: number;
  totalTurnover: number;
  hasDeposited: boolean;
}

export enum Tab { HOME = 'HOME', HISTORY = 'HISTORY', LEADERBOARD = 'LEADERBOARD', WALLET = 'WALLET', PROFILE = 'PROFILE', SUPPORT = 'SUPPORT', ADMIN = 'ADMIN' }

export interface GameResult { id: string; period: string; number: number; colors: ColorType[]; bigSmall: BigSmallType; timestamp: number; }
export interface UserBet { id: string; game: GameType; period: string; mode: GameMode | string; amount: number; selection: any; status: BetStatus; payout?: number; timestamp: number; }
export interface Transaction { 
  id: string; 
  userId: string; 
  type: TransactionType; 
  amount?: number; 
  coins: number; 
  status: TransactionStatus; 
  timestamp: number; 
  utr?: string; 
  upiId?: string; 
  userUpiId?: string; // New: Depositor's UPI ID
  screenshotUrl?: string; // New: Base64 or Blob URL of payment screenshot
  tdsAmount?: number; 
  adminMessage?: string; 
}
export interface GiftCode { code: string; coins: number; }
export interface GlobalNotice { text: string; updatedAt: number; }
