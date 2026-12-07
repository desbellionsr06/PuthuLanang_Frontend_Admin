'use client';

import React from 'react';
import { AdminOrderModel, OrderStatus } from '@/types';
import { OrderFilterBar } from './OrderFilterBar';
import { OrderTable } from './OrderTable';

interface OrdersSectionProps {
  orders: AdminOrderModel[];
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  onStatusChange: (orderId: string, newStatus: OrderStatus, estimatedMinutes?: number) => void;
}

// Section: filter status + pencarian + tabel pesanan
export const OrdersSection: React.FC<OrdersSectionProps> = ({
  orders,
  statusFilter,
  setStatusFilter,
  searchQuery,
  setSearchQuery,
  isLoading,
  onStatusChange,
}) => {
  return (
    <div className="bg-[#2A1D16] border border-[#3E2C22] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl space-y-6">
      <OrderFilterBar
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      {isLoading ? (
        <div className="rounded-2xl border border-[#3E2C22] overflow-hidden">
          <div className="bg-[#1E1510] px-4 py-3 border-b border-[#3E2C22] flex gap-4">
            <div className="h-3 w-20 rounded skeleton-shimmer" />
            <div className="h-3 w-28 rounded skeleton-shimmer" />
            <div className="h-3 w-36 rounded skeleton-shimmer hidden sm:block" />
            <div className="h-3 w-24 rounded skeleton-shimmer ml-auto" />
          </div>
          <div className="divide-y divide-[#3E2C22] bg-[#241913]">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="px-4 py-4 flex items-center gap-4">
                <div className="h-4 w-20 rounded skeleton-shimmer" />
                <div className="h-4 w-28 rounded skeleton-shimmer" />
                <div className="h-4 w-44 rounded skeleton-shimmer hidden md:block" />
                <div className="h-6 w-24 rounded-full skeleton-shimmer ml-auto" />
                <div className="h-7 w-24 rounded-xl skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <OrderTable
          orders={orders}
          statusFilter={statusFilter}
          onStatusChange={onStatusChange}
        />
      )}
    </div>
  );
};
