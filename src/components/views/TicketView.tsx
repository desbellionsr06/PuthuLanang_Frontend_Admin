'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { Flame, Clock, MapPin, RefreshCw, Printer, ArrowLeft, ShieldCheck } from 'lucide-react';

interface TicketItem {
  name: string;
  quantity: number;
  price: number;
}

interface TicketData {
  orderId: string;
  kitchenQueueNumber: number | string;
  estimatedReadyTime: string;
  paymentMethod: string;
  qrCodeToken: string;
  customerName: string;
  customerPhone: string;
  pickupTimeSlot: string;
  items: TicketItem[];
  totalPrice: number;
}

async function loadTicket(ticketId: string): Promise<TicketData | null> {
  try {
    const res = await fetch(`/api/orders/${ticketId}/ticket`);
    const data = await res.json();
    return res.ok && data.ticket ? (data.ticket as TicketData) : null;
  } catch (err) {
    console.error(err);
    return null;
  }
}

export const TicketView: React.FC = () => {
  const { activeTicketId, setActiveView } = useStore();
  const [ticketData, setTicketData] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(true);

  const qrDataUrl = ticketData
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
        ticketData.qrCodeToken
      )}`
    : '';

  // Dipakai tombol "refresh"
  const fetchTicket = async () => {
    if (!activeTicketId) return;
    setLoading(true);
    const ticket = await loadTicket(activeTicketId);
    if (ticket) setTicketData(ticket);
    setLoading(false);
  };

  // Load awal + saat tiket aktif berubah (setState hanya di callback async)
  useEffect(() => {
    if (!activeTicketId) return;
    let active = true;
    loadTicket(activeTicketId).then((ticket) => {
      if (!active) return;
      if (ticket) setTicketData(ticket);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [activeTicketId]);

  if (loading) {
    return (
      <div className="py-24 bg-heritage-dark min-h-screen flex items-center justify-center text-center">
        <div className="space-y-4">
          <RefreshCw className="w-10 h-10 text-heritage-amber animate-spin mx-auto" />
          <p className="text-sm font-bold text-heritage-cream">Memuat Tiket QR Code Ambil...</p>
        </div>
      </div>
    );
  }

  if (!ticketData) {
    return (
      <div className="py-24 bg-heritage-dark min-h-screen flex items-center justify-center text-center p-4">
        <div className="bg-[#241913] border border-[#3F2D23] rounded-3xl p-8 max-w-md w-full space-y-4">
          <p className="text-base font-bold text-heritage-cream">Tiket Tidak Ditemukan</p>
          <button
            onClick={() => setActiveView('home')}
            className="w-full py-3 bg-heritage-forest text-white font-bold text-xs rounded-xl"
          >
            Kembali Ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-heritage-dark animate-fadeIn min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Navigation Back */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveView('home')}
            className="flex items-center gap-2 text-xs font-bold text-heritage-tan hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali Ke Beranda</span>
          </button>

          <button
            onClick={fetchTicket}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#241913] border border-[#3F2D23] text-xs font-semibold text-heritage-amber rounded-xl hover:border-heritage-amber"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Perbarui Status Dapur</span>
          </button>
        </div>

        {/* Unique Ticket Pass Container */}
        <div className="bg-[#241913] border-2 border-heritage-amber/50 rounded-3xl overflow-hidden shadow-2xl relative">
          
          {/* Ticket Header Banner */}
          <div className="p-6 bg-linear-to-r from-[#241913] via-heritage-forest/30 to-[#241913] border-b border-[#3F2D23] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-heritage-forest flex items-center justify-center text-white">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-heritage-amber">
                  TIKET SMART TAKEAWAY RESMI
                </span>
                <h2 className="text-lg font-bold text-heritage-cream">Puthu Lanang Malang</h2>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xs text-heritage-tan">ID Tiket:</p>
              <p className="text-sm font-extrabold text-heritage-amber">{ticketData.orderId}</p>
            </div>
          </div>

          {/* Ticket Body Grid */}
          <div className="p-6 sm:p-8 space-y-8">
            
            {/* Live Kitchen Process Status */}
            <div className="bg-heritage-dark p-5 rounded-2xl border border-[#3F2D23] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <span className="text-xs text-heritage-tan">Status Proses Dapur Bambu:</span>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="w-3 h-3 rounded-full bg-heritage-amber animate-ping" />
                  <h3 className="text-lg font-extrabold text-heritage-amber">
                    SEDANG DIKUKUS BAMBU ♨️
                  </h3>
                </div>
                <p className="text-xs text-heritage-tan">
                  Nomor Antrean Dapur: <span className="text-heritage-cream font-bold">#{ticketData.kitchenQueueNumber}</span> • Est. Siap: <span className="text-heritage-forest font-bold">{ticketData.estimatedReadyTime}</span>
                </p>
              </div>

              <div className="px-4 py-2 bg-heritage-forest/20 border border-heritage-forest/40 rounded-xl text-center">
                <p className="text-[10px] text-heritage-tan">Status Bayar</p>
                <p className="text-xs font-bold text-heritage-forest">LUNAS ({ticketData.paymentMethod})</p>
              </div>
            </div>

            {/* QR Code Scan Container */}
            <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl border-2 border-dashed border-heritage-amber/50 text-center max-w-sm mx-auto shadow-inner">
              <p className="text-xs font-extrabold text-heritage-dark mb-3 uppercase tracking-wider">
                Tunjukkan QR Code Ini Ke Kasir Outlet
              </p>

              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="QR Code Tiket Takeaway"
                  className="w-52 h-52 object-contain"
                />
              )}

              <p className="text-[11px] font-mono font-bold text-gray-700 mt-3 bg-gray-100 px-3 py-1 rounded-lg">
                {ticketData.qrCodeToken}
              </p>
            </div>

            {/* Order Details & Pickup Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-heritage-dark p-6 rounded-2xl border border-[#3F2D23]">
              
              <div className="space-y-2 text-xs">
                <p className="font-bold text-heritage-amber uppercase tracking-wider">Detail Pengambilan</p>
                <p className="text-heritage-cream font-bold">{ticketData.customerName} ({ticketData.customerPhone})</p>
                <p className="text-heritage-tan flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-heritage-amber" /> Slot: {ticketData.pickupTimeSlot}
                </p>
                <p className="text-heritage-tan flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-heritage-amber" /> Outlet Celaket Malang
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-bold text-heritage-amber uppercase tracking-wider">Rincian Item Jajanan</p>
                <ul className="space-y-1">
                  {ticketData.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-heritage-tan">
                      <span>{item.quantity}x {item.name}</span>
                      <span className="font-bold text-heritage-cream">
                        Rp {(item.quantity * item.price).toLocaleString('id-ID')}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-[#3F2D23] flex justify-between text-sm font-extrabold text-heritage-cream">
                  <span>Total Bayar:</span>
                  <span className="text-heritage-amber">Rp {ticketData.totalPrice.toLocaleString('id-ID')}</span>
                </div>
              </div>

            </div>

          </div>

          {/* Ticket Footer Actions */}
          <div className="p-4 bg-heritage-dark border-t border-[#3F2D23] flex justify-between items-center text-xs">
            <span className="text-heritage-tan flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-heritage-forest" /> Simpan tangkapan layar tiket ini.
            </span>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-[#241913] border border-[#3F2D23] text-heritage-cream hover:border-heritage-amber font-bold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Tiket</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
