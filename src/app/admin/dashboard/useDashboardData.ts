'use client';

// Hook data halaman dashboard: fetch orders (?status=...) + stats (polling),
// pencarian, filter status (termasuk 'Menunggu Pembayaran'), dan ubah status.

import { useState, useEffect, useCallback, useMemo } from 'react';
import { AdminOrderModel, OrderStatus } from '@/types';
import {
  fetchAdminOrders,
  updateOrderStatus,
  fetchAdminStats,
  fetchAiStats,
  BackendOrder,
  AdminStats,
  AiVerificationStats,
} from '@/lib/adminApi';

// Interval polling (dalam milidetik) — setiap 8 detik
export const POLL_INTERVAL_MS = 8000;

// Konversi format BackendOrder → AdminOrderModel (untuk tabel & drawer)
export function mapBackendToAdminOrder(o: BackendOrder): AdminOrderModel {
  const resolvedId = o.order_id || (o.id ? (String(o.id).startsWith('ORD-') ? String(o.id) : `ORD-${o.id}`) : '');
  const resolvedName = o.customer_name || o.name || 'Pelanggan';
  const resolvedPhone = o.customer_phone || o.phone || '';

  return {
    id: resolvedId,
    userId: o.user_id ?? null,
    customerName: resolvedName,
    customerPhone: resolvedPhone,
    antrean: o.antrean ?? null,
    itemsSummary: o.summary_items || '-',
    notes: o.notes || '',
    pickupMethod: o.pickup_time && o.pickup_time !== '-' ? 'SCHEDULED_PICKUP' : 'TAKEAWAY_NOW',
    pickupTime: o.pickup_time || '-',
    totalPrice: Number(o.total) || 0,
    paymentMethod: o.payment_method || 'cash',
    paymentStatus: o.payment_status || 'pending',
    qrCodeToken: o.qr_code_token ?? null,
    status: (o.status as OrderStatus) || 'Baru',
    date: o.pickup_date || (o.created_at ? new Date(o.created_at).toLocaleDateString('id-ID') : '-'),
    createdAt: o.created_at,
    estimated_minutes: o.estimated_minutes ?? null,
    estimated_ready_at: o.estimated_ready_at ?? null,
  };
}

async function fetchDashboardBundle(statusFilter: string) {
  const [ordersData, statsData, aiStatsData] = await Promise.all([
    fetchAdminOrders(statusFilter),
    fetchAdminStats(),
    fetchAiStats().catch(() => null),
  ]);
  return {
    orders: ordersData.map(mapBackendToAdminOrder),
    stats: statsData,
    aiStats: aiStatsData,
  };
}

export function useDashboardData() {
  const [orders, setOrders] = useState<AdminOrderModel[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [aiStats, setAiStats] = useState<AiVerificationStats | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Ambil orders (?status=...) + stats dari backend
  const loadData = useCallback(
    async (showRefreshIndicator = false) => {
      if (showRefreshIndicator) setIsRefreshing(true);
      setError(null);
      try {
        const bundle = await fetchDashboardBundle(statusFilter);
        setOrders(bundle.orders);
        setStats(bundle.stats);
        setAiStats(bundle.aiStats);
        setLastUpdated(new Date());
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Gagal terhubung ke backend.';
        setError(message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [statusFilter]
  );

  // Load awal + re-fetch saat statusFilter berubah + polling otomatis
  useEffect(() => {
    let active = true;
    const syncInitial = async () => {
      try {
        const bundle = await fetchDashboardBundle(statusFilter);
        if (!active) return;
        setOrders(bundle.orders);
        setStats(bundle.stats);
        setAiStats(bundle.aiStats);
        setError(null);
        setLastUpdated(new Date());
      } catch (err: unknown) {
        if (!active) return;
        const message = err instanceof Error ? err.message : 'Gagal terhubung ke backend.';
        setError(message);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void syncInitial();
    const interval = setInterval(() => {
      void loadData();
    }, POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [loadData, statusFilter]);

  // Filter pesanan berdasarkan status & pencarian lokal (ID, nama, no WA, menu, metode bayar)
  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = statusFilter === 'Semua' || o.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.customerPhone ?? '').toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q) ||
        (o.paymentMethod ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  // Ubah status pesanan → kirim PATCH ke backend (optimistic update + sinkronisasi response)
  const handleStatusChange = async (
    orderId: string,
    newStatus: OrderStatus,
    estimatedMinutes?: number
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: newStatus,
              paymentStatus: newStatus === 'Selesai' ? 'settlement' : o.paymentStatus,
              estimated_minutes:
                estimatedMinutes !== undefined ? estimatedMinutes : o.estimated_minutes,
            }
          : o
      )
    );
    try {
      const fresh = await updateOrderStatus(orderId, newStatus, estimatedMinutes);
      if (fresh) {
        const mapped = mapBackendToAdminOrder(fresh);
        setOrders((prev) => prev.map((o) => (o.id === orderId ? mapped : o)));
      }
      fetchAdminStats()
        .then((nextStats) => setStats(nextStats))
        .catch(() => {});
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal mengubah status pesanan.';
      setError(message);
      void loadData();
    }
  };

  return {
    stats,
    aiStats,
    filteredOrders,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    isLoading,
    isRefreshing,
    error,
    lastUpdated,
    loadData,
    handleStatusChange,
  };
}
