'use client';

import React from 'react';
import { Sparkles, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { AiVerificationStats } from '@/lib/adminApi';

interface AiSummaryCardsProps {
  stats: AiVerificationStats | null;
  isLoading: boolean;
}

export const AiSummaryCards: React.FC<AiSummaryCardsProps> = ({ stats, isLoading }) => {
  const val = (n?: number) => (isLoading ? '...' : String(n ?? 0));

  const cards = [
    {
      label: 'Total Prediksi AI',
      value: val(stats?.total_logs),
      hint: 'Tersimpan tervalidasi JSON',
      Icon: Sparkles,
      accent: 'text-heritage-amber',
    },
    {
      label: 'Menunggu Verifikasi',
      value: val(stats?.pending_count),
      hint: 'Antrean review manajer',
      Icon: Clock,
      accent: 'text-heritage-amber',
    },
    {
      label: 'Disetujui (Verified)',
      value: val(stats?.verified_count),
      hint: `Tingkat akurasi ${stats?.verification_rate_pct ?? 0}%`,
      Icon: CheckCircle2,
      accent: 'text-heritage-forest',
    },
    {
      label: 'Ditolak / Dikoreksi',
      value: val(stats?.rejected_count),
      hint: 'Diberi catatan manajer',
      Icon: XCircle,
      accent: 'text-red-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, hint, Icon, accent }, idx) => (
        <div
          key={label}
          style={{ animationDelay: `${idx * 65}ms` }}
          className="bg-heritage-card border border-heritage-border hover:border-amber-500/40 rounded-2xl p-5 shadow-xl hover:shadow-2xl hover:shadow-heritage-amber/10 flex flex-col justify-between space-y-3 transition-all duration-200 ease-out hover:-translate-y-0.5 min-w-0 group animate-slide-up"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-heritage-tan group-hover:text-heritage-cream transition-colors truncate">{label}</span>
            <div className="w-9 h-9 rounded-xl bg-heritage-wood border border-heritage-border group-hover:border-amber-500/40 flex items-center justify-center shrink-0 group-hover:scale-105 transition-all duration-200">
              <Icon className={`w-4 h-4 ${accent}`} />
            </div>
          </div>
          <div>
            {isLoading ? (
              <div className="h-7 w-16 rounded-lg skeleton-shimmer mb-1.5" />
            ) : (
              <p className="text-2xl font-extrabold text-heritage-cream">{value}</p>
            )}
            <p className="text-[11px] text-heritage-amber font-semibold mt-0.5 truncate">{hint}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

