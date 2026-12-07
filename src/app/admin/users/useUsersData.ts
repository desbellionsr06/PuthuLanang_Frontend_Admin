'use client';

// Hook state manajemen halaman Pelanggan (/admin/users):
// - Mengambil daftar pengguna & agregasi belanja dari GET /api/admin/users
// - Mengambil riwayat pesanan per pengguna dari GET /api/admin/users/:id/orders?status=...
// - Memperbarui status pesanan langsung via PATCH /api/admin/orders/:id/status

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AdminOrderModel,
  AdminUserSummary,
  OrderStatus,
  UserRoleFilter,
} from '@/types';
import {
  BackendUserSummary,
  fetchAdminUsers,
  fetchAdminUserOrders,
  updateOrderStatus,
} from '@/lib/adminApi';
import { mapBackendToAdminOrder } from '@/app/admin/dashboard/useDashboardData';

function mapBackendUser(u: BackendUserSummary): AdminUserSummary {
  const resolvedRole = (u.role || u.role_name || 'customer').toLowerCase();
  return {
    id: Number(u.id),
    roleId: Number(u.role_id) || (resolvedRole === 'customer' ? 1 : 2),
    roleName: resolvedRole,
    nama: u.nama || 'Pelanggan',
    noWhatsapp: u.no_whatsapp || '-',
    isVerified: Boolean(u.is_verified),
    createdAt: u.created_at || '',
    totalOrders: Number(u.total_orders) || 0,
    totalSpent: Number(u.total_spent) || 0,
    lastOrderAt: u.last_order_at ?? null,
  };
}

export function useUsersData() {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [roleFilter, setRoleFilter] = useState<UserRoleFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // State modal/drawer riwayat pesanan per pelanggan
  const [selectedUser, setSelectedUser] = useState<AdminUserSummary | null>(null);
  const [userOrders, setUserOrders] = useState<AdminOrderModel[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('Semua');
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const loadUsers = useCallback(
    async (showRefreshIndicator = false) => {
      if (showRefreshIndicator) setIsRefreshing(true);
      setError(null);
      try {
        const raw = await fetchAdminUsers(roleFilter);
        setUsers(raw.map(mapBackendUser));
        setLastUpdated(new Date());
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Gagal memuat daftar pengguna dari backend.';
        setError(message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [roleFilter]
  );

  useEffect(() => {
    let active = true;
    const syncUsers = async () => {
      try {
        const raw = await fetchAdminUsers(roleFilter);
        if (!active) return;
        setUsers(raw.map(mapBackendUser));
        setError(null);
        setLastUpdated(new Date());
      } catch (err: unknown) {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Gagal memuat daftar pengguna dari backend.';
        setError(message);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void syncUsers();
    return () => {
      active = false;
    };
  }, [roleFilter]);

  const loadUserOrders = useCallback(
    async (userId: number, status = 'Semua') => {
      setIsLoadingOrders(true);
      setOrdersError(null);
      try {
        const rawOrders = await fetchAdminUserOrders(userId, status);
        setUserOrders(rawOrders.map(mapBackendToAdminOrder));
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Gagal mengambil riwayat pesanan pelanggan.';
        setOrdersError(message);
      } finally {
        setIsLoadingOrders(false);
      }
    },
    []
  );

  const openUserOrders = useCallback(
    (user: AdminUserSummary) => {
      setSelectedUser(user);
      setOrderStatusFilter('Semua');
      void loadUserOrders(user.id, 'Semua');
    },
    [loadUserOrders]
  );

  const closeUserOrders = useCallback(() => {
    setSelectedUser(null);
    setUserOrders([]);
    setOrdersError(null);
  }, []);

  const handleOrderFilterChange = useCallback(
    (nextStatus: string) => {
      setOrderStatusFilter(nextStatus);
      if (selectedUser) {
        void loadUserOrders(selectedUser.id, nextStatus);
      }
    },
    [loadUserOrders, selectedUser]
  );

  const handleUserOrderStatusChange = useCallback(
    async (orderId: string, newStatus: OrderStatus) => {
      setUserOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: newStatus,
                paymentStatus: newStatus === 'Selesai' ? 'settlement' : o.paymentStatus,
              }
            : o
        )
      );
      try {
        const fresh = await updateOrderStatus(orderId, newStatus);
        if (fresh) {
          const mapped = mapBackendToAdminOrder(fresh);
          setUserOrders((prev) => {
            const updated = prev.map((o) => (o.id === orderId ? mapped : o));
            return orderStatusFilter !== 'Semua'
              ? updated.filter((o) => o.status === orderStatusFilter)
              : updated;
          });
        }
        // Refresh agregasi total belanja & jumlah pesanan pengguna
        void loadUsers(false);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Gagal memperbarui status pesanan.';
        setOrdersError(message);
        if (selectedUser) {
          void loadUserOrders(selectedUser.id, orderStatusFilter);
        }
      }
    },
    [loadUserOrders, loadUsers, orderStatusFilter, selectedUser]
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.nama.toLowerCase().includes(q) ||
        u.noWhatsapp.toLowerCase().includes(q) ||
        String(u.id).includes(q) ||
        u.roleName.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const summary = useMemo(() => {
    const totalAccounts = users.length;
    const totalCustomers = users.filter((u) => u.roleName === 'customer').length;
    const totalOrders = users.reduce((acc, u) => acc + u.totalOrders, 0);
    const totalRevenue = users.reduce((acc, u) => acc + u.totalSpent, 0);
    return { totalAccounts, totalCustomers, totalOrders, totalRevenue };
  }, [users]);

  return {
    users: filteredUsers,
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
  };
}
