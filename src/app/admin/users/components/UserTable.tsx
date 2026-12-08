'use client';

import React from 'react';
import { AdminUserSummary, UserRoleFilter } from '@/types';
import {
  Users,
  Search,
  X,
  Phone,
  ShieldCheck,
  History,
  Filter,
} from 'lucide-react';

interface UserTableProps {
  users: AdminUserSummary[];
  roleFilter: UserRoleFilter;
  setRoleFilter: (role: UserRoleFilter) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isLoading: boolean;
  onSelectUser: (user: AdminUserSummary) => void;
}

const ROLE_OPTIONS: Array<{ value: UserRoleFilter; label: string }> = [
  { value: 'all', label: 'Semua Peran' },
  { value: 'customer', label: 'Pelanggan' },
  { value: 'owner', label: 'Owner' },
  { value: 'cashier', label: 'Kasir' },
  { value: 'manager', label: 'Manager' },
];

function getRoleBadgeStyle(role: string): string {
  switch (role.toLowerCase()) {
    case 'owner':
      return 'bg-heritage-amber/20 border-heritage-amber/50 text-heritage-amber';
    case 'cashier':
      return 'bg-blue-900/30 border-blue-600/50 text-blue-300';
    case 'manager':
      return 'bg-purple-900/30 border-purple-600/50 text-purple-300';
    default:
      return 'bg-heritage-forest/20 border-heritage-forest/50 text-emerald-300';
  }
}

function formatDate(raw: string | null): string {
  if (!raw) return 'Belum pernah pesan';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  roleFilter,
  setRoleFilter,
  searchQuery,
  setSearchQuery,
  isLoading,
  onSelectUser,
}) => {
  return (
    <div className="bg-heritage-card border border-heritage-border rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-heritage-cream flex items-center gap-2">
            <Users className="w-5 h-5 text-heritage-amber" /> Daftar Pengguna &amp; Pelanggan
          </h2>
          <p className="text-xs text-heritage-tan">
            Data akun tersinkronisasi langsung dengan database MySQL dan aplikasi Flutter.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-heritage-tan/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, nomor WA, atau ID..."
            className="w-full bg-heritage-wood border border-heritage-border hover:border-[#543E31] focus:border-heritage-amber rounded-xl py-2 pl-9 pr-8 text-xs text-heritage-cream placeholder:text-heritage-tan/50 focus:outline-none transition-colors"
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

      {/* Filter Role */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold text-heritage-tan flex items-center gap-1 shrink-0">
          <Filter className="w-3.5 h-3.5" /> Peran:
        </span>
        {ROLE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setRoleFilter(opt.value)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all duration-200 cursor-pointer ${
              roleFilter === opt.value
                ? 'bg-heritage-forest border-[#4CAF50]/40 text-white shadow-md'
                : 'bg-heritage-wood border-heritage-border text-heritage-tan hover:text-white hover:border-heritage-amber/40'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Tabel */}
      {isLoading ? (
        <div className="rounded-2xl border border-heritage-border overflow-hidden">
          <div className="divide-y divide-heritage-border bg-[#241913]">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="px-4 py-4 flex items-center gap-4">
                <div className="h-4 w-12 rounded skeleton-shimmer" />
                <div className="h-4 w-36 rounded skeleton-shimmer" />
                <div className="h-4 w-28 rounded skeleton-shimmer hidden md:block" />
                <div className="h-6 w-20 rounded-full skeleton-shimmer ml-auto" />
                <div className="h-7 w-28 rounded-xl skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div role="region" aria-label="Tabel pengguna; geser secara horizontal untuk melihat semua kolom" tabIndex={0} className="overflow-x-auto rounded-2xl border border-heritage-border shadow-inner focus-visible:outline-2 focus-visible:outline-heritage-amber focus-visible:outline-offset-2">
          <table className="w-full text-left text-xs min-w-[740px]">
            <caption className="sr-only">Daftar akun pelanggan, peran, ringkasan belanja, dan riwayat pesanan.</caption>
            <thead className="bg-heritage-wood text-heritage-tan uppercase tracking-wider font-bold border-b border-heritage-border">
              <tr>
                <th className="p-3.5 sm:p-4">ID</th>
                <th className="p-3.5 sm:p-4">Nama &amp; Kontak</th>
                <th className="p-3.5 sm:p-4">Peran</th>
                <th className="p-3.5 sm:p-4 text-center">Total Pesanan</th>
                <th className="p-3.5 sm:p-4">Total Belanja</th>
                <th className="p-3.5 sm:p-4">Pesanan Terakhir</th>
                <th className="p-3.5 sm:p-4 text-center">Riwayat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-heritage-border text-heritage-cream">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-heritage-tan">
                    Tidak ada data pengguna yang cocok.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/4 transition-colors">
                    <td className="p-3.5 sm:p-4 font-mono font-extrabold text-heritage-amber">
                      #{u.id}
                    </td>
                    <td className="p-3.5 sm:p-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-heritage-cream">{u.nama}</span>
                        {u.isVerified && (
                          <span title="Terverifikasi">
                            <ShieldCheck className="w-3.5 h-3.5 text-heritage-forest" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-heritage-tan flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-heritage-forest" />
                        <span>{u.noWhatsapp}</span>
                      </p>
                    </td>
                    <td className="p-3.5 sm:p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${getRoleBadgeStyle(
                          u.roleName
                        )}`}
                      >
                        {u.roleName}
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-4 text-center font-extrabold text-heritage-cream">
                      {u.totalOrders}
                    </td>
                    <td className="p-3.5 sm:p-4 font-extrabold text-heritage-amber whitespace-nowrap">
                      Rp {u.totalSpent.toLocaleString('id-ID')}
                    </td>
                    <td className="p-3.5 sm:p-4 text-heritage-tan whitespace-nowrap">
                      {formatDate(u.lastOrderAt)}
                    </td>
                    <td className="p-3.5 sm:p-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectUser(u)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-heritage-wood hover:bg-heritage-forest border border-heritage-border hover:border-[#4CAF50]/40 text-heritage-amber hover:text-white rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>Lihat Riwayat</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
