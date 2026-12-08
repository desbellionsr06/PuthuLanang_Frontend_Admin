'use client';

import React, { useState } from 'react';
import { AdminOrderModel, ORDER_STATUS_LIST, OrderStatus } from '@/types';
import {
  Clock,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  Check,
  X,
  Wallet,
  Phone,
} from 'lucide-react';

interface OrderTableProps {
  orders: AdminOrderModel[];
  statusFilter: string;
  onStatusChange: (orderId: string, newStatus: OrderStatus, estimatedMinutes?: number) => void;
}

export function getOrderStatusBadgeStyle(status: string): string {
  switch (status) {
    case 'Menunggu Pembayaran':
      return 'bg-orange-900/35 border border-orange-500/50 text-orange-300';
    case 'Baru':
      return 'bg-heritage-amber/20 border border-heritage-amber/50 text-heritage-amber';
    case 'Diproses':
      return 'bg-blue-900/30 border border-blue-700/50 text-blue-300';
    case 'Sedang Dikukus':
      return 'bg-amber-900/30 border border-amber-500/50 text-amber-200';
    case 'Selesai':
      return 'bg-heritage-forest/20 border border-heritage-forest/50 text-emerald-300';
    case 'Dibatalkan':
      return 'bg-red-900/30 border border-red-700/50 text-red-300';
    default:
      return 'bg-heritage-wood border border-heritage-border text-heritage-tan';
  }
}

export const OrderTable: React.FC<OrderTableProps> = ({
  orders,
  statusFilter,
  onStatusChange,
}) => {
  // State peringkasan tabel (Default: 5 pesanan terbaru)
  const [showAll, setShowAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // State modal cepat estimasi waktu pengerjaan (mendukung 'Diproses' & 'Sedang Dikukus')
  const [estimatingOrder, setEstimatingOrder] = useState<AdminOrderModel | null>(null);
  const [targetEstimateStatus, setTargetEstimateStatus] = useState<OrderStatus>('Diproses');
  const [selectedMinutes, setSelectedMinutes] = useState<number>(15);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>('15');

  const presetTimes = [10, 15, 20, 30];
  const hasInvalidCustomMinutes = customMinutesInput !== '' && Number(customMinutesInput) <= 0;

  const totalOrders = orders.length;
  const totalPages = Math.ceil(totalOrders / pageSize) || 1;
  const safePage = Math.min(currentPage, totalPages);

  const displayedOrders = showAll
    ? orders.slice((safePage - 1) * pageSize, safePage * pageSize)
    : orders.slice(0, 5);

  const handleSelectChange = (order: AdminOrderModel, newStatus: OrderStatus) => {
    if (newStatus === 'Diproses' || newStatus === 'Sedang Dikukus') {
      const initialMinutes =
        order.estimated_minutes && order.estimated_minutes > 0 ? order.estimated_minutes : 15;
      setSelectedMinutes(initialMinutes);
      setCustomMinutesInput(String(initialMinutes));
      setTargetEstimateStatus(newStatus);
      setEstimatingOrder(order);
    } else {
      onStatusChange(order.id, newStatus);
    }
  };

  const handleConfirmEstimatedTime = () => {
    if (!estimatingOrder) return;
    const finalMinutes =
      Number(customMinutesInput) > 0 ? Number(customMinutesInput) : selectedMinutes;
    onStatusChange(estimatingOrder.id, targetEstimateStatus, finalMinutes);
    setEstimatingOrder(null);
  };

  const handleProcessWithoutEstimate = () => {
    if (!estimatingOrder) return;
    onStatusChange(estimatingOrder.id, targetEstimateStatus);
    setEstimatingOrder(null);
  };

  return (
    <div className="space-y-4">
      {/* Header bar: Info jumlah pesanan & Tombol toggle Lihat Semua */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-1">
        <div className="text-xs text-heritage-tan">
          Menampilkan{' '}
          <span className="font-extrabold text-heritage-cream">
            {orders.length === 0 ? 0 : displayedOrders.length}
          </span>{' '}
          dari{' '}
          <span className="font-extrabold text-heritage-amber">{totalOrders}</span> pesanan
          {!showAll && totalOrders > 5 && (
            <span className="ml-1 text-[11px] text-heritage-tan/70">(Diringkas 5 Teratas)</span>
          )}
        </div>

        {totalOrders > 5 && (
          <button
            type="button"
            onClick={() => {
              setShowAll(!showAll);
              setCurrentPage(1);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-heritage-wood hover:bg-heritage-card border border-heritage-border hover:border-amber-500/50 text-heritage-amber hover:text-heritage-cream text-xs font-bold rounded-xl transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97] cursor-pointer shadow-sm"
          >
            <span>{showAll ? 'Tampilkan Ringkas (5 Pesanan)' : 'Lihat Semua Pesanan'}</span>
            {showAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Tabel Data Pesanan */}
      <div role="region" aria-label="Tabel pesanan; geser secara horizontal untuk melihat semua kolom" tabIndex={0} className="overflow-x-auto rounded-2xl border border-heritage-border shadow-inner max-w-full focus-visible:outline-2 focus-visible:outline-heritage-amber focus-visible:outline-offset-2">
        <table className="w-full text-left text-xs min-w-[760px]">
          <caption className="sr-only">Daftar pesanan, pembayaran, status, dan aksi pengelolaan.</caption>
          <thead className="bg-heritage-wood text-heritage-tan uppercase tracking-wider font-bold border-b border-heritage-border">
            <tr>
              <th className="p-3.5 sm:p-4">ID &amp; Antrean</th>
              <th className="p-3.5 sm:p-4">Pelanggan</th>
              <th className="p-3.5 sm:p-4">Menu yang Dipesan</th>
              <th className="p-3.5 sm:p-4">Jadwal Ambil</th>
              <th className="p-3.5 sm:p-4">Total &amp; Pembayaran</th>
              <th className="p-3.5 sm:p-4">Status &amp; Estimasi</th>
              <th className="p-3.5 sm:p-4 text-center">Aksi Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-heritage-border text-heritage-cream">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-heritage-tan">
                  Tidak ada data pesanan dengan status &quot;{statusFilter}&quot;.
                </td>
              </tr>
            ) : (
              displayedOrders.map((o, index) => {
                const uniqueKey = o.id ? `${o.id}-${index}` : `order-${index}`;
                const isEstimatable = o.status === 'Diproses' || o.status === 'Sedang Dikukus';
                const payMethod = (o.paymentMethod || 'cash').toUpperCase();
                const payStatus = (o.paymentStatus || 'pending').toLowerCase();

                return (
                  <tr key={uniqueKey} className="hover:bg-white/4 transition-colors duration-150">
                    <td className="p-3.5 sm:p-4 whitespace-nowrap">
                      <span className="font-mono font-extrabold text-heritage-amber block">{o.id}</span>
                      {o.antrean != null && (
                        <span className="text-[10px] text-heritage-tan">Antrean #{o.antrean}</span>
                      )}
                    </td>
                    <td className="p-3.5 sm:p-4">
                      <p className="font-bold text-heritage-cream">{o.customerName}</p>
                      {o.customerPhone && (
                        <p className="text-[10px] text-heritage-tan flex items-center gap-1 mt-0.5">
                          <Phone className="w-2.5 h-2.5 text-heritage-forest" />
                          <span>{o.customerPhone}</span>
                        </p>
                      )}
                    </td>
                    <td className="p-3.5 sm:p-4 text-heritage-tan max-w-xs">
                      <p className="truncate" title={o.itemsSummary}>
                        {o.itemsSummary}
                      </p>
                      {o.notes && (
                        <p className="text-[10px] text-heritage-amber/80 truncate mt-0.5" title={o.notes}>
                          Catatan: {o.notes}
                        </p>
                      )}
                    </td>
                    <td className="p-3.5 sm:p-4">
                      <span className="font-semibold whitespace-nowrap">
                        {o.pickupMethod === 'SCHEDULED_PICKUP' ? 'Jadwal Jam' : 'Pickup Sekarang'}
                      </span>
                      <p className="text-[10px] text-heritage-amber">{o.pickupTime}</p>
                      <p className="text-[10px] text-heritage-tan/70">{o.date}</p>
                    </td>
                    <td className="p-3.5 sm:p-4 whitespace-nowrap">
                      <p className="font-extrabold">Rp {o.totalPrice.toLocaleString('id-ID')}</p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          payStatus === 'settlement' || payStatus === 'paid'
                            ? 'bg-heritage-forest/20 border-heritage-forest/40 text-emerald-300'
                            : 'bg-heritage-wood border-heritage-border text-heritage-tan'
                        }`}
                      >
                        <Wallet className="w-2.5 h-2.5" />
                        <span>
                          {payMethod} • {payStatus}
                        </span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          aria-label={`Status pesanan: ${o.status}${o.estimated_minutes ? `, estimasi ${o.estimated_minutes} menit` : ''}`}
                          title={o.estimated_minutes ? `${o.status} — estimasi ${o.estimated_minutes} menit` : o.status}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors duration-300 ${getOrderStatusBadgeStyle(
                            o.status
                          )}`}
                        >
                          {o.status === 'Menunggu Pembayaran' && (
                            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                          )}
                          {o.status === 'Baru' && (
                            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-heritage-amber animate-pulse" />
                          )}
                          {isEstimatable && (
                            <>
                              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse" />
                              <Clock className="w-3 h-3 text-blue-300" />
                            </>
                          )}
                          {isEstimatable && o.estimated_minutes
                            ? `${o.status} • Est. ${o.estimated_minutes} mnt`
                            : o.status}
                        </span>
                        {isEstimatable && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMinutes(o.estimated_minutes || 15);
                              setCustomMinutesInput(String(o.estimated_minutes || 15));
                              setTargetEstimateStatus(o.status);
                              setEstimatingOrder(o);
                            }}
                            className="text-[10px] text-blue-400 hover:text-blue-300 hover:underline cursor-pointer transition-colors"
                          >
                            {o.estimated_minutes ? 'Ubah estimasi waktu' : '+ Set estimasi'}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 sm:p-4 text-center whitespace-nowrap">
                      <select
                        value={o.status}
                        onChange={(e) => handleSelectChange(o, e.target.value as OrderStatus)}
                        className="bg-heritage-wood border border-heritage-border hover:border-amber-500/50 text-xs font-bold text-heritage-cream rounded-xl p-1.5 focus:outline-none focus:border-heritage-amber focus:ring-2 focus:ring-heritage-amber/25 transition-all duration-200 cursor-pointer"
                      >
                        {ORDER_STATUS_LIST.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar (Saat Tampilan Di-expand / Lihat Semua) */}
      {showAll && totalPages > 1 && (
        <nav aria-label="Navigasi halaman pesanan" className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 px-2">
          <p role="status" aria-live="polite" className="text-xs text-heritage-tan">
            Halaman <span className="font-bold text-heritage-cream">{safePage}</span> dari{' '}
            <span className="font-bold text-heritage-cream">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Halaman sebelumnya, halaman ${Math.max(1, safePage - 1)}`}
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 bg-heritage-wood border border-heritage-border hover:border-amber-500/40 disabled:opacity-40 text-xs font-bold text-heritage-tan hover:text-heritage-cream rounded-xl transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              aria-label={`Halaman berikutnya, halaman ${Math.min(totalPages, safePage + 1)}`}
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 bg-heritage-wood border border-heritage-border hover:border-amber-500/40 disabled:opacity-40 text-xs font-bold text-heritage-tan hover:text-heritage-cream rounded-xl transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </nav>
      )}

      {/* Modal / Dialog Pemilihan Estimasi Waktu Proses */}
      {estimatingOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div role="dialog" aria-modal="true" aria-labelledby="estimate-dialog-title" className="bg-heritage-card border border-heritage-border rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 relative animate-modal-pop">
            <div className="flex items-start justify-between border-b border-heritage-border pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-900/30 border border-blue-700/50 flex items-center justify-center text-blue-300">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="estimate-dialog-title" className="text-sm font-extrabold text-heritage-cream">Estimasi Waktu Proses</h3>
                  <p className="text-[10px] text-heritage-amber font-mono">
                    Pesanan #{estimatingOrder.id} → {targetEstimateStatus}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEstimatingOrder(null)}
                aria-label="Tutup dialog estimasi waktu"
                className="text-heritage-tan hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-heritage-tan text-[11px] leading-relaxed">
                Pilih atau masukkan estimasi waktu kukus / penyiapan pesanan pelanggan:
              </p>

              <div className="grid grid-cols-4 gap-2">
                {presetTimes.map((mins) => {
                  const isSelected =
                    selectedMinutes === mins && customMinutesInput === String(mins);
                  return (
                    <button
                      key={mins}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedMinutes(mins);
                        setCustomMinutesInput(String(mins));
                      }}
                      className={`py-2 px-1 text-center font-bold rounded-xl border text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-400 shadow-md scale-105'
                          : 'bg-heritage-wood text-heritage-tan border-heritage-border hover:border-heritage-amber/50'
                      }`}
                    >
                      {mins} Mnt
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1 pt-1">
                <label htmlFor="custom-estimate-minutes" className="block text-[11px] font-semibold text-heritage-tan uppercase tracking-wider">
                  Atau Input Manual (Menit)
                </label>
                <div className="relative">
                  <input
                    id="custom-estimate-minutes"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    aria-invalid={hasInvalidCustomMinutes}
                    aria-describedby={hasInvalidCustomMinutes ? 'estimate-minutes-error' : undefined}
                    value={customMinutesInput}
                    onChange={(e) => {
                      const cleanDigits = e.target.value.replace(/\D/g, '');
                      setCustomMinutesInput(cleanDigits);
                      if (cleanDigits) setSelectedMinutes(Number(cleanDigits));
                    }}
                    placeholder="Contoh: 15"
                    className="w-full bg-heritage-wood border border-heritage-border rounded-xl py-2.5 px-3 text-heritage-cream text-xs font-bold focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-heritage-tan">Menit</span>
                </div>
                {hasInvalidCustomMinutes && (
                  <p id="estimate-minutes-error" className="text-[10px] text-red-300" role="alert">
                    Masukkan estimasi lebih besar dari 0 menit.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-heritage-border">
              <button
                type="button"
                disabled={hasInvalidCustomMinutes}
                onClick={handleConfirmEstimatedTime}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Terapkan &amp; Ubah ke {targetEstimateStatus}</span>
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleProcessWithoutEstimate}
                  className="flex-1 py-2 bg-heritage-wood border border-heritage-border hover:border-heritage-tan text-heritage-tan hover:text-heritage-cream text-[11px] font-bold rounded-xl transition-all duration-200 active:scale-[0.97] cursor-pointer"
                >
                  Lewati Estimasi
                </button>
                <button
                  type="button"
                  onClick={() => setEstimatingOrder(null)}
                  className="px-4 py-2 bg-transparent hover:bg-red-900/20 text-red-400 text-[11px] font-bold rounded-xl transition-all duration-200 active:scale-[0.97] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
