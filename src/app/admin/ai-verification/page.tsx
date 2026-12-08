'use client';

import { useCallback, useEffect, useState } from 'react';
import { Sparkles, RefreshCw, Play, AlertCircle } from 'lucide-react';
import {
  AiLogItem,
  AiVerificationStats,
  AiVerificationStatus,
  fetchAiLogs,
  fetchAiStats,
  generateAiQueueTest,
  verifyAiLog,
} from '@/lib/adminApi';
import { AiSummaryCards } from './components/AiSummaryCards';
import { AiVerificationTable } from './components/AiVerificationTable';
import { AiVerifyModal } from './components/AiVerifyModal';
import { useStore } from '@/store/useStore';

export default function AiVerificationPage() {
  const addToast = useStore((s) => s.addToast);

  const [logs, setLogs] = useState<AiLogItem[]>([]);
  const [stats, setStats] = useState<AiVerificationStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<AiVerificationStatus | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<AiLogItem | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [logRows, aiStats] = await Promise.all([
        fetchAiLogs(statusFilter),
        fetchAiStats(),
      ]);
      setLogs(logRows);
      setStats(aiStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data log AI.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      try {
        const [logRows, aiStats] = await Promise.all([
          fetchAiLogs(statusFilter),
          fetchAiStats(),
        ]);
        if (!active) return;
        setLogs(logRows);
        setStats(aiStats);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat data log AI.');
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void fetchInitial();
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleSelectFilter = (tab: AiVerificationStatus | 'all') => {
    setIsLoading(true);
    setError(null);
    setStatusFilter(tab);
  };

  const handleVerifySubmit = async (
    logId: number,
    decision: 'verified' | 'rejected',
    notes: string
  ) => {
    setIsSubmitting(true);
    try {
      await verifyAiLog(logId, decision, notes);
      addToast(
        decision === 'verified'
          ? `Hasil AI #${logId} disetujui & notifikasi dikirim ke pelanggan.`
          : `Hasil AI #${logId} ditolak dengan catatan koreksi.`,
        decision === 'verified' ? 'success' : 'info'
      );
      setSelectedLog(null);
      await loadAll();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Gagal memverifikasi hasil AI.', 'warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickVerify = async (logId: number, decision: 'verified' | 'rejected') => {
    await handleVerifySubmit(
      logId,
      decision,
      'Tervalidasi oleh Pemantau/Manajer gerai Puthu Lanang.'
    );
  };

  const handleRunAiTest = async () => {
    setIsGenerating(true);
    try {
      await generateAiQueueTest({
        outlet: 'Gerai Pusat Celaket',
        day: 'Hari Ini',
        timeSlot: '17:00 - 17:30',
        distanceKm: 1.5,
      });
      addToast('Prediksi Gemini AI baru berhasil dibuat dan masuk antrean verifikasi.', 'success');
      await loadAll();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Gagal menjalankan simulasi AI.', 'warning');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn min-w-0">
      {/* Header Banner */}
      <div className="bg-heritage-card border border-heritage-border rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles className="w-5 h-5 text-heritage-amber shrink-0" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-heritage-cream">
              Verifikasi Manual Hasil AI
            </h1>
            <span className="px-2.5 py-0.5 bg-heritage-amber/20 border border-heritage-amber/40 text-heritage-amber text-[10px] font-extrabold rounded-full uppercase">
              Pemantau / Manajer
            </span>
          </div>
          <p className="text-xs text-heritage-tan">
            Audit dan validasi keluaran JSON dari Gemini AI sebelum dijadikan rekomendasi resmi atau dikirim via Push Notification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleRunAiTest}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-heritage-amber hover:bg-heritage-amber-glow text-heritage-dark text-xs font-extrabold shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-heritage-amber/20 active:scale-[0.97] disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isGenerating ? 'Memanggil Gemini...' : 'Uji Generate AI'}</span>
          </button>
          <button
            onClick={loadAll}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-heritage-wood hover:bg-heritage-border border border-heritage-border hover:border-amber-500/40 text-heritage-cream text-xs font-bold transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-heritage-amber transition-transform duration-300 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Analitik AI */}
      <AiSummaryCards stats={stats} isLoading={isLoading} />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#241913] border border-heritage-border rounded-2xl p-3 sm:p-4">
        <span className="text-xs font-bold text-heritage-tan">Filter Status Verifikasi:</span>
        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'verified', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => handleSelectFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer ${
                statusFilter === tab
                  ? 'bg-heritage-forest text-white shadow-lg shadow-heritage-forest/25 border border-[#4CAF50]/40'
                  : 'bg-heritage-wood text-heritage-tan border border-heritage-border hover:text-white hover:border-amber-500/40 hover:shadow-md'
              }`}
            >
              {tab === 'all' ? 'Semua' : tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" aria-live="assertive" className="bg-red-900/30 border border-red-700/50 rounded-2xl p-4 flex flex-wrap items-center gap-2.5 text-xs text-red-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={isLoading}
            className="rounded-lg border border-red-300/30 px-3 py-1.5 font-bold text-red-100 hover:bg-red-100/10 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-red-200"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* Tabel / Card Verifikasi AI */}
      <AiVerificationTable
        logs={logs}
        isLoading={isLoading}
        onInspect={(log) => setSelectedLog(log)}
        onQuickVerify={handleQuickVerify}
      />

      {/* Modal Detail & Verifikasi Manual */}
      <AiVerifyModal
        key={selectedLog?.id ?? 'closed'}
        log={selectedLog}
        isSubmitting={isSubmitting}
        onClose={() => setSelectedLog(null)}
        onSubmit={handleVerifySubmit}
      />
    </div>
  );
}
