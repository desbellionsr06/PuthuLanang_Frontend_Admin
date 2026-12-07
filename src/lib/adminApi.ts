// =============================================================
// adminApi.ts — Service layer untuk Admin Panel (Pemantau/Manajer)
// Menggunakan Bearer JWT token yang ditukar dari sesi NextAuth
// via /api/admin/session-token dengan auto-retry saat 401.
// =============================================================

import { BACKEND_URL } from '@/lib/config';

let cachedManagerJwt: string | null = null;
let pendingTokenPromise: Promise<string | null> | null = null;

async function getManagerJwtToken(forceRefresh = false): Promise<string | null> {
  if (forceRefresh) {
    clearCachedManagerJwt();
  }
  if (cachedManagerJwt) return cachedManagerJwt;

  if (typeof window !== 'undefined' && !forceRefresh) {
    const stored = sessionStorage.getItem('manager_jwt_token');
    if (stored) {
      cachedManagerJwt = stored;
      return stored;
    }
  }

  if (!pendingTokenPromise) {
    pendingTokenPromise = fetch('/api/admin/session-token', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return null;
        const json = await res.json();
        const token = typeof json.jwt_token === 'string' ? json.jwt_token : null;
        if (token && typeof window !== 'undefined') {
          cachedManagerJwt = token;
          sessionStorage.setItem('manager_jwt_token', token);
        }
        return token;
      })
      .catch(() => null)
      .finally(() => {
        pendingTokenPromise = null;
      });
  }

  return pendingTokenPromise;
}

export function setCachedManagerJwt(token: string): void {
  const clean = token.trim();
  if (!clean) return;
  cachedManagerJwt = clean;
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('manager_jwt_token', clean);
  }
}

export function clearCachedManagerJwt(): void {
  cachedManagerJwt = null;
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('manager_jwt_token');
  }
}

async function buildAdminHeaders(
  includeJsonContentType = true,
  forceRefreshToken = false
): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const jwt = await getManagerJwtToken(forceRefreshToken);
  if (!jwt) {
    throw new Error('Sesi admin belum terautentikasi. Silakan masuk ulang untuk melanjutkan.');
  }
  headers['Authorization'] = `Bearer ${jwt}`;
  return headers;
}

async function fetchWithAdminAuth(
  url: string,
  init: RequestInit = {},
  includeJsonContentType = true
): Promise<Response> {
  const headers = await buildAdminHeaders(includeJsonContentType, false);
  let res = await fetch(url, {
    ...init,
    headers: {
      ...headers,
      ...(init.headers as Record<string, string> | undefined),
    },
    cache: init.cache ?? 'no-store',
  });

  // Jika JWT kedaluwarsa (401), segarkan token sesi sekali lalu ulangi request
  if (res.status === 401) {
    const freshHeaders = await buildAdminHeaders(includeJsonContentType, true);
    res = await fetch(url, {
      ...init,
      headers: {
        ...freshHeaders,
        ...(init.headers as Record<string, string> | undefined),
      },
      cache: init.cache ?? 'no-store',
    });
  }

  return res;
}

// ---------------------------------------------------------------
// Tipe data dari backend
// ---------------------------------------------------------------
export interface BackendOrder {
  id: number | string;
  order_id?: string;
  raw_id?: number;
  user_id?: number | null;
  qr_code_token?: string | null;
  antrean?: number | null;
  status: string;
  total: number;
  payment_method?: string;
  payment_status?: string;
  name?: string;
  customer_name?: string;
  phone?: string;
  customer_phone?: string;
  pickup_time?: string;
  pickup_date?: string;
  notes?: string;
  summary_items?: string;
  estimated_minutes?: number | null;
  estimated_ready_at?: string | null;
  created_at?: string;
}

export interface BackendUserSummary {
  id: number;
  role_id?: number;
  role?: string;
  role_name?: string;
  nama: string;
  no_whatsapp: string;
  is_verified: boolean | number;
  created_at: string | null;
  total_orders: number;
  total_spent: number;
  last_order_at: string | null;
}

export interface BackendAuthProfile {
  id: number;
  nama: string;
  no_whatsapp: string;
  role: string;
  is_verified: boolean;
  has_fcm_token?: boolean;
  created_at: string | null;
}

export interface BackendMenu {
  id: string | number;
  name: string;
  category: string;
  description?: string;
  image?: string;
  price: number;
  stock?: number;
  rating?: string | number;
  nama?: string;
  harga?: number;
  kategori?: string;
  deskripsi?: string;
  gambar?: string;
  tersedia?: number;
}

export interface AdminStats {
  total_orders: number;
  new_orders: number;
  total_menu: number;
  total_customers: number;
}

export interface SalesChartPoint {
  date: string;
  label: string;
  total_orders: number;
  total_revenue: number;
}

export interface SalesChartData {
  days: number;
  data: SalesChartPoint[];
  labels: string[];
  orders: number[];
  revenue: number[];
}

export interface MenuPayload {
  name: string;
  price: number;
  category: string;
  description?: string;
  stock?: number;
  image?: string;
  estimasi_waktu_kukus?: number;
  takaran_porsi?: string;
}

export interface MenuUpdatePayload {
  name?: string;
  price?: number;
  category?: string;
  description?: string;
  estimasi_waktu_kukus?: number;
  takaran_porsi?: string;
}

// ---------------------------------------------------------------
// Tipe data AI Logs & Verifikasi Manual Manajer
// ---------------------------------------------------------------
export type AiFeatureType = 'queue_estimator' | 'menu_recommendation';
export type AiVerificationStatus = 'pending' | 'verified' | 'rejected';

export interface AiLogItem {
  id: number;
  feature_type: AiFeatureType;
  requested_by_user_id: number | null;
  requested_by_name: string | null;
  anonymized_input: Record<string, unknown>;
  validated_output: Record<string, unknown>;
  confidence_score: string | null;
  verification_status: AiVerificationStatus;
  verified_by_name?: string | null;
  verification_notes: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface AiVerificationStats {
  total_logs: number;
  pending_count: number;
  verified_count: number;
  rejected_count: number;
  verification_rate_pct: number;
}

async function readError(res: Response, fallback: string): Promise<string> {
  if (res.status === 401) {
    return 'Sesi admin kedaluwarsa. Silakan masuk ulang untuk melanjutkan.';
  }
  if (res.status === 403) {
    return 'Akses ditolak: Dashboard hanya dapat diakses oleh akun admin terdaftar (maks. 3 akun).';
  }
  const json = await res.json().catch(() => ({}));
  if (json.error?.includes?.('403') || json.message?.includes?.('403') || json.error?.includes?.('Akses ditolak')) {
    return 'Akses ditolak: Dashboard hanya dapat diakses oleh akun admin terdaftar (maks. 3 akun).';
  }
  return json.error || json.message || `${fallback}: ${res.status}`;
}

// ---------------------------------------------------------------
// Profil & Keamanan Akun Admin (Bearer JWT)
// - GET /api/auth/me
// - PATCH /api/auth/profile
// - PATCH /api/auth/change-password
// ---------------------------------------------------------------
export async function fetchAdminProfile(): Promise<BackendAuthProfile> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/auth/me`, { method: 'GET' }, false);
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil profil akun admin'));

  const json = await res.json();
  return json.data as BackendAuthProfile;
}

export async function updateAdminProfile(nama: string): Promise<{
  user: BackendAuthProfile;
  jwt_token?: string;
  message: string;
}> {
  const cleanName = nama.trim();
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/auth/profile`, {
    method: 'PATCH',
    body: JSON.stringify({ nama: cleanName }),
  });

  if (!res.ok) throw new Error(await readError(res, 'Gagal memperbarui profil akun'));
  const json = await res.json();
  if (typeof json.jwt_token === 'string' && json.jwt_token.trim()) {
    setCachedManagerJwt(json.jwt_token);
  }
  return {
    user: json.data as BackendAuthProfile,
    jwt_token: typeof json.jwt_token === 'string' ? json.jwt_token : undefined,
    message: typeof json.message === 'string' ? json.message : 'Profil berhasil diperbarui.',
  };
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ message: string }> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/auth/change-password`, {
    method: 'PATCH',
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  });

  if (!res.ok) throw new Error(await readError(res, 'Gagal mengubah password akun'));
  const json = await res.json().catch(() => ({}));
  return {
    message: typeof json.message === 'string' ? json.message : 'Password berhasil diperbarui.',
  };
}

// ---------------------------------------------------------------
// Pesanan & Statistik Dashboard (Bearer JWT)
// ---------------------------------------------------------------
export async function fetchAdminOrders(status?: string): Promise<BackendOrder[]> {
  const params = new URLSearchParams();
  if (status && status !== 'Semua') params.set('status', status);
  const qs = params.toString() ? `?${params.toString()}` : '';

  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/orders${qs}`);
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil pesanan'));

  const json = await res.json();
  return (json.data ?? []) as BackendOrder[];
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
  estimatedMinutes?: number
): Promise<BackendOrder | null> {
  const numericId = orderId.replace(/^ORD-/i, '');

  const bodyPayload: { status: string; estimated_minutes?: number } = { status };
  if (estimatedMinutes !== undefined && Number.isInteger(estimatedMinutes) && estimatedMinutes > 0) {
    bodyPayload.estimated_minutes = estimatedMinutes;
  }

  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/orders/${numericId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(bodyPayload),
  });

  if (!res.ok) throw new Error(await readError(res, 'Gagal mengubah status pesanan'));
  const json = await res.json().catch(() => ({}));
  return (json.data ?? null) as BackendOrder | null;
}

export async function fetchOrderInvoice(orderId: string): Promise<BackendOrder> {
  const cleanId = encodeURIComponent(orderId.trim());
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/orders/invoice/${cleanId}`);
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil detail invoice pesanan'));

  const json = await res.json();
  return json.data as BackendOrder;
}

// ---------------------------------------------------------------
// Manajemen Pelanggan (Users) & Riwayat Pesanan per Pelanggan
// ---------------------------------------------------------------
export async function fetchAdminUsers(role?: string): Promise<BackendUserSummary[]> {
  const params = new URLSearchParams();
  if (role && role !== 'all') params.set('role', role);
  const qs = params.toString() ? `?${params.toString()}` : '';

  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/users${qs}`);
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil daftar pengguna'));

  const json = await res.json();
  return (json.data ?? []) as BackendUserSummary[];
}

export async function fetchAdminUserOrders(
  userId: number,
  status?: string
): Promise<BackendOrder[]> {
  const params = new URLSearchParams();
  if (status && status !== 'Semua') params.set('status', status);
  const qs = params.toString() ? `?${params.toString()}` : '';

  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/users/${userId}/orders${qs}`);
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil riwayat pesanan pengguna'));

  const json = await res.json();
  return (json.data ?? []) as BackendOrder[];
}

// ---------------------------------------------------------------
// Manajemen Menu (Tetap kompatibel dengan modul Kelola Menu)
// ---------------------------------------------------------------
export async function fetchAdminMenu(): Promise<BackendMenu[]> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/menu`);
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil menu'));
  const json = await res.json();
  return (json.data ?? []) as BackendMenu[];
}

export async function createAdminMenu(payload: MenuPayload): Promise<{ id: string }> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/menu`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(await readError(res, 'Gagal menyimpan menu ke database'));
  const json = await res.json().catch(() => ({}));
  return { id: String(json.data?.id ?? '') };
}

export async function updateAdminMenu(id: string, payload: MenuUpdatePayload): Promise<void> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/menu/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(await readError(res, 'Gagal memperbarui menu'));
}

export async function deleteAdminMenu(id: string): Promise<void> {
  const res = await fetchWithAdminAuth(
    `${BACKEND_URL}/api/admin/menu/${id}`,
    { method: 'DELETE' },
    false
  );

  if (!res.ok) throw new Error(await readError(res, 'Gagal menghapus menu'));
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/admin/stats`);
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil statistik'));
  return res.json() as Promise<AdminStats>;
}

export async function fetchSalesChart(days: number): Promise<SalesChartData> {
  const res = await fetchWithAdminAuth(
    `${BACKEND_URL}/api/admin/sales-chart?days=${days}`,
    {},
    false
  );

  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil grafik penjualan'));
  return res.json() as Promise<SalesChartData>;
}

// ---------------------------------------------------------------
// AI Analytics & Verifikasi Manual Manajer
// ---------------------------------------------------------------
export async function fetchAiLogs(
  status?: AiVerificationStatus | 'all',
  featureType?: AiFeatureType | 'all'
): Promise<AiLogItem[]> {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (featureType && featureType !== 'all') params.set('feature_type', featureType);

  const qs = params.toString() ? `?${params.toString()}` : '';
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/ai/logs${qs}`);

  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil log hasil AI'));
  const json = await res.json();
  return (json.data ?? []) as AiLogItem[];
}

export async function fetchAiStats(): Promise<AiVerificationStats> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/ai/stats`);

  if (!res.ok) throw new Error(await readError(res, 'Gagal mengambil statistik AI'));
  const json = await res.json();
  return json.data as AiVerificationStats;
}

export async function verifyAiLog(
  logId: number,
  verificationStatus: 'verified' | 'rejected',
  verificationNotes?: string
): Promise<void> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/ai/logs/${logId}/verify`, {
    method: 'PATCH',
    body: JSON.stringify({
      verification_status: verificationStatus,
      verification_notes: verificationNotes?.trim() || undefined,
    }),
  });

  if (!res.ok) throw new Error(await readError(res, 'Gagal memverifikasi hasil AI'));
}

export async function generateAiQueueTest(payload: {
  outlet: string;
  day: string;
  timeSlot: string;
  distanceKm?: number;
}): Promise<Record<string, unknown>> {
  const res = await fetchWithAdminAuth(`${BACKEND_URL}/api/ai/queue-estimator`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(await readError(res, 'Gagal menjalankan prediksi AI'));
  return res.json();
}
