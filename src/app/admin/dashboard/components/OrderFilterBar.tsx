'use client';

import React from 'react';
import { ShoppingBag, Filter, Search, X } from 'lucide-react';
import { ORDER_STATUS_LIST } from '@/types';

interface OrderFilterBarProps {
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const OrderFilterBar: React.FC<OrderFilterBarProps> = ({
  statusFilter,
  setStatusFilter,
  searchQuery,
  setSearchQuery,
}) => {
  const filterOptions = ['Semua', ...ORDER_STATUS_LIST];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-heritage-cream flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-heritage-amber" /> Tabel Riwayat &amp; Pesanan Masuk
          </h2>
          <p className="text-xs text-heritage-tan">
            Pantau pembayaran, kelola status pesanan konsumen, dan atur estimasi pengukusan bambu.
          </p>
        </div>

        {/* Kolom Pencarian Pesanan */}
        <div role="search" className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-heritage-tan/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Cari pesanan berdasarkan ID, nama, WhatsApp, atau menu"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ORD-..., nama, WA, atau menu..."
            className="w-full bg-heritage-wood border border-heritage-border hover:border-[#543E31] focus:border-heritage-amber focus:ring-2 focus:ring-heritage-amber/25 rounded-xl py-2.5 pl-9 pr-9 text-xs text-heritage-cream placeholder:text-heritage-tan/50 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-tan hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bar Filter Status (termasuk Menunggu Pembayaran & Sedang Dikukus) */}
      <div role="group" aria-label="Filter status pesanan" className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none max-w-full">
        <span className="text-xs font-bold text-heritage-tan flex items-center gap-1 shrink-0">
          <Filter className="w-3.5 h-3.5" /> Filter Status:
        </span>
        {filterOptions.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            aria-pressed={statusFilter === st}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer ${
              statusFilter === st
                ? 'bg-heritage-forest border-[#4CAF50]/40 text-white shadow-lg shadow-heritage-forest/25'
                : 'bg-heritage-wood border-heritage-border text-heritage-tan hover:text-white hover:border-amber-500/40 hover:shadow-md'
            }`}
          >
            {st}
          </button>
        ))}
      </div>
    </div>
  );
};
