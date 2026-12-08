'use client';

import React, { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};
const getServerDateSnapshot = () => '';

const formatTanggalHariIni = () =>
  new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const DashboardHeader: React.FC = () => {
  // Diisi hanya di client via useSyncExternalStore agar bebas hydration mismatch
  const tanggal = useSyncExternalStore(
    emptySubscribe,
    formatTanggalHariIni,
    getServerDateSnapshot
  );

  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-heritage-card border border-heritage-border p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl">
      <div className="space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-extrabold text-heritage-cream">
            Dashboard Admin - Puthu Lanang
          </h1>
          <span className="px-2.5 py-0.5 bg-heritage-forest text-white text-[10px] font-extrabold rounded-full uppercase tracking-wider shadow-xs">
            PEMANTAU / MANAJER
          </span>
        </div>
        <p className="text-xs text-heritage-tan">
          Ringkasan data transaksi real-time & manajemen antrean dapur Celaket Malang.
        </p>
      </div>

      <div className="text-left sm:text-right text-xs text-heritage-tan bg-heritage-wood px-3.5 py-2 rounded-xl border border-heritage-border shrink-0 sm:min-w-48">
        Tanggal Hari Ini: <span className="text-heritage-amber font-bold block sm:inline" suppressHydrationWarning>{tanggal}</span>
      </div>
    </header>
  );
};
