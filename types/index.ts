export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Pattern {
  name: string;
  type: 'bullish' | 'bearish' | 'neutral';
  index: number;
  time: number;
  confidence: number;
  description: string;
}

export interface Trend {
  direction: 'bullish' | 'bearish' | 'sideways';
  strength: number;
  duration: number;
  startIndex: number;
  endIndex: number;
  projectedDuration: number;
  projectedTarget: number;
}

export interface BacktestResult {
  pattern: string;
  occurrences: number;
  successRate: number;
  avgReturn: number;
  bestReturn: number;
  worstReturn: number;
  instances: BacktestInstance[];
}

export interface BacktestInstance {
  date: number;
  entryPrice: number;
  exitPrice: number;
  return: number;
  success: boolean;
}
