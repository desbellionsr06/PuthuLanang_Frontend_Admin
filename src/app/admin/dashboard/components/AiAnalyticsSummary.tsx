'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, CheckCircle2, Clock, XCircle, ArrowRight, ShieldCheck, Play } from 'lucide-react';
import { AiVerificationStats } from '@/lib/adminApi';

interface AiAnalyticsSummaryProps {
  aiStats: AiVerificationStats | null;
  isLoading: boolean;
}

/**
 * Panel Analitik AI khusus peran Pemantau/Manajer pada Dashboard.
 * Menampilkan ringkasan status validasi hasil generate Gemini AI dan shortcut ke Verifikasi Manual.
 */
export const AiAnalyticsSummary: React.FC<AiAnalyticsSummaryProps> = ({ aiStats, isLoading }) => {
  const total = aiStats?.total_logs ?? 0;
  const pending = aiStats?.pending_count ?? 0;
  const verified = aiStats?.verified_count ?? 0;
  const rejected = aiStats?.rejected_count ?? 0;
  const rate = aiStats?.verification_rate_pct ?? 0;

  return (
    <section className="bg-heritage-card border border-heritage-border rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles className="w-5 h-5 text-heritage-amber shrink-0" />
            <h2 className="text-base sm:text-lg font-extrabold text-heritage-cream">
              Analitik & Audit Hasil Gemini AI
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-heritage-amber/15 border border-heritage-amber/40 text-heritage-amber text-[10px] font-extrabold uppercase">
              Pemantau / Manajer
            </span>
          </div>
          <p className="text-xs text-heritage-tan mt-1">
            Ringkasan kepatuhan dan status verifikasi manual output AI dari pengguna Mobile sebelum dipublikasikan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/admin/ai-verification"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-heritage-amber hover:bg-heritage-amber-glow text-heritage-dark text-xs font-extrabold shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-heritage-amber/20 active:scale-[0.97] shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Generate / Uji AI</span>
          </Link>
          <Link
            href="/admin/ai-verification"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-heritage-forest hover:bg-heritage-forest-hover text-white text-xs font-extrabold shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-heritage-forest/25 active:scale-[0.97] shrink-0 cursor-pointer"
          >
            <span>Verifikasi Manual</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-heritage-wood border border-heritage-border hover:border-amber-500/40 rounded-2xl p-3.5 sm:p-4 min-w-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex items-center justify-between text-xs text-heritage-tan">
            <span className="truncate">Total Output AI</span>
            <ShieldCheck className="w-4 h-4 text-heritage-amber shrink-0" />
          </div>
          {isLoading ? (
            <div className="h-7 w-14 rounded-lg skeleton-shimmer mt-2 mb-1" />
          ) : (
            <p className="text-xl sm:text-2xl font-extrabold text-heritage-cream mt-2">
              {total}
            </p>
          )}
          <p className="text-[11px] text-heritage-tan mt-0.5 truncate">Lolos validasi JSON</p>
        </div>

        <div className="bg-heritage-wood border border-heritage-border hover:border-amber-500/40 rounded-2xl p-3.5 sm:p-4 min-w-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex items-center justify-between text-xs text-heritage-tan">
            <span className="truncate">Menunggu Review</span>
            <Clock className="w-4 h-4 text-heritage-amber shrink-0" />
          </div>
          {isLoading ? (
            <div className="h-7 w-14 rounded-lg skeleton-shimmer mt-2 mb-1" />
          ) : (
            <p className="text-xl sm:text-2xl font-extrabold text-heritage-amber mt-2">
              {pending}
            </p>
          )}
          <p className="text-[11px] text-heritage-tan mt-0.5 truncate">Butuh verifikasi manajer</p>
        </div>

        <div className="bg-heritage-wood border border-heritage-border hover:border-amber-500/40 rounded-2xl p-3.5 sm:p-4 min-w-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex items-center justify-between text-xs text-heritage-tan">
            <span className="truncate">Terverifikasi</span>
            <CheckCircle2 className="w-4 h-4 text-heritage-forest shrink-0" />
          </div>
          {isLoading ? (
            <div className="h-7 w-14 rounded-lg skeleton-shimmer mt-2 mb-1" />
          ) : (
            <p className="text-xl sm:text-2xl font-extrabold text-heritage-forest mt-2">
              {verified}
            </p>
          )}
          <p className="text-[11px] text-heritage-tan mt-0.5 truncate">Tingkat validitas {rate}%</p>
        </div>

        <div className="bg-heritage-wood border border-heritage-border hover:border-amber-500/40 rounded-2xl p-3.5 sm:p-4 min-w-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex items-center justify-between text-xs text-heritage-tan">
            <span className="truncate">Ditolak / Koreksi</span>
            <XCircle className="w-4 h-4 text-red-400 shrink-0" />
          </div>
          {isLoading ? (
            <div className="h-7 w-14 rounded-lg skeleton-shimmer mt-2 mb-1" />
          ) : (
            <p className="text-xl sm:text-2xl font-extrabold text-red-300 mt-2">
              {rejected}
            </p>
          )}
          <p className="text-[11px] text-heritage-tan mt-0.5 truncate">Dikoreksi manual</p>
        </div>
      </div>
    </section>
  );
};

