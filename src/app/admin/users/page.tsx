'use client';

// Halaman Manajemen Pelanggan & Riwayat Pesanan per Pelanggan — Route: /admin/users
// Terhubung penuh ke:
// - GET /api/admin/users?role=...
// - GET /api/admin/users/:id/orders?status=...
// - PATCH /api/admin/orders/:id/status

import React from 'react';
import { RefreshCw, AlertTriangle, Users } from 'lucide-react';
import { useUsersData } from './useUsersData';
import { UserSummaryCards } from './components/UserSummaryCards';
import { UserTable } from './components/UserTable';
import { UserOrdersDrawer } from './components/UserOrdersDrawer';

export default function AdminUsersPage() {
  const {
    users,
    summary,
    roleFilter,
    setRoleFilter,
    searchQuery,
    setSearchQuery,
    isLoading,
    isRefreshing,
    error,
    lastUpdated,
    loadUsers,
    selectedUser,
    userOrders,
    orderStatusFilter,
    isLoadingOrders,
    ordersError,
    openUserOrders,
    closeUserOrders,
    handleOrderFilterChange,
    handleUserOrderStatusChange,
  } = useUsersData();

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#2A1D16] border border-[#3E2C22] p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#D49B42]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#F8F4EC]">
              Manajemen Pelanggan &amp; Riwayat Pesanan
            </h1>
          </div>
          <p className="text-xs text-[#C5B8A8]">
            Pantau daftar akun pelanggan terdaftar, akumulasi belanja, dan riwayat transaksi per pelanggan secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          {lastUpdated && (
            <span className="text-[11px] text-[#C5B8A8] bg-[#1E1510] border border-[#3E2C22] px-3 py-1.5 rounded-xl">
              Sinkron: {lastUpdated.toLocaleTimeString('id-ID')}
            </span>
          )}
          <button
            type="button"
            onClick={() => void loadUsers(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2E7D32] hover:bg-[#388E3C] disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Menyegarkan...' : 'Segarkan'}</span>
          </button>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div
          role="alert"
          className="p-4 bg-red-900/30 border border-red-700/50 rounded-2xl text-xs text-red-200 flex items-center gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 Kartu Statistik Pengguna */}
      <UserSummaryCards
        totalAccounts={summary.totalAccounts}
        totalCustomers={summary.totalCustomers}
        totalOrders={summary.totalOrders}
        totalRevenue={summary.totalRevenue}
        isLoading={isLoading}
      />

      {/* Tabel Pengguna */}
      <UserTable
        users={users}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isLoading={isLoading}
        onSelectUser={openUserOrders}
      />

      {/* Drawer Riwayat Pesanan per Pelanggan */}
      <UserOrdersDrawer
        user={selectedUser}
        orders={userOrders}
        statusFilter={orderStatusFilter}
        onStatusFilterChange={handleOrderFilterChange}
        isLoading={isLoadingOrders}
        error={ordersError}
        onOrderStatusChange={handleUserOrderStatusChange}
        onClose={closeUserOrders}
      />
    </div>
  );
}
