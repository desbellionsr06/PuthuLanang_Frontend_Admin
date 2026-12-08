'use client';

import React from 'react';
import { CheckCircle2, XCircle, Eye, Clock, MapPin, Sparkles } from 'lucide-react';
import { AiLogItem, AiVerificationStatus } from '@/lib/adminApi';

interface AiVerificationTableProps {
  logs: AiLogItem[];
  isLoading: boolean;
  onInspect: (log: AiLogItem) => void;
  onQuickVerify: (logId: number, status: 'verified' | 'rejected') => void;
}

function StatusBadge({ status }: { status: AiVerificationStatus }) {
  if (status === 'verified') {
    return (
      <span role="status" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-heritage-forest/20 border border-heritage-forest/50 text-heritage-forest text-[11px] font-bold">
        <CheckCircle2 className="w-3 h-3" /> Terverifikasi
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span role="status" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-900/30 border border-red-700/50 text-red-300 text-[11px] font-bold">
        <XCircle className="w-3 h-3" /> Ditolak
      </span>
    );
  }
  return (
    <span role="status" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-heritage-amber/20 border border-heritage-amber/50 text-heritage-amber text-[11px] font-bold">
      <span className="w-1.5 h-1.5 rounded-full bg-heritage-amber animate-pulse" />
      <Clock className="w-3 h-3" /> Pending
    </span>
  );
}

function summarizeAiOutput(item: AiLogItem): { headline: string; detail: string } {
  const out = item.validated_output || {};
  if (item.feature_type === 'queue_estimator') {
    const level = String(out.crowd_level ?? '-');
    const min = out.wait_time_min ?? '-';
    const max = out.wait_time_max ?? '-';
    return {
      headline: `${level} (~${min}–${max} mnt)`,
      detail: String(out.tips ?? '-'),
    };
  }
  return {
    headline: String(out.recommendation_title ?? 'Rekomendasi Menu AI'),
    detail: String(out.reason ?? '-'),
  };
}

export const AiVerificationTable: React.FC<AiVerificationTableProps> = ({
  logs,
  isLoading,
  onInspect,
  onQuickVerify,
}) => {
  if (isLoading) {
    return (
      <div className="bg-heritage-card border border-heritage-border rounded-2xl overflow-hidden shadow-xl">
        <div className="bg-heritage-wood px-4 py-3 border-b border-heritage-border flex gap-4">
          <div className="h-3 w-24 rounded skeleton-shimmer" />
          <div className="h-3 w-32 rounded skeleton-shimmer" />
          <div className="h-3 w-40 rounded skeleton-shimmer hidden md:block" />
          <div className="h-3 w-24 rounded skeleton-shimmer ml-auto" />
        </div>
        <div className="divide-y divide-heritage-border">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="p-4 flex items-center gap-4">
              <div className="h-4 w-20 rounded skeleton-shimmer" />
              <div className="h-4 w-32 rounded skeleton-shimmer" />
              <div className="h-4 w-48 rounded skeleton-shimmer hidden md:block" />
              <div className="h-6 w-20 rounded-full skeleton-shimmer ml-auto" />
              <div className="h-7 w-24 rounded-xl skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div role="status" className="bg-heritage-card border border-heritage-border rounded-2xl p-8 sm:p-10 text-center text-xs text-heritage-tan">
        <Sparkles aria-hidden="true" className="w-8 h-8 mx-auto mb-3 text-heritage-amber/60" />
        <p className="font-bold text-heritage-cream">Belum ada hasil generate AI</p>
        <p className="mt-1">Belum ada data yang cocok dengan filter ini. Coba filter lain atau jalankan uji generate AI.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile Card View (< md) agar bebas overflow pada layar sempit */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {logs.map((item) => {
          const summary = summarizeAiOutput(item);
          const input = item.anonymized_input || {};
          return (
            <div
              key={item.id}
              className="bg-heritage-card border border-heritage-border rounded-2xl p-4 space-y-3 shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-mono font-bold text-heritage-amber">
                    AI-#{item.id} • {item.feature_type === 'queue_estimator' ? 'Antrean' : 'Rekomendasi'}
                  </span>
                  <h3 className="text-sm font-extrabold text-heritage-cream wrap-break-word mt-0.5">
                    {summary.headline}
                  </h3>
                </div>
                <StatusBadge status={item.verification_status} />
              </div>

              <p className="text-xs text-heritage-tan wrap-break-word">{summary.detail}</p>

              <div className="text-[11px] text-heritage-tan bg-heritage-wood border border-heritage-border rounded-xl p-2.5 space-y-1">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-heritage-amber shrink-0" />
                  <span className="truncate">
                    {String(input.outlet ?? 'Gerai Pusat Celaket')} ({String(input.timeSlot ?? '-')})
                  </span>
                </div>
                <div>
                  Jarak GPS: {input.distanceKm != null ? `${input.distanceKm} km` : '-'} • Akurasi:{' '}
                  <span className="text-heritage-amber font-semibold">{item.confidence_score || '-'}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {item.verification_status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => onQuickVerify(item.id, 'verified')}
                    aria-label={`Setujui hasil AI nomor ${item.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-heritage-forest text-white text-xs font-bold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Setujui
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onInspect(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-heritage-wood border border-heritage-border text-heritage-cream text-xs font-bold"
                >
                  <Eye className="w-3.5 h-3.5" /> Detail & Verifikasi
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View (>= md) dengan overflow-x-auto */}
        <div role="region" aria-label="Tabel verifikasi hasil AI; geser secara horizontal untuk melihat semua kolom" tabIndex={0} className="hidden md:block bg-heritage-card border border-heritage-border rounded-2xl overflow-hidden shadow-xl focus-visible:outline-2 focus-visible:outline-heritage-amber focus-visible:outline-offset-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
              <caption className="sr-only">Log prediksi AI, input anonim, hasil, status, dan aksi verifikasi.</caption>
            <thead className="bg-heritage-wood text-heritage-tan uppercase tracking-wider font-bold border-b border-heritage-border">
              <tr>
                <th className="p-4">ID & Fitur</th>
                <th className="p-4">Konteks Anonim</th>
                <th className="p-4">Output Tervalidasi (JSON)</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Aksi Manajer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-heritage-border text-heritage-cream">
              {logs.map((item) => {
                const summary = summarizeAiOutput(item);
                const input = item.anonymized_input || {};
                return (
                  <tr key={item.id} className="hover:bg-white/4 transition-colors duration-150">
                    <td className="p-4 align-top whitespace-nowrap">
                      <div className="font-mono font-extrabold text-heritage-amber">AI-#{item.id}</div>
                      <div className="text-[11px] text-heritage-tan mt-0.5">
                        {item.feature_type === 'queue_estimator' ? 'Queue Estimator' : 'Smart Menu'}
                      </div>
                      <div className="text-[10px] text-heritage-tan mt-1">
                        Oleh: {item.requested_by_name || 'Guest / Sistem'}
                      </div>
                    </td>
                    <td className="p-4 align-top max-w-[220px]">
                      <div className="font-bold text-heritage-cream truncate">
                        {String(input.outlet ?? 'Gerai Pusat Celaket')}
                      </div>
                      <div className="text-[11px] text-heritage-tan mt-0.5">
                        Slot: {String(input.timeSlot ?? '-')} ({String(input.day ?? '-')})
                      </div>
                      <div className="text-[11px] text-heritage-tan mt-0.5">
                        Jarak GPS: {input.distanceKm != null ? `${input.distanceKm} km` : '-'}
                      </div>
                    </td>
                    <td className="p-4 align-top max-w-sm">
                      <div className="font-bold text-heritage-amber">{summary.headline}</div>
                      <p className="text-[11px] text-heritage-tan mt-1 wrap-break-word line-clamp-2">
                        {summary.detail}
                      </p>
                      {item.confidence_score && (
                        <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-heritage-wood border border-heritage-border text-[10px] text-heritage-amber">
                          {item.confidence_score}
                        </span>
                      )}
                    </td>
                    <td className="p-4 align-top whitespace-nowrap">
                      <StatusBadge status={item.verification_status} />
                      {item.verification_notes && (
                        <p className="text-[10px] text-heritage-tan mt-1.5 max-w-[160px] truncate" title={item.verification_notes}>
                          {item.verification_notes}
                        </p>
                      )}
                    </td>
                    <td className="p-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onInspect(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-heritage-wood hover:bg-heritage-border border border-heritage-border hover:border-amber-500/40 text-heritage-cream text-[11px] font-bold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Detail
                        </button>
                        {item.verification_status === 'pending' && (
                          <>
                            <button
                              onClick={() => onQuickVerify(item.id, 'verified')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-heritage-forest hover:bg-heritage-forest-hover text-white text-[11px] font-bold transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] cursor-pointer"
                              title="Setujui Langsung"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Setujui
                            </button>
                            <button
                              onClick={() => onInspect(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-900/40 hover:bg-red-800/60 border border-red-700/50 text-red-200 text-[11px] font-bold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
                              title="Tolak & Beri Catatan"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Tolak
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

