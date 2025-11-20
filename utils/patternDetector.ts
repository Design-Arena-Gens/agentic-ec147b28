import { CandleData, Pattern } from '@/types';

export function detectPatterns(data: CandleData[]): Pattern[] {
  const patterns: Pattern[] = [];

  for (let i = 2; i < data.length; i++) {
    const curr = data[i];
    const prev = data[i - 1];
    const prev2 = data[i - 2];

    // Doji
    const dojiPattern = detectDoji(curr, i);
    if (dojiPattern) patterns.push(dojiPattern);

    // Hammer y Hanging Man
    const hammerPattern = detectHammer(curr, prev, i);
    if (hammerPattern) patterns.push(hammerPattern);

    // Engulfing
    const engulfingPattern = detectEngulfing(curr, prev, i);
    if (engulfingPattern) patterns.push(engulfingPattern);

    // Morning/Evening Star
    const starPattern = detectStar(curr, prev, prev2, i);
    if (starPattern) patterns.push(starPattern);

    // Three White Soldiers / Three Black Crows
    const threePattern = detectThreeSoldiersCrows(curr, prev, prev2, i);
    if (threePattern) patterns.push(threePattern);

    // Shooting Star
    const shootingStarPattern = detectShootingStar(curr, prev, i);
    if (shootingStarPattern) patterns.push(shootingStarPattern);
  }

  return patterns;
}

function detectDoji(candle: CandleData, index: number): Pattern | null {
  const bodySize = Math.abs(candle.close - candle.open);
  const totalRange = candle.high - candle.low;

  if (bodySize / totalRange < 0.1 && totalRange > 0) {
    return {
      name: 'Doji',
      type: 'neutral',
      index,
      time: candle.time,
      confidence: 0.75,
      description: 'Indecisión en el mercado, posible cambio de tendencia',
    };
  }
  return null;
}

function detectHammer(curr: CandleData, prev: CandleData, index: number): Pattern | null {
  const body = Math.abs(curr.close - curr.open);
  const lowerShadow = Math.min(curr.open, curr.close) - curr.low;
  const upperShadow = curr.high - Math.max(curr.open, curr.close);
  const totalRange = curr.high - curr.low;

  if (lowerShadow > body * 2 && upperShadow < body * 0.3 && totalRange > 0) {
    const isBullish = prev.close > prev.open || curr.close > curr.open;
    return {
      name: isBullish ? 'Hammer' : 'Hanging Man',
      type: isBullish ? 'bullish' : 'bearish',
      index,
      time: curr.time,
      confidence: 0.7,
      description: isBullish
        ? 'Posible reversión alcista'
        : 'Posible reversión bajista',
    };
  }
  return null;
}

function detectEngulfing(curr: CandleData, prev: CandleData, index: number): Pattern | null {
  const currBody = Math.abs(curr.close - curr.open);
  const prevBody = Math.abs(prev.close - prev.open);

  const currBullish = curr.close > curr.open;
  const prevBullish = prev.close > prev.open;

  // Bullish Engulfing
  if (!prevBullish && currBullish &&
      curr.open <= prev.close &&
      curr.close >= prev.open &&
      currBody > prevBody) {
    return {
      name: 'Bullish Engulfing',
      type: 'bullish',
      index,
      time: curr.time,
      confidence: 0.85,
      description: 'Fuerte señal de reversión alcista',
    };
  }

  // Bearish Engulfing
  if (prevBullish && !currBullish &&
      curr.open >= prev.close &&
      curr.close <= prev.open &&
      currBody > prevBody) {
    return {
      name: 'Bearish Engulfing',
      type: 'bearish',
      index,
      time: curr.time,
      confidence: 0.85,
      description: 'Fuerte señal de reversión bajista',
    };
  }

  return null;
}

function detectStar(curr: CandleData, prev: CandleData, prev2: CandleData, index: number): Pattern | null {
  const prevBody = Math.abs(prev.close - prev.open);
  const prevTotalRange = prev.high - prev.low;

  if (prevBody / prevTotalRange < 0.3 && prevTotalRange > 0) {
    const prev2Bullish = prev2.close > prev2.open;
    const currBullish = curr.close > curr.open;

    // Morning Star
    if (!prev2Bullish && currBullish && curr.close > prev2.close) {
      return {
        name: 'Morning Star',
        type: 'bullish',
        index,
        time: curr.time,
        confidence: 0.8,
        description: 'Patrón de reversión alcista de tres velas',
      };
    }

    // Evening Star
    if (prev2Bullish && !currBullish && curr.close < prev2.close) {
      return {
        name: 'Evening Star',
        type: 'bearish',
        index,
        time: curr.time,
        confidence: 0.8,
        description: 'Patrón de reversión bajista de tres velas',
      };
    }
  }

  return null;
}

function detectThreeSoldiersCrows(
  curr: CandleData,
  prev: CandleData,
  prev2: CandleData,
  index: number
): Pattern | null {
  const currBullish = curr.close > curr.open;
  const prevBullish = prev.close > prev.open;
  const prev2Bullish = prev2.close > prev2.open;

  // Three White Soldiers
  if (currBullish && prevBullish && prev2Bullish &&
      curr.close > prev.close && prev.close > prev2.close &&
      curr.open > prev.open && curr.open < prev.close) {
    return {
      name: 'Three White Soldiers',
      type: 'bullish',
      index,
      time: curr.time,
      confidence: 0.82,
      description: 'Fuerte patrón de continuación alcista',
    };
  }

  // Three Black Crows
  if (!currBullish && !prevBullish && !prev2Bullish &&
      curr.close < prev.close && prev.close < prev2.close &&
      curr.open < prev.open && curr.open > prev.close) {
    return {
      name: 'Three Black Crows',
      type: 'bearish',
      index,
      time: curr.time,
      confidence: 0.82,
      description: 'Fuerte patrón de continuación bajista',
    };
  }

  return null;
}

function detectShootingStar(curr: CandleData, prev: CandleData, index: number): Pattern | null {
  const body = Math.abs(curr.close - curr.open);
  const upperShadow = curr.high - Math.max(curr.open, curr.close);
  const lowerShadow = Math.min(curr.open, curr.close) - curr.low;
  const totalRange = curr.high - curr.low;

  if (upperShadow > body * 2 && lowerShadow < body * 0.3 && totalRange > 0) {
    const prevBullish = prev.close > prev.open;
    return {
      name: 'Shooting Star',
      type: 'bearish',
      index,
      time: curr.time,
      confidence: 0.72,
      description: 'Posible reversión bajista después de tendencia alcista',
    };
  }

  return null;
}
