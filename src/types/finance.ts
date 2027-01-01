export type Lang = "zh" | "en";
export type Theme = "light" | "dark";
export type Scenario = "normal" | "vol" | "squeeze" | "dup";
export type ArbDirection = "rev" | "fwd";
export type MarginStatus = "normal" | "halt_short" | "halt_both";

export interface PairQuote {
  id: string;
  code: string;
  nameZh: string;
  nameEn: string;
  futCode: string;
  isMini: boolean;
  multiplier: number; // 2000 for standard, 100 for mini
  daysToExpiry: number;
  spotBid: number;
  spotAsk: number;
  futBid: number;
  futAsk: number;
  openInterest: number;
  futVolume: number;
  marginStatus: MarginStatus;
  meetingDate: string; // e.g. 115/06/17常 or —
  marginBalance: number;
  marginUtilPct: number;
  shortBalance: number;
  shortUtilPct: number;
  sblSold: number | null;
  sblAvailNextDay: number | null;
  noteZh: string;
  noteEn: string;
  spark: number[];
  source: string;
}

export interface ArbRow extends PairQuote {
  spotLast: number;
  futLast: number;
  lastBasis: number;
  basisPct: number;
  execBasis: number;
  direction: ArbDirection;
  grossPerLot: number;
  spotFee: number;
  spotTax: number;
  futFee: number;
  futTax: number;
  totalCost: number;
  netPerLot: number;
  netPct: number;
  annualizedPct: number;
  fairValue: number;
  mispricing: number;
  breakEvenBasis: number;
  marginEst: number;
  shortGap: number; // 資-券
  marginShortRatio: number; // %
  duplicateWarningWith: string | null;
}

export interface OrderRecord {
  id: string;
  time: string;
  mode: "SIM" | "LIVE";
  sym: string;
  code: string;
  direction: ArbDirection;
  qty: number;
  execBasis: number;
  estNetPnl: number;
  status: "FILLED" | "CANCELLED";
}

export interface KBar {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StrategyState {
  id: "trend_v12" | "ma_cross_demo";
  nameZh: string;
  nameEn: string;
  enabled: boolean;
  position: number;
  avgPrice: number | null;
  unrealizedPnl: number;
  realizedToday: number;
  status: "normal" | "halted";
}

export interface SimTrade {
  id: string;
  strategyId: string;
  side: "LONG" | "SHORT";
  qty: number;
  entryTime: string;
  entryPrice: number;
  exitTime: string;
  exitPrice: number;
  pnl: number;
  reasonZh: string;
  reasonEn: string;
}

export interface BacktestResult {
  trades: SimTrade[];
  equityCurve: { idx: number; time: string; equity: number }[];
  totalPnl: number;
  winRate: number;
  maxDrawdown: number;
  profitFactor: number;
  sharpeProxy: number;
  sortinoProxy: number;
}

export interface SweepRow {
  fast: number;
  slow: number;
  stopLoss: number;
  trades: number;
  totalPnl: number;
  winRate: number;
  maxDrawdown: number;
  sharpeProxy: number;
}

export interface CheckItem {
  key: string;
  labelZh: string;
  labelEn: string;
  passed: boolean;
  detailZh: string;
  detailEn: string;
}
