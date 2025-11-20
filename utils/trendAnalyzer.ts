import { CandleData, Trend } from '@/types';

export function analyzeTrend(data: CandleData[]): Trend | null {
  if (data.length < 20) return null;

  const recentData = data.slice(-50);
  const sma20 = calculateSMA(recentData, 20);
  const sma50 = calculateSMA(recentData, 50);

  const currentPrice = recentData[recentData.length - 1].close;
  const priceChange = currentPrice - recentData[0].close;
  const percentChange = (priceChange / recentData[0].close) * 100;

  // Detectar dirección
  let direction: 'bullish' | 'bearish' | 'sideways' = 'sideways';
  let strength = 0;

  if (Math.abs(percentChange) < 2) {
    direction = 'sideways';
    strength = 0.3;
  } else if (percentChange > 0 && currentPrice > sma20 && sma20 > sma50) {
    direction = 'bullish';
    strength = Math.min(Math.abs(percentChange) / 10, 1);
  } else if (percentChange < 0 && currentPrice < sma20 && sma20 < sma50) {
    direction = 'bearish';
    strength = Math.min(Math.abs(percentChange) / 10, 1);
  } else if (percentChange > 0) {
    direction = 'bullish';
    strength = Math.min(Math.abs(percentChange) / 15, 0.7);
  } else {
    direction = 'bearish';
    strength = Math.min(Math.abs(percentChange) / 15, 0.7);
  }

  // Calcular duración de la tendencia actual
  const duration = calculateTrendDuration(recentData);

  // Proyectar duración futura basada en fuerza
  const projectedDuration = Math.round(duration * (1 + strength * 0.5));

  // Proyectar objetivo de precio
  const avgMove = priceChange / duration;
  const projectedTarget = currentPrice + (avgMove * projectedDuration);

  return {
    direction,
    strength: Number(strength.toFixed(2)),
    duration,
    startIndex: data.length - duration,
    endIndex: data.length - 1,
    projectedDuration,
    projectedTarget: Number(projectedTarget.toFixed(2)),
  };
}

function calculateSMA(data: CandleData[], period: number): number {
  if (data.length < period) return data[data.length - 1]?.close || 0;

  const relevantData = data.slice(-period);
  const sum = relevantData.reduce((acc, candle) => acc + candle.close, 0);
  return sum / period;
}

function calculateTrendDuration(data: CandleData[]): number {
  if (data.length < 2) return 1;

  const isUptrend = data[data.length - 1].close > data[0].close;
  let duration = 1;

  for (let i = data.length - 2; i >= 0; i--) {
    const currentTrend = data[i + 1].close > data[i].close;

    if (isUptrend === currentTrend) {
      duration++;
    } else {
      break;
    }
  }

  return duration;
}

export function calculateEMA(data: CandleData[], period: number): number[] {
  if (data.length < period) return [];

  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  // Primera EMA es una SMA
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }
  ema.push(sum / period);

  // Calcular resto de EMAs
  for (let i = period; i < data.length; i++) {
    const currentEma = (data[i].close - ema[ema.length - 1]) * multiplier + ema[ema.length - 1];
    ema.push(currentEma);
  }

  return ema;
}

export function calculateRSI(data: CandleData[], period: number = 14): number {
  if (data.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = data.length - period; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));

  return Number(rsi.toFixed(2));
}
