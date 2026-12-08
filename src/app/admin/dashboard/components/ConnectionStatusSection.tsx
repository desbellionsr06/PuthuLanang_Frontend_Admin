'use client';

import React from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { POLL_INTERVAL_MS } from '../useDashboardData';

interface ConnectionStatusSectionProps {
  error: string | null;
  lastUpdated: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

// Section: status bar koneksi backend + tombol refresh
export const ConnectionStatusSection: React.FC<ConnectionStatusSectionProps> = ({
  error,
  lastUpdated,
  isRefreshing,
  onRefresh,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-heritage-card border border-heritage-border rounded-2xl px-4 py-3">
      <div role="status" aria-live="polite" aria-atomic="true" className="flex items-center gap-2 text-xs min-w-0 flex-wrap">
        {error ? (
          <>
            <WifiOff className="w-4 h-4 text-red-400 shrink-0" />
            <span className="text-red-400 font-semibold">
              {error.includes('Akses ditolak') || error.includes('403') ? 'Peringatan Akses:' : 'Tidak dapat terhubung ke backend:'}
            </span>
            <span className="text-red-300">
              {error.includes('403') || error.includes('Akses ditolak')
                ? 'Akses ditolak: Dashboard hanya dapat diakses oleh akun admin terdaftar (maks. 3 akun).'
                : error}
            </span>
          </>
        ) : (
          <>
            <span aria-hidden="true" className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4CAF50] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-heritage-forest" />
            </span>
            <Wifi className="w-4 h-4 text-heritage-forest shrink-0" />
            <span className="text-heritage-forest font-semibold">Terhubung ke Backend</span>
            {lastUpdated && (
              <span className="text-heritage-tan">
                — Terakhir diperbarui: {lastUpdated.toLocaleTimeString('id-ID')}
              </span>
            )}
            <span className="text-heritage-tan hidden sm:inline">
              (Auto-refresh setiap {POLL_INTERVAL_MS / 1000} detik)
            </span>
          </>
        )}
      </div>
      <button
        onClick={onRefresh}
        disabled={isRefreshing}
        aria-busy={isRefreshing}
        aria-label={isRefreshing ? 'Sedang memperbarui dashboard' : 'Perbarui dashboard sekarang'}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-heritage-wood border border-heritage-border hover:border-amber-500/50 text-heritage-tan hover:text-heritage-cream text-xs font-bold rounded-xl transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97] disabled:opacity-50 shrink-0 cursor-pointer"
      >
        <RefreshCw className={`w-3.5 h-3.5 text-heritage-amber transition-transform duration-300 ${isRefreshing ? 'animate-spin' : ''}`} />
        {isRefreshing ? 'Memperbarui...' : 'Perbarui Sekarang'}
      </button>
    </div>
  );
};
