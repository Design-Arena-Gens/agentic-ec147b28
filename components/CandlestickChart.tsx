'use client';

import { useEffect, useRef } from 'react';
import { CandleData } from '@/types';

interface Props {
  data: CandleData[];
}

export default function CandlestickChart({ data }: Props) {
  const chartContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !chartContainerRef.current || data.length === 0) return;

    import('lightweight-charts').then(({ createChart, ColorType }) => {
      const chart = createChart(chartContainerRef.current!, {
        layout: {
          background: { type: ColorType.Solid, color: '#1e293b' },
          textColor: '#d1d5db',
        },
        width: chartContainerRef.current!.clientWidth,
        height: 400,
        grid: {
          vertLines: { color: '#334155' },
          horzLines: { color: '#334155' },
        },
        timeScale: {
          timeVisible: true,
          secondsVisible: false,
        },
      });

      const candlestickSeries = chart.addCandlestickSeries({
        upColor: '#10b981',
        downColor: '#ef4444',
        borderVisible: false,
        wickUpColor: '#10b981',
        wickDownColor: '#ef4444',
      });

      const formattedData = data.map(candle => ({
        time: (candle.time / 1000) as any,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      }));

      candlestickSeries.setData(formattedData);
      chart.timeScale().fitContent();

      const handleResize = () => {
        if (chartContainerRef.current) {
          chart.applyOptions({ width: chartContainerRef.current.clientWidth });
        }
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        chart.remove();
      };
    });
  }, [data]);

  return (
    <div className="w-full">
      {data.length === 0 ? (
        <div className="h-[400px] flex items-center justify-center text-gray-400">
          No hay datos disponibles
        </div>
      ) : (
        <div ref={chartContainerRef} className="w-full" />
      )}
    </div>
  );
}
