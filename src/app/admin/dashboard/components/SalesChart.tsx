'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendingUp, BarChart2, RefreshCw, Calendar } from 'lucide-react';
import { fetchSalesChart, SalesChartPoint as ChartPoint } from '@/lib/adminApi';
import { BACKEND_URL } from '@/lib/config';

// ─────────────────────────────────────────────
// Custom Tooltip untuk Recharts
// ─────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div role="status" aria-live="polite" aria-label={`Rincian penjualan ${label ?? ''}`} className="bg-[#241913] border border-heritage-border rounded-xl p-3 shadow-2xl text-xs min-w-[160px]">
      <p className="text-heritage-amber font-extrabold mb-2">{label || 'Tanggal tidak tersedia'}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-4 mb-1">
          <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-bold text-heritage-cream">
            {entry.name === 'Pendapatan'
              ? `Rp ${new Intl.NumberFormat('id-ID').format(entry.value)}`
              : `${new Intl.NumberFormat('id-ID').format(entry.value)} pesanan`}
          </span>
        </div>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────
// Komponen Utama SalesChart
// ─────────────────────────────────────────────
export const SalesChart: React.FC = () => {
  const [data, setData] = useState<ChartPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState<7 | 14 | 30>(7);
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  const fetchChart = useCallback(async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    setError(null);
    try {
      const json = await fetchSalesChart(days);
      setData(json.data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat grafik');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [days]);

  // Load awal + saat rentang hari berubah (setState hanya di callback async)
  useEffect(() => {
    let active = true;
    fetchSalesChart(days)
      .then((json) => {
        if (!active) return;
        setData(json.data || []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Gagal memuat grafik');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  // Hitung summary (aman terhadap null/NaN)
  const totalOrders = data.reduce((s, d) => s + (Number(d.total_orders) || 0), 0);
  const totalRevenue = data.reduce((s, d) => s + (Number(d.total_revenue) || 0), 0);
  const avgOrders = data.length > 0 ? (totalOrders / data.length).toFixed(1) : '0.0';

  return (
    <div className="bg-heritage-card border border-heritage-border rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-heritage-cream flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-heritage-amber" />
            Grafik Penjualan Real-time
          </h2>
          <p className="text-xs text-heritage-tan mt-0.5">
            Data pesanan & pendapatan harian dari database
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Toggle Tipe Grafik */}
          <div className="flex items-center bg-heritage-wood border border-heritage-border rounded-xl p-0.5 gap-0.5">
            <button
              onClick={() => setChartType('area')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 ease-out active:scale-[0.97] flex items-center gap-1 cursor-pointer ${
                chartType === 'area'
                  ? 'bg-heritage-amber text-heritage-wood shadow-md'
                  : 'text-heritage-tan hover:text-white hover:bg-heritage-card'
              }`}
            >
              <TrendingUp className="w-3 h-3" /> Area
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 ease-out active:scale-[0.97] flex items-center gap-1 cursor-pointer ${
                chartType === 'bar'
                  ? 'bg-heritage-amber text-heritage-wood shadow-md'
                  : 'text-heritage-tan hover:text-white hover:bg-heritage-card'
              }`}
            >
              <BarChart2 className="w-3 h-3" /> Bar
            </button>
          </div>

          {/* Toggle Rentang Hari */}
          <div className="flex items-center bg-heritage-wood border border-heritage-border rounded-xl p-0.5 gap-0.5">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 ease-out active:scale-[0.97] cursor-pointer ${
                  days === d
                    ? 'bg-heritage-forest text-white shadow-md shadow-heritage-forest/25'
                    : 'text-heritage-tan hover:text-white hover:bg-heritage-card'
                }`}
              >
                {d}H
              </button>
            ))}
          </div>

          {/* Tombol Refresh */}
          <button
            onClick={() => fetchChart(true)}
            disabled={isRefreshing}
            className="p-2 bg-heritage-wood border border-heritage-border hover:border-amber-500/50 rounded-xl transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 active:scale-[0.97] cursor-pointer"
            title="Refresh Grafik"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-heritage-amber transition-transform duration-300 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Pesanan', value: `${totalOrders}`, sub: `${days} hari terakhir` },
          { label: 'Total Pendapatan', value: `Rp ${(totalRevenue / 1000).toFixed(0)}k`, sub: `${days} hari terakhir` },
          { label: 'Rata-rata/Hari', value: `${avgOrders}`, sub: 'pesanan per hari' },
        ].map((c, i) => (
          <div
            key={i}
            className="bg-heritage-wood border border-heritage-border hover:border-amber-500/40 rounded-xl p-3 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg"
          >
            <p className="text-[10px] text-heritage-tan uppercase tracking-wide">{c.label}</p>
            {isLoading ? (
              <div className="h-6 w-16 rounded-md skeleton-shimmer mt-1 mb-0.5" />
            ) : (
              <p className="text-base sm:text-xl font-extrabold text-heritage-amber mt-0.5">{c.value}</p>
            )}
            <p className="text-[10px] text-heritage-tan">{c.sub}</p>
          </div>
        ))}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {isLoading
          ? 'Ringkasan grafik penjualan sedang dimuat.'
          : `Ringkasan ${days} hari: ${new Intl.NumberFormat('id-ID').format(totalOrders)} pesanan,
              pendapatan Rp ${new Intl.NumberFormat('id-ID').format(totalRevenue)},
              rata-rata ${avgOrders} pesanan per hari.`}
      </p>

      {/* Grafik Area */}
      {isLoading ? (
        <div className="h-52 rounded-2xl bg-heritage-wood border border-heritage-border p-4 flex flex-col justify-end gap-3">
          <div className="flex items-end gap-2.5 h-36 px-2">
            {[45, 70, 52, 85, 65, 92, 60].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 rounded-t-lg skeleton-shimmer"
              />
            ))}
          </div>
          <div className="h-3 w-48 mx-auto rounded-full skeleton-shimmer" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-52 gap-2">
          <Calendar className="w-8 h-8 text-heritage-tan/40" />
          <p className="text-heritage-tan text-xs text-center">
            Gagal memuat grafik: {error}
            <br />
            <span className="text-heritage-amber">Pastikan backend API ({BACKEND_URL}) berjalan normal.</span>
          </p>
        </div>
      ) : data.every(d => d.total_orders === 0) ? (
        <div className="flex flex-col items-center justify-center h-52 gap-2">
          <TrendingUp className="w-8 h-8 text-heritage-tan/30" />
          <p className="text-heritage-tan text-xs text-center">
            Belum ada data pesanan dalam {days} hari terakhir.
          </p>
        </div>
      ) : chartType === 'area' ? (
        <div className="h-52 sm:h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradOrders" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D49B42" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#D49B42" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2E7D32" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#3E2C22" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#C5B8A8', fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: '#3E2C22' }}
            />
            <YAxis
              yAxisId="orders"
              tick={{ fill: '#C5B8A8', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={28}
            />
            <YAxis
              yAxisId="revenue"
              orientation="right"
              tick={{ fill: '#C5B8A8', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
              width={40}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '11px', color: '#C5B8A8', paddingTop: '8px' }}
            />
            <Area
              yAxisId="orders"
              type="monotone"
              dataKey="total_orders"
              name="Pesanan"
              stroke="#D49B42"
              strokeWidth={2}
              fill="url(#gradOrders)"
              dot={{ fill: '#D49B42', r: 3 }}
              activeDot={{ r: 5, fill: '#D49B42' }}
            />
            <Area
              yAxisId="revenue"
              type="monotone"
              dataKey="total_revenue"
              name="Pendapatan"
              stroke="#2E7D32"
              strokeWidth={2}
              fill="url(#gradRevenue)"
              dot={{ fill: '#2E7D32', r: 3 }}
              activeDot={{ r: 5, fill: '#2E7D32' }}
            />
          </AreaChart>
        </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-52 sm:h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3E2C22" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#C5B8A8', fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: '#3E2C22' }}
            />
            <YAxis
              tick={{ fill: '#C5B8A8', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={28}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '11px', color: '#C5B8A8', paddingTop: '8px' }}
            />
            <Bar
              dataKey="total_orders"
              name="Pesanan"
              fill="#D49B42"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
