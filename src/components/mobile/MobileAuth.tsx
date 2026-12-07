'use client';

import React, { useState } from 'react';
import { Flame, Phone, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { BACKEND_URL } from '@/lib/config';

interface MobileAuthProps {
  onSuccess: (userData: { name: string; phone: string }) => void;
}

export const MobileAuth: React.FC<MobileAuthProps> = ({ onSuccess }) => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (!phone.trim() || !password.trim() || (tab === 'register' && !name.trim())) {
      setErrorMsg('Semua kolom input wajib diisi!');
      return;
    }

    if (phone.trim().length < 9) {
      setErrorMsg('Nomor WhatsApp tidak valid (minimal 9 digit).');
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        tab === 'login'
          ? `${BACKEND_URL}/api/auth/user-login`
          : `${BACKEND_URL}/api/auth/user-register`;
      const payload =
        tab === 'login'
          ? { no_whatsapp: phone.trim(), password }
          : { nama: name.trim(), no_whatsapp: phone.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json.message || json.error || 'Autentikasi gagal.');
        return;
      }

      onSuccess({
        name: String(json.data?.nama || name.trim() || 'Pelanggan'),
        phone: String(json.data?.no_whatsapp || phone.trim()),
      });
    } catch {
      setErrorMsg('Gagal terhubung ke server backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5 space-y-6 animate-fadeIn pb-24">
      
      {/* Brand Header */}
      <div className="text-center space-y-2 pt-4">
        <div className="w-12 h-12 rounded-2xl bg-heritage-forest flex items-center justify-center text-heritage-amber mx-auto shadow-lg">
          <Flame className="w-7 h-7 text-heritage-amber animate-pulse" />
        </div>
        <h2 className="text-xl font-extrabold text-heritage-cream">Puthu Lanang Malang</h2>
        <p className="text-xs text-heritage-amber font-semibold">Pelanggan End-User Mobile App</p>
      </div>

      {/* Toggle Buttons */}
      <div className="grid grid-cols-2 p-1 bg-[#241913] border border-[#3F2D23] rounded-2xl text-xs font-bold">
        <button
          type="button"
          onClick={() => { setTab('login'); setErrorMsg(''); }}
          className={`py-2.5 rounded-xl transition-all ${
            tab === 'login' ? 'bg-heritage-forest text-white shadow-md' : 'text-heritage-tan'
          }`}
        >
          Masuk Akun
        </button>
        <button
          type="button"
          onClick={() => { setTab('register'); setErrorMsg(''); }}
          className={`py-2.5 rounded-xl transition-all ${
            tab === 'register' ? 'bg-heritage-forest text-white shadow-md' : 'text-heritage-tan'
          }`}
        >
          Daftar Akun Baru
        </button>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-[#241913] border border-[#3F2D23] rounded-3xl p-5 shadow-xl space-y-4 text-xs">
        {errorMsg && (
          <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        {tab === 'register' && (
          <div>
            <label
              htmlFor="mobile-auth-name"
              className="block text-[11px] font-semibold text-heritage-tan mb-1 uppercase tracking-wider"
            >
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-heritage-tan absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="mobile-auth-name"
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-heritage-dark border border-[#3F2D23] rounded-xl py-3 pl-9 pr-3 text-xs text-heritage-cream focus:outline-none focus:border-heritage-amber"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="mobile-auth-phone"
            className="block text-[11px] font-semibold text-heritage-tan mb-1 uppercase tracking-wider"
          >
            Nomor WhatsApp
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-heritage-tan absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="mobile-auth-phone"
              type="tel"
              required
              placeholder="081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-heritage-dark border border-[#3F2D23] rounded-xl py-3 pl-9 pr-3 text-xs text-heritage-cream focus:outline-none focus:border-heritage-amber"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="mobile-auth-password"
            className="block text-[11px] font-semibold text-heritage-tan mb-1 uppercase tracking-wider"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-heritage-tan absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="mobile-auth-password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-heritage-dark border border-[#3F2D23] rounded-xl py-3 pl-9 pr-3 text-xs text-heritage-cream focus:outline-none focus:border-heritage-amber"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-heritage-forest hover:bg-heritage-forest-hover text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-50 mt-2"
        >
          {loading ? (
            <span>Memproses...</span>
          ) : (
            <>
              <span>{tab === 'login' ? 'Masuk Sekarang' : 'Daftar Akun'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="text-center text-[11px] text-heritage-tan flex items-center justify-center gap-1">
        <ShieldCheck className="w-4 h-4 text-heritage-forest" />
        <span>100% Bebas Pengawet &amp; Gula Aren Murni</span>
      </div>

    </div>
  );
};
