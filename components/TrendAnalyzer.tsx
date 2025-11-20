'use client';

import { useEffect, useState } from 'react';
import { CandleData, Trend } from '@/types';
import { analyzeTrend, calculateRSI } from '@/utils/trendAnalyzer';

interface Props {
  data: CandleData[];
}

export default function TrendAnalyzer({ data }: Props) {
  const [trend, setTrend] = useState<Trend | null>(null);
  const [rsi, setRsi] = useState<number>(50);

  useEffect(() => {
    if (data.length > 0) {
      const trendAnalysis = analyzeTrend(data);
      setTrend(trendAnalysis);
      const rsiValue = calculateRSI(data);
      setRsi(rsiValue);
    }
  }, [data]);

  if (!trend) {
    return (
      <div className="text-center text-gray-400 py-8">
        No hay suficientes datos para analizar la tendencia
      </div>
    );
  }

  const getTrendColor = (direction: Trend['direction']) => {
    switch (direction) {
      case 'bullish':
        return 'text-green-400 bg-green-900/30 border-green-600';
      case 'bearish':
        return 'text-red-400 bg-red-900/30 border-red-600';
      case 'sideways':
        return 'text-gray-400 bg-gray-700/30 border-gray-600';
    }
  };

  const getTrendLabel = (direction: Trend['direction']) => {
    switch (direction) {
      case 'bullish':
        return 'Alcista';
      case 'bearish':
        return 'Bajista';
      case 'sideways':
        return 'Lateral';
    }
  };

  const getTrendIcon = (direction: Trend['direction']) => {
    switch (direction) {
      case 'bullish':
        return '📈';
      case 'bearish':
        return '📉';
      case 'sideways':
        return '↔️';
    }
  };

  const getRSIColor = (value: number) => {
    if (value >= 70) return 'text-red-400';
    if (value <= 30) return 'text-green-400';
    return 'text-yellow-400';
  };

  const getRSILabel = (value: number) => {
    if (value >= 70) return 'Sobrecomprado';
    if (value <= 30) return 'Sobrevendido';
    return 'Neutral';
  };

  return (
    <div className="space-y-4">
      {/* Dirección de la tendencia */}
      <div className={`p-4 rounded-lg border ${getTrendColor(trend.direction)}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl">{getTrendIcon(trend.direction)}</span>
            <div>
              <h3 className="font-semibold text-xl">Tendencia {getTrendLabel(trend.direction)}</h3>
              <p className="text-sm opacity-75">Fuerza: {(trend.strength * 100).toFixed(0)}%</p>
            </div>
          </div>
        </div>

        {/* Barra de fuerza */}
        <div className="w-full bg-gray-700 rounded-full h-2 mb-3">
          <div
            className={`h-2 rounded-full ${
              trend.direction === 'bullish' ? 'bg-green-500' :
              trend.direction === 'bearish' ? 'bg-red-500' : 'bg-gray-500'
            }`}
            style={{ width: `${trend.strength * 100}%` }}
          />
        </div>

        {/* Detalles */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-800/50 p-3 rounded">
            <p className="opacity-75 mb-1">Duración Actual</p>
            <p className="font-semibold text-lg">{trend.duration} períodos</p>
          </div>
          <div className="bg-gray-800/50 p-3 rounded">
            <p className="opacity-75 mb-1">Duración Proyectada</p>
            <p className="font-semibold text-lg">{trend.projectedDuration} períodos</p>
          </div>
        </div>
      </div>

      {/* Objetivo de precio */}
      <div className="bg-gray-700/30 border border-gray-600 p-4 rounded-lg">
        <h4 className="font-semibold mb-2">Objetivo Proyectado</h4>
        <p className="text-2xl font-bold">${trend.projectedTarget.toFixed(2)}</p>
        <p className="text-sm opacity-75 mt-1">
          {trend.direction === 'bullish' ? 'Potencial alcista' :
           trend.direction === 'bearish' ? 'Potencial bajista' : 'Rango esperado'}
        </p>
      </div>

      {/* RSI */}
      <div className="bg-gray-700/30 border border-gray-600 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold">Índice de Fuerza Relativa (RSI)</h4>
          <span className={`font-bold text-xl ${getRSIColor(rsi)}`}>{rsi.toFixed(1)}</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
          <div
            className={`h-2 rounded-full ${getRSIColor(rsi).replace('text', 'bg')}`}
            style={{ width: `${rsi}%` }}
          />
        </div>
        <p className="text-sm opacity-75">{getRSILabel(rsi)}</p>
      </div>
    </div>
  );
}
