'use client';

import React from 'react';
import {
  AdminOrderModel,
  AdminUserSummary,
  ORDER_STATUS_LIST,
  OrderStatus,
} from '@/types';
import { getOrderStatusBadgeStyle } from '@/app/admin/dashboard/components/OrderTable';
import { X, Phone, History, Wallet, Clock, AlertTriangle } from 'lucide-react';

interface UserOrdersDrawerProps {
  user: AdminUserSummary | null;
  orders: AdminOrderModel[];
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  isLoading: boolean;
  error: string | null;
  onOrderStatusChange: (orderId: string, newStatus: OrderStatus) => void;
  onClose: () => void;
}

export const UserOrdersDrawer: React.FC<UserOrdersDrawerProps> = ({
  user,
  orders,
  statusFilter,
  onStatusFilterChange,
  isLoading,
  error,
  onOrderStatusChange,
  onClose,
}) => {
  if (!user) return null;

  const filterOptions = ['Semua', ...ORDER_STATUS_LIST];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-end animate-fadeIn">
      <div className="bg-[#2A1D16] border-l border-[#3E2C22] w-full max-w-2xl h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-[#3E2C22] flex items-start justify-between gap-4 bg-[#1E1510]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#D49B42]" />
              <h3 className="text-base font-extrabold text-[#F8F4EC]">
                Riwayat Pesanan — {user.nama}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#C5B8A8]">
              <span className="font-mono text-[#D49B42]">User #{user.id}</span>
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#2E7D32]" />
                {user.noWhatsapp}
              </span>
              <span>
                Total Belanja:{' '}
                <strong className="text-[#F8F4EC]">
                  Rp {user.totalSpent.toLocaleString('id-ID')}
                </strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup riwayat pesanan"
            className="p-2 rounded-xl bg-[#2A1D16] border border-[#3E2C22] text-[#C5B8A8] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Status */}
        <div className="px-5 py-3 border-b border-[#3E2C22] bg-[#241913] flex items-center gap-2 overflow-x-auto scrollbar-none">
          {filterOptions.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onStatusFilterChange(st)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#2E7D32] border-[#4CAF50]/40 text-white'
                  : 'bg-[#1E1510] border-[#3E2C22] text-[#C5B8A8] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Daftar Pesanan */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {error && (
            <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl border border-[#3E2C22] bg-[#1E1510] space-y-2"
                >
                  <div className="h-4 w-32 rounded skeleton-shimmer" />
                  <div className="h-3 w-full rounded skeleton-shimmer" />
                  <div className="h-4 w-24 rounded skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <History className="w-10 h-10 text-[#C5B8A8]/40 mx-auto" />
              <p className="text-sm font-bold text-[#F8F4EC]">
                Belum ada riwayat pesanan
              </p>
              <p className="text-xs text-[#C5B8A8]">
                Tidak ditemukan transaksi untuk filter status &quot;{statusFilter}&quot;.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl bg-[#1E1510] border border-[#3E2C22] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-xs text-[#D49B42]">
                        {order.id}
                      </span>
                      {order.antrean != null && (
                        <span className="text-[10px] text-[#C5B8A8]">
                          • Antrean #{order.antrean}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#C5B8A8] mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#2E7D32]" />
                      <span>
                        {order.date} • {order.pickupTime}
                      </span>
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${getOrderStatusBadgeStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#F8F4EC]">
                  {order.itemsSummary}
                </p>

                {order.notes && (
                  <p className="text-[11px] text-[#D49B42]/90 bg-[#2A1D16] px-2.5 py-1.5 rounded-lg border border-[#3E2C22]">
                    Catatan: {order.notes}
                  </p>
                )}

                <div className="pt-2 border-t border-[#3E2C22] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#D49B42]">
                      Rp {order.totalPrice.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[10px] text-[#C5B8A8] flex items-center gap-1 mt-0.5">
                      <Wallet className="w-3 h-3" />
                      <span>
                        {(order.paymentMethod || 'cash').toUpperCase()} •{' '}
                        {order.paymentStatus || 'pending'}
                      </span>
                    </p>
                  </div>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      onOrderStatusChange(order.id, e.target.value as OrderStatus)
                    }
                    className="bg-[#2A1D16] border border-[#3E2C22] hover:border-[#D49B42]/50 text-xs font-bold text-[#F8F4EC] rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#D49B42] cursor-pointer"
                  >
                    {ORDER_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
