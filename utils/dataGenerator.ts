import { CandleData } from '@/types';

export function generateSampleData(count: number): CandleData[] {
  const data: CandleData[] = [];
  let basePrice = 150;
  let trend = 1;
  const startTime = Date.now() - count * 24 * 60 * 60 * 1000;

  for (let i = 0; i < count; i++) {
    // Cambio de tendencia ocasional
    if (Math.random() > 0.95) {
      trend *= -1;
    }

    const trendInfluence = trend * (Math.random() * 2 - 0.5);
    const volatility = Math.random() * 3;

    const open = basePrice;
    const close = open + trendInfluence + (Math.random() * 2 - 1);
    const high = Math.max(open, close) + Math.random() * volatility;
    const low = Math.min(open, close) - Math.random() * volatility;

    data.push({
      time: startTime + i * 24 * 60 * 60 * 1000,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.floor(Math.random() * 10000000) + 1000000,
    });

    basePrice = close;
  }

  return data;
}
