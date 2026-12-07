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
          <h2 className="text-base sm:text-lg font-bold text-[#F8F4EC] flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#D49B42]" /> Tabel Riwayat &amp; Pesanan Masuk
          </h2>
          <p className="text-xs text-[#C5B8A8]">
            Pantau pembayaran, kelola status pesanan konsumen, dan atur estimasi pengukusan bambu.
          </p>
        </div>

        {/* Kolom Pencarian Pesanan */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#C5B8A8]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ORD-..., nama, WA, atau menu..."
            className="w-full bg-[#1E1510] border border-[#3E2C22] hover:border-[#543E31] focus:border-[#D49B42] rounded-xl py-2 pl-9 pr-8 text-xs text-[#F8F4EC] placeholder:text-[#C5B8A8]/50 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#C5B8A8] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bar Filter Status (termasuk Menunggu Pembayaran & Sedang Dikukus) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none max-w-full">
        <span className="text-xs font-bold text-[#C5B8A8] flex items-center gap-1 shrink-0">
          <Filter className="w-3.5 h-3.5" /> Filter Status:
        </span>
        {filterOptions.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer ${
              statusFilter === st
                ? 'bg-[#2E7D32] border-[#4CAF50]/40 text-white shadow-lg shadow-[#2E7D32]/25'
                : 'bg-[#1E1510] border-[#3E2C22] text-[#C5B8A8] hover:text-white hover:border-amber-500/40 hover:shadow-md'
            }`}
          >
            {st}
          </button>
        ))}
      </div>
    </div>
  );
};
