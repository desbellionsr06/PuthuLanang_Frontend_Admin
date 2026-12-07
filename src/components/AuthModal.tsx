'use client';

import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { BACKEND_URL } from '@/lib/config';
import { X, Lock, Phone, User as UserIcon, ArrowRight, Flame } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, authModalTab, setAuthModal, setUser, addToast } = useStore();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const endpoint =
      authModalTab === 'login'
        ? `${BACKEND_URL}/api/auth/user-login`
        : `${BACKEND_URL}/api/auth/user-register`;
    const payload =
      authModalTab === 'login'
        ? { no_whatsapp: phone.trim(), password }
        : { nama: name.trim(), no_whatsapp: phone.trim(), password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(json.message || json.error || 'Terjadi kesalahan');
        setLoading(false);
        return;
      }

      const account = json.data;
      if (account) {
        setUser(
          {
            id: String(account.id ?? ''),
            name: String(account.nama ?? name),
            phone: String(account.no_whatsapp ?? phone),
          },
          String(account.jwt_token ?? account.token ?? '')
        );
      }
      addToast(json.message || 'Berhasil masuk ke akun!', 'success');
      setAuthModal(false);
    } catch {
      setErrorMsg('Gagal terhubung ke server. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#241913] border border-[#3F2D23] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative">
        {/* Header */}
        <div className="p-6 bg-heritage-dark border-b border-[#3F2D23] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-heritage-forest/20 border border-heritage-forest/40 flex items-center justify-center text-heritage-amber">
              <Flame className="w-5 h-5 text-heritage-amber" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-heritage-cream">Puthu Lanang Malang</h3>
              <p className="text-xs text-heritage-tan">Est. 1935 Celaket Malang</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup modal autentikasi"
            onClick={() => setAuthModal(false)}
            className="p-2 rounded-lg text-heritage-tan hover:text-heritage-cream hover:bg-[#3F2D23]/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 p-1 bg-heritage-dark border-b border-[#3F2D23]">
          <button
            type="button"
            onClick={() => { setAuthModal(true, 'login'); setErrorMsg(''); }}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
              authModalTab === 'login'
                ? 'bg-heritage-forest text-white shadow-md'
                : 'text-heritage-tan hover:text-heritage-cream'
            }`}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => { setAuthModal(true, 'register'); setErrorMsg(''); }}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
              authModalTab === 'register'
                ? 'bg-heritage-forest text-white shadow-md'
                : 'text-heritage-tan hover:text-heritage-cream'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-xs text-red-200">
              {errorMsg}
            </div>
          )}

          {authModalTab === 'register' && (
            <div>
              <label
                htmlFor="auth-modal-name"
                className="block text-xs font-semibold text-heritage-tan mb-1.5 uppercase tracking-wider"
              >
                Nama Lengkap
              </label>
              <div className="relative">
                <UserIcon className="w-5 h-5 text-heritage-tan absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-modal-name"
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-heritage-dark border border-[#3F2D23] rounded-xl py-3 pl-10 pr-4 text-sm text-heritage-cream placeholder-heritage-tan/60 focus:outline-none focus:border-heritage-amber transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-modal-phone"
              className="block text-xs font-semibold text-heritage-tan mb-1.5 uppercase tracking-wider"
            >
              Nomor WhatsApp
            </label>
            <div className="relative">
              <Phone className="w-5 h-5 text-heritage-tan absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-modal-phone"
                type="tel"
                required
                placeholder="Contoh: 081234567890"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-heritage-dark border border-[#3F2D23] rounded-xl py-3 pl-10 pr-4 text-sm text-heritage-cream placeholder-heritage-tan/60 focus:outline-none focus:border-heritage-amber transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-modal-password"
              className="block text-xs font-semibold text-heritage-tan mb-1.5 uppercase tracking-wider"
            >
              Kata Sandi / Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-heritage-tan absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-modal-password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-heritage-dark border border-[#3F2D23] rounded-xl py-3 pl-10 pr-4 text-sm text-heritage-cream placeholder-heritage-tan/60 focus:outline-none focus:border-heritage-amber transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 bg-heritage-forest hover:bg-heritage-forest-hover text-heritage-cream font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
          >
            {loading ? (
              <span>Memproses...</span>
            ) : (
              <>
                <span>{authModalTab === 'login' ? 'Masuk Sekarang' : 'Daftar Akun'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>

          <p className="text-center text-xs text-heritage-tan/80 mt-4">
            Dengan melanjutkan, Anda menyetujui Ketentuan Layanan Smart Takeaway Puthu Lanang Malang.
          </p>
        </form>
      </div>
    </div>
  );
};
