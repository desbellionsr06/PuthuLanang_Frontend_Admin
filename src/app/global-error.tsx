'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Fatal Global Application Error:', error);
  }, [error]);

  return (
    <html lang="id">
      <body className="bg-heritage-dark text-heritage-cream min-h-screen flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-[#241913] border border-heritage-border rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-red-950/40 border border-red-800/40 mx-auto flex items-center justify-center text-red-400 text-2xl font-bold">
            !
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-heritage-cream">
              Terjadi Kesalahan Sistem Kritis
            </h1>
            <p className="text-xs text-heritage-tan leading-relaxed">
              Sistem mendeteksi kendala pada antarmuka utama. Kesalahan ini telah otomatis dilaporkan
              ke logger pemantau untuk ditinjau.
            </p>
            {error.digest && (
              <p className="text-[10px] font-mono text-heritage-amber bg-heritage-dark py-1 px-2 rounded-lg inline-block">
                Kode Insiden: {error.digest}
              </p>
            )}
          </div>

          <div className="pt-2">
            <button
              onClick={() => reset()}
              className="w-full py-3 px-4 rounded-xl bg-heritage-forest hover:bg-heritage-forest-hover text-white text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

