import { CandleData, BacktestResult, BacktestInstance, Pattern } from '@/types';
import { detectPatterns } from './patternDetector';

export function runBacktest(
  data: CandleData[],
  patternName: string,
  holdingPeriod: number = 5
): BacktestResult | null {
  const patterns = detectPatterns(data);
  const targetPatterns = patterns.filter(p => p.name === patternName);

  if (targetPatterns.length === 0) {
    return null;
  }

  const instances: BacktestInstance[] = [];

  for (const pattern of targetPatterns) {
    const entryIndex = pattern.index + 1;
    const exitIndex = Math.min(entryIndex + holdingPeriod, data.length - 1);

    if (exitIndex >= data.length) continue;

    const entryPrice = data[entryIndex].open;
    const exitPrice = data[exitIndex].close;
    const returnPct = ((exitPrice - entryPrice) / entryPrice) * 100;

    const expectedDirection = pattern.type === 'bullish' ? 1 : pattern.type === 'bearish' ? -1 : 0;
    const actualDirection = returnPct > 0 ? 1 : returnPct < 0 ? -1 : 0;
    const success = expectedDirection === actualDirection || (expectedDirection === 0 && Math.abs(returnPct) < 1);

    instances.push({
      date: pattern.time,
      entryPrice: Number(entryPrice.toFixed(2)),
      exitPrice: Number(exitPrice.toFixed(2)),
      return: Number(returnPct.toFixed(2)),
      success,
    });
  }

  if (instances.length === 0) {
    return null;
  }

  const successCount = instances.filter(i => i.success).length;
  const successRate = (successCount / instances.length) * 100;
  const avgReturn = instances.reduce((acc, i) => acc + i.return, 0) / instances.length;
  const bestReturn = Math.max(...instances.map(i => i.return));
  const worstReturn = Math.min(...instances.map(i => i.return));

  return {
    pattern: patternName,
    occurrences: instances.length,
    successRate: Number(successRate.toFixed(2)),
    avgReturn: Number(avgReturn.toFixed(2)),
    bestReturn: Number(bestReturn.toFixed(2)),
    worstReturn: Number(worstReturn.toFixed(2)),
    instances,
  };
}

export function runFullBacktest(data: CandleData[], holdingPeriod: number = 5): BacktestResult[] {
  const patterns = detectPatterns(data);
  const uniquePatternNames = [...new Set(patterns.map(p => p.name))];

  const results: BacktestResult[] = [];

  for (const patternName of uniquePatternNames) {
    const result = runBacktest(data, patternName, holdingPeriod);
    if (result) {
      results.push(result);
    }
  }

  // Ordenar por tasa de éxito
  return results.sort((a, b) => b.successRate - a.successRate);
}

export function findRecurrences(data: CandleData[], patternName: string): Pattern[] {
  const allPatterns = detectPatterns(data);
  return allPatterns.filter(p => p.name === patternName);
}
