'use client';

import { useState, useEffect } from 'react';
import { CandleData, BacktestResult } from '@/types';
import { runFullBacktest, findRecurrences } from '@/utils/backtesting';
import { format } from 'date-fns';

interface Props {
  data: CandleData[];
  symbol: string;
}

export default function BacktestingPanel({ data, symbol }: Props) {
  const [results, setResults] = useState<BacktestResult[]>([]);
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  const [holdingPeriod, setHoldingPeriod] = useState(5);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (data.length > 0) {
      runBacktestAnalysis();
    }
  }, [data]);

  const runBacktestAnalysis = () => {
    setLoading(true);
    setTimeout(() => {
      const backtestResults = runFullBacktest(data, holdingPeriod);
      setResults(backtestResults);
      setLoading(false);
    }, 500);
  };

  const handleHoldingPeriodChange = (newPeriod: number) => {
    setHoldingPeriod(newPeriod);
    if (data.length > 0) {
      setLoading(true);
      setTimeout(() => {
        const backtestResults = runFullBacktest(data, newPeriod);
        setResults(backtestResults);
        setLoading(false);
      }, 300);
    }
  };

  const selectedResult = results.find(r => r.pattern === selectedPattern);

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-gray-400">Ejecutando backtesting...</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        No hay suficientes datos para ejecutar backtesting
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Control de período */}
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium">Período de Retención:</label>
        <select
          value={holdingPeriod}
          onChange={(e) => handleHoldingPeriodChange(Number(e.target.value))}
          className="px-4 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
        >
          <option value={3}>3 períodos</option>
          <option value={5}>5 períodos</option>
          <option value={10}>10 períodos</option>
          <option value={20}>20 períodos</option>
        </select>
      </div>

      {/* Resumen de resultados */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((result) => (
          <div
            key={result.pattern}
            onClick={() => setSelectedPattern(result.pattern === selectedPattern ? null : result.pattern)}
            className={`p-4 rounded-lg border cursor-pointer transition-all ${
              selectedPattern === result.pattern
                ? 'border-blue-500 bg-blue-900/20'
                : 'border-gray-600 bg-gray-700/30 hover:border-gray-500'
            }`}
          >
            <h3 className="font-semibold mb-2">{result.pattern}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Ocurrencias:</span>
                <span className="font-medium">{result.occurrences}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Tasa de Éxito:</span>
                <span className={`font-medium ${
                  result.successRate >= 60 ? 'text-green-400' :
                  result.successRate >= 40 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {result.successRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Retorno Promedio:</span>
                <span className={`font-medium ${
                  result.avgReturn >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {result.avgReturn >= 0 ? '+' : ''}{result.avgReturn.toFixed(2)}%
                </span>
              </div>
            </div>
            {selectedPattern === result.pattern && (
              <div className="mt-3 pt-3 border-t border-gray-600">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Mejor Retorno:</span>
                    <span className="text-green-400">+{result.bestReturn.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Peor Retorno:</span>
                    <span className="text-red-400">{result.worstReturn.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Detalles del patrón seleccionado */}
      {selectedResult && (
        <div className="bg-gray-700/30 border border-gray-600 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4">
            Detalle de Operaciones - {selectedResult.pattern}
          </h3>
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-gray-800">
                <tr className="border-b border-gray-600">
                  <th className="text-left py-2 px-3">Fecha</th>
                  <th className="text-right py-2 px-3">Entrada</th>
                  <th className="text-right py-2 px-3">Salida</th>
                  <th className="text-right py-2 px-3">Retorno</th>
                  <th className="text-center py-2 px-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {selectedResult.instances.map((instance, idx) => (
                  <tr key={idx} className="border-b border-gray-700 hover:bg-gray-700/50">
                    <td className="py-2 px-3">
                      {format(new Date(instance.date), 'dd/MM/yyyy')}
                    </td>
                    <td className="text-right py-2 px-3">
                      ${instance.entryPrice.toFixed(2)}
                    </td>
                    <td className="text-right py-2 px-3">
                      ${instance.exitPrice.toFixed(2)}
                    </td>
                    <td className={`text-right py-2 px-3 font-medium ${
                      instance.return >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {instance.return >= 0 ? '+' : ''}{instance.return.toFixed(2)}%
                    </td>
                    <td className="text-center py-2 px-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        instance.success
                          ? 'bg-green-900/30 text-green-400 border border-green-600'
                          : 'bg-red-900/30 text-red-400 border border-red-600'
                      }`}>
                        {instance.success ? '✓' : '✗'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
