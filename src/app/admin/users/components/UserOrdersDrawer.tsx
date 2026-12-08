'use client';

import React, { useEffect, useRef } from 'react';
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
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!user) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [user, onClose]);

  if (!user) return null;

  const filterOptions = ['Semua', ...ORDER_STATUS_LIST];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-end animate-fadeIn">
      <div role="dialog" aria-modal="true" aria-labelledby="user-orders-title" className="bg-heritage-card border-l border-heritage-border w-full max-w-2xl h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-heritage-border flex items-start justify-between gap-4 bg-heritage-wood">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-heritage-amber" />
              <h3 id="user-orders-title" className="text-base font-extrabold text-heritage-cream">
                Riwayat Pesanan — {user.nama}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-heritage-tan">
              <span className="font-mono text-heritage-amber">User #{user.id}</span>
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-heritage-forest" />
                {user.noWhatsapp}
              </span>
              <span>
                Total Belanja:{' '}
                <strong className="text-heritage-cream">
                  Rp {user.totalSpent.toLocaleString('id-ID')}
                </strong>
              </span>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup riwayat pesanan"
            className="p-2 rounded-xl bg-heritage-card border border-heritage-border text-heritage-tan hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Status */}
        <div role="group" aria-label="Filter status riwayat pesanan" className="px-5 py-3 border-b border-heritage-border bg-[#241913] flex items-center gap-2 overflow-x-auto scrollbar-none">
          {filterOptions.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onStatusFilterChange(st)}
              aria-pressed={statusFilter === st}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-heritage-forest border-[#4CAF50]/40 text-white'
                  : 'bg-heritage-wood border-heritage-border text-heritage-tan hover:text-white'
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
                  className="p-4 rounded-2xl border border-heritage-border bg-heritage-wood space-y-2"
                >
                  <div className="h-4 w-32 rounded skeleton-shimmer" />
                  <div className="h-3 w-full rounded skeleton-shimmer" />
                  <div className="h-4 w-24 rounded skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <History className="w-10 h-10 text-heritage-tan/40 mx-auto" />
              <p className="text-sm font-bold text-heritage-cream">
                Belum ada riwayat pesanan
              </p>
              <p className="text-xs text-heritage-tan">
                Tidak ditemukan transaksi untuk filter status &quot;{statusFilter}&quot;.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl bg-heritage-wood border border-heritage-border space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-xs text-heritage-amber">
                        {order.id}
                      </span>
                      {order.antrean != null && (
                        <span className="text-[10px] text-heritage-tan">
                          • Antrean #{order.antrean}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-heritage-tan mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-heritage-forest" />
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

                <p className="text-xs font-semibold text-heritage-cream">
                  {order.itemsSummary}
                </p>

                {order.notes && (
                  <p className="text-[11px] text-heritage-amber/90 bg-heritage-card px-2.5 py-1.5 rounded-lg border border-heritage-border">
                    Catatan: {order.notes}
                  </p>
                )}

                <div className="pt-2 border-t border-heritage-border flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-heritage-amber">
                      Rp {order.totalPrice.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[10px] text-heritage-tan flex items-center gap-1 mt-0.5">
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
                    className="bg-heritage-card border border-heritage-border hover:border-heritage-amber/50 text-xs font-bold text-heritage-cream rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-heritage-amber cursor-pointer"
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
