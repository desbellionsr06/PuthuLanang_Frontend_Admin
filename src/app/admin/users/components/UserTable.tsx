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
      return 'bg-[#D49B42]/20 border-[#D49B42]/50 text-[#D49B42]';
    case 'cashier':
      return 'bg-blue-900/30 border-blue-600/50 text-blue-300';
    case 'manager':
      return 'bg-purple-900/30 border-purple-600/50 text-purple-300';
    default:
      return 'bg-[#2E7D32]/20 border-[#2E7D32]/50 text-emerald-300';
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
    <div className="bg-[#2A1D16] border border-[#3E2C22] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#F8F4EC] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#D49B42]" /> Daftar Pengguna &amp; Pelanggan
          </h2>
          <p className="text-xs text-[#C5B8A8]">
            Data akun tersinkronisasi langsung dengan database MySQL dan aplikasi Flutter.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#C5B8A8]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, nomor WA, atau ID..."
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

      {/* Filter Role */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold text-[#C5B8A8] flex items-center gap-1 shrink-0">
          <Filter className="w-3.5 h-3.5" /> Peran:
        </span>
        {ROLE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setRoleFilter(opt.value)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all duration-200 cursor-pointer ${
              roleFilter === opt.value
                ? 'bg-[#2E7D32] border-[#4CAF50]/40 text-white shadow-md'
                : 'bg-[#1E1510] border-[#3E2C22] text-[#C5B8A8] hover:text-white hover:border-[#D49B42]/40'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Tabel */}
      {isLoading ? (
        <div className="rounded-2xl border border-[#3E2C22] overflow-hidden">
          <div className="divide-y divide-[#3E2C22] bg-[#241913]">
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
        <div className="overflow-x-auto rounded-2xl border border-[#3E2C22] shadow-inner">
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead className="bg-[#1E1510] text-[#C5B8A8] uppercase tracking-wider font-bold border-b border-[#3E2C22]">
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
            <tbody className="divide-y divide-[#3E2C22] text-[#F8F4EC]">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#C5B8A8]">
                    Tidak ada data pengguna yang cocok.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="p-3.5 sm:p-4 font-mono font-extrabold text-[#D49B42]">
                      #{u.id}
                    </td>
                    <td className="p-3.5 sm:p-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#F8F4EC]">{u.nama}</span>
                        {u.isVerified && (
                          <span title="Terverifikasi">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#2E7D32]" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#C5B8A8] flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-[#2E7D32]" />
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
                    <td className="p-3.5 sm:p-4 text-center font-extrabold text-[#F8F4EC]">
                      {u.totalOrders}
                    </td>
                    <td className="p-3.5 sm:p-4 font-extrabold text-[#D49B42] whitespace-nowrap">
                      Rp {u.totalSpent.toLocaleString('id-ID')}
                    </td>
                    <td className="p-3.5 sm:p-4 text-[#C5B8A8] whitespace-nowrap">
                      {formatDate(u.lastOrderAt)}
                    </td>
                    <td className="p-3.5 sm:p-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectUser(u)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1E1510] hover:bg-[#2E7D32] border border-[#3E2C22] hover:border-[#4CAF50]/40 text-[#D49B42] hover:text-white rounded-xl text-[11px] font-bold transition-all cursor-pointer"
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
