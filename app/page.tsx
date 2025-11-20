'use client';

import { useState, useEffect } from 'react';
import CandlestickChart from '@/components/CandlestickChart';
import PatternAnalyzer from '@/components/PatternAnalyzer';
import TrendAnalyzer from '@/components/TrendAnalyzer';
import BacktestingPanel from '@/components/BacktestingPanel';
import { generateSampleData } from '@/utils/dataGenerator';
import { CandleData } from '@/types';

export default function Home() {
  const [symbol, setSymbol] = useState('AAPL');
  const [timeframe, setTimeframe] = useState('1D');
  const [candleData, setCandleData] = useState<CandleData[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    // Simulando carga de datos - en producción conectaría con una API real
    setTimeout(() => {
      const data = generateSampleData(200);
      setCandleData(data);
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAnalyze = () => {
    loadData();
  };

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Analizador de Velas Chinas
        </h1>

        {/* Panel de control */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Símbolo</label>
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                className="w-full px-4 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                placeholder="AAPL"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Temporalidad</label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
              >
                <option value="1m">1 Minuto</option>
                <option value="5m">5 Minutos</option>
                <option value="15m">15 Minutos</option>
                <option value="1h">1 Hora</option>
                <option value="4h">4 Horas</option>
                <option value="1D">1 Día</option>
                <option value="1W">1 Semana</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded font-medium transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
              >
                {loading ? 'Cargando...' : 'Analizar'}
              </button>
            </div>
          </div>
        </div>

        {/* Gráfico de velas */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 shadow-xl">
          <h2 className="text-2xl font-semibold mb-4">Gráfico de Velas</h2>
          <CandlestickChart data={candleData} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Analizador de patrones */}
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-2xl font-semibold mb-4">Patrones Detectados</h2>
            <PatternAnalyzer data={candleData} />
          </div>

          {/* Analizador de tendencias */}
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-2xl font-semibold mb-4">Análisis de Tendencia</h2>
            <TrendAnalyzer data={candleData} />
          </div>
        </div>

        {/* Panel de Backtesting */}
        <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
          <h2 className="text-2xl font-semibold mb-4">Backtesting</h2>
          <BacktestingPanel data={candleData} symbol={symbol} />
        </div>
      </div>
    </main>
  );
}
