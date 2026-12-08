'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { AiLogItem } from '@/lib/adminApi';

interface AiVerifyModalProps {
  log: AiLogItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (logId: number, status: 'verified' | 'rejected', notes: string) => Promise<void>;
}

const DEFAULT_VERIFICATION_NOTE =
  'Kondisi antrean dan saran telah divalidasi sesuai pantauan operasional gerai.';

export const AiVerifyModal: React.FC<AiVerifyModalProps> = ({
  log,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [notes, setNotes] = useState(
    () => log?.verification_notes || DEFAULT_VERIFICATION_NOTE
  );

  if (!log) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn" onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="ai-verify-dialog-title" className="bg-[#241913] border border-heritage-border rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-modal-pop">
        {/* Header */}
        <div className="p-5 bg-heritage-card border-b border-heritage-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-heritage-forest/20 border border-heritage-forest/50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-heritage-forest" />
            </div>
            <div className="min-w-0">
              <h3 id="ai-verify-dialog-title" className="text-sm sm:text-base font-extrabold text-heritage-cream truncate">
                Verifikasi Output AI #{log.id}
              </h3>
              <p className="text-[11px] text-heritage-tan truncate">
                Tipe: {log.feature_type === 'queue_estimator' ? 'Estimasi Antrean' : 'Rekomendasi Menu'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            autoFocus
            className="p-2 rounded-xl text-heritage-tan hover:text-white hover:bg-heritage-border transition-colors"
            aria-label="Tutup Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-heritage-dark border border-heritage-border rounded-2xl p-3.5 space-y-1.5 min-w-0">
              <p className="font-bold text-heritage-amber uppercase text-[10px] tracking-wider">
                Input Konteks (Teranonimisasi)
              </p>
              <pre className="text-[11px] text-heritage-tan whitespace-pre-wrap wrap-break-word font-mono">
                {JSON.stringify(log.anonymized_input, null, 2)}
              </pre>
            </div>

            <div className="bg-heritage-dark border border-heritage-border rounded-2xl p-3.5 space-y-1.5 min-w-0">
              <p className="font-bold text-heritage-forest uppercase text-[10px] tracking-wider">
                Output JSON Tervalidasi (Gemini)
              </p>
              <pre className="text-[11px] text-heritage-cream whitespace-pre-wrap wrap-break-word font-mono">
                {JSON.stringify(log.validated_output, null, 2)}
              </pre>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="manager-verification-notes"
              className="block text-xs font-bold text-heritage-cream"
            >
              Catatan Verifikasi / Koreksi Manajer (akan dikirim via Push Notification ke Mobile)
            </label>
            <textarea
              id="manager-verification-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={300}
              aria-describedby="verification-notes-count"
              placeholder="Contoh: Antrean aktual sekitar 10 menit, silakan menuju gerai Celaket."
              className="w-full bg-heritage-dark border border-heritage-border rounded-xl p-3 text-xs text-heritage-cream focus:outline-none focus:border-heritage-amber"
            />
            <p id="verification-notes-count" className="text-right text-[10px] text-heritage-tan" aria-live="polite">
              {notes.length}/300 karakter
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-heritage-wood border-t border-heritage-border flex flex-col sm:flex-row justify-end gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onSubmit(log.id, 'rejected', notes)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-900/40 hover:bg-red-800/60 border border-red-700/50 text-red-200 text-xs font-bold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.97] disabled:opacity-50 cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>Tolak & Beri Koreksi</span>
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onSubmit(log.id, 'verified', notes)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-heritage-forest hover:bg-heritage-forest-hover text-white text-xs font-extrabold shadow-lg transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-heritage-forest/25 active:scale-[0.97] disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? 'Menyimpan...' : 'Setujui & Notifikasi Pelanggan'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
