'use client';

import { useEffect, useState } from 'react';
import { CandleData, Pattern } from '@/types';
import { detectPatterns } from '@/utils/patternDetector';
import { format } from 'date-fns';

interface Props {
  data: CandleData[];
}

export default function PatternAnalyzer({ data }: Props) {
  const [patterns, setPatterns] = useState<Pattern[]>([]);

  useEffect(() => {
    if (data.length > 0) {
      const detected = detectPatterns(data);
      // Obtener los últimos 10 patrones
      setPatterns(detected.slice(-10).reverse());
    }
  }, [data]);

  const getPatternColor = (type: Pattern['type']) => {
    switch (type) {
      case 'bullish':
        return 'text-green-400 bg-green-900/30 border-green-600';
      case 'bearish':
        return 'text-red-400 bg-red-900/30 border-red-600';
      case 'neutral':
        return 'text-yellow-400 bg-yellow-900/30 border-yellow-600';
    }
  };

  const getPatternIcon = (type: Pattern['type']) => {
    switch (type) {
      case 'bullish':
        return '↑';
      case 'bearish':
        return '↓';
      case 'neutral':
        return '→';
    }
  };

  if (patterns.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        No se detectaron patrones en los datos actuales
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {patterns.map((pattern, idx) => (
        <div
          key={`${pattern.time}-${idx}`}
          className={`p-4 rounded-lg border ${getPatternColor(pattern.type)}`}
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{getPatternIcon(pattern.type)}</span>
              <h3 className="font-semibold text-lg">{pattern.name}</h3>
            </div>
            <span className="text-sm opacity-75">
              {format(new Date(pattern.time), 'dd/MM/yyyy')}
            </span>
          </div>
          <p className="text-sm opacity-90 mb-2">{pattern.description}</p>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-gray-700 px-2 py-1 rounded">
              Confianza: {(pattern.confidence * 100).toFixed(0)}%
            </span>
            <span className="text-xs bg-gray-700 px-2 py-1 rounded capitalize">
              {pattern.type === 'bullish' ? 'Alcista' : pattern.type === 'bearish' ? 'Bajista' : 'Neutral'}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
