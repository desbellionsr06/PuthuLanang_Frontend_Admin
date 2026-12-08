'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { User, Lock, Eye, EyeOff, LogIn, Loader2, AlertTriangle } from 'lucide-react';
import { clearCachedManagerJwt } from '@/lib/adminApi';

interface CredentialsLoginFormProps {
  redirectTo: string;
}

export const CredentialsLoginForm: React.FC<CredentialsLoginFormProps> = ({ redirectTo }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setErrorMsg('Username dan password wajib diisi.');
      return;
    }

    setIsLoading(true);
    clearCachedManagerJwt();
    try {
      const result = await signIn('credentials', {
        username: cleanUsername,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMsg('Username atau password salah. Silakan periksa kembali.');
        setIsLoading(false);
        return;
      }

      // Arahkan ke halaman dashboard dengan full reload agar cookie sesi langsung terbaca server
      window.location.assign(redirectTo);
    } catch {
      setErrorMsg('Terjadi kesalahan saat menghubungi server autentikasi. Coba lagi.');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {errorMsg && (
        <div
          id="login-error"
          role="alert"
          aria-live="assertive"
          className="p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-xs text-red-200 flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-username"
          className="block text-[11px] font-bold uppercase tracking-wider text-heritage-tan"
        >
          Username / Email / No. WA Admin
        </label>
        <div className="relative group">
          <User className="w-4 h-4 text-heritage-tan/70 group-focus-within:text-heritage-amber transition-colors duration-200 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="admin-username"
            name="username"
            type="text"
            autoComplete="username"
            required
            disabled={isLoading}
            aria-invalid={Boolean(errorMsg)}
            aria-describedby={errorMsg ? 'login-error' : undefined}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan username, email, atau nomor WA admin"
            className="w-full bg-heritage-wood border border-heritage-border hover:border-[#543E31] focus:border-heritage-amber focus:ring-2 focus:ring-heritage-amber/30 rounded-xl py-3 pl-10 pr-3.5 text-xs font-medium text-heritage-cream placeholder:text-heritage-tan/45 focus:outline-none transition-all duration-200 disabled:opacity-60"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="block text-[11px] font-bold uppercase tracking-wider text-heritage-tan"
        >
          Password
        </label>
        <div className="relative group">
          <Lock className="w-4 h-4 text-heritage-tan/70 group-focus-within:text-heritage-amber transition-colors duration-200 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="admin-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            disabled={isLoading}
            aria-invalid={Boolean(errorMsg)}
            aria-describedby={errorMsg ? 'login-error' : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password admin"
            className="w-full bg-heritage-wood border border-heritage-border hover:border-[#543E31] focus:border-heritage-amber focus:ring-2 focus:ring-heritage-amber/30 rounded-xl py-3 pl-10 pr-10 text-xs font-medium text-heritage-cream placeholder:text-heritage-tan/45 focus:outline-none transition-all duration-200 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isLoading}
            aria-pressed={showPassword}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-heritage-tan/70 hover:text-heritage-amber transition-all duration-150 active:scale-90 p-1 cursor-pointer disabled:opacity-50"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        id="credentials-signin-button"
        type="submit"
        disabled={isLoading}
        className="w-full py-3.5 bg-heritage-forest hover:bg-heritage-forest-hover disabled:opacity-60 disabled:cursor-not-allowed text-heritage-cream font-bold rounded-xl shadow-xl border border-heritage-forest/60 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-heritage-forest/25 active:scale-[0.97] flex items-center justify-center gap-2 text-xs cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-heritage-amber" />
            <span>Memverifikasi...</span>
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4 text-heritage-amber" />
            <span>Masuk</span>
          </>
        )}
      </button>
    </form>
  );
};

