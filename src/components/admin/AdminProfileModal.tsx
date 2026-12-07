'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  UserCheck,
  ShieldCheck,
  KeyRound,
  Save,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Calendar,
} from 'lucide-react';
import {
  BackendAuthProfile,
  fetchAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from '@/lib/adminApi';
import { useStore } from '@/store/useStore';

interface AdminProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdated?: (profile: BackendAuthProfile) => void;
}

export const AdminProfileModal: React.FC<AdminProfileModalProps> = ({
  isOpen,
  onClose,
  onProfileUpdated,
}) => {
  const addToast = useStore((s) => s.addToast);

  const [profile, setProfile] = useState<BackendAuthProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form Profil (PATCH /api/auth/profile)
  const [namaInput, setNamaInput] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Form Ubah Password (PATCH /api/auth/change-password)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    const loadProfile = async () => {
      setIsLoading(true);
      setLoadError(null);
      setProfileFeedback(null);
      setPasswordFeedback(null);
      try {
        const data = await fetchAdminProfile();
        if (!active) return;
        setProfile(data);
        setNamaInput(data.nama);
        onProfileUpdated?.(data);
      } catch (err: unknown) {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Gagal memuat profil akun admin.';
        setLoadError(message);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [isOpen, onProfileUpdated]);

  if (!isOpen) return null;

  const handleUpdateProfile = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileFeedback(null);

    const cleanName = namaInput.trim();
    if (cleanName.length < 2) {
      setProfileFeedback({
        type: 'error',
        text: 'Nama lengkap minimal 2 karakter.',
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await updateAdminProfile(cleanName);
      setProfile(res.user);
      setNamaInput(res.user.nama);
      onProfileUpdated?.(res.user);
      setProfileFeedback({ type: 'success', text: res.message });
      addToast(res.message, 'success');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Gagal memperbarui profil.';
      setProfileFeedback({ type: 'error', text: message });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Password saat ini wajib diisi.',
      });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'Password baru minimal 6 karakter.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Konfirmasi password baru tidak cocok.',
      });
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Password baru tidak boleh sama dengan password saat ini.',
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({ type: 'success', text: res.message });
      addToast(res.message, 'success');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Gagal mengubah password.';
      setPasswordFeedback({ type: 'error', text: message });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const formattedCreatedAt = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '-';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-heritage-card border border-heritage-border rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="p-5 bg-heritage-wood border-b border-heritage-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-heritage-forest/20 border border-heritage-forest/50 flex items-center justify-center text-heritage-amber">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-heritage-cream">
                Profil &amp; Keamanan Akun Admin
              </h2>
              <p className="text-[11px] text-heritage-tan">
                Terhubung langsung ke backend Railway (Bearer JWT)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil admin"
            className="p-2 rounded-xl bg-heritage-card border border-heritage-border text-heritage-tan hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loadError && (
            <div
              role="alert"
              className="p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-xs text-red-200 flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
              <span>{loadError}</span>
            </div>
          )}

          {/* Ringkasan Identitas dari GET /api/auth/me */}
          <div className="p-4 rounded-2xl bg-heritage-wood border border-heritage-border space-y-2.5">
            {isLoading ? (
              <div className="space-y-2">
                <div className="h-4 w-40 rounded skeleton-shimmer" />
                <div className="h-3 w-56 rounded skeleton-shimmer" />
                <div className="h-3 w-32 rounded skeleton-shimmer" />
              </div>
            ) : profile ? (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-heritage-amber">
                      ID #{profile.id}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-heritage-amber/20 border border-heritage-amber/40 text-heritage-amber">
                      {profile.role}
                    </span>
                  </div>
                  {profile.is_verified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                      <ShieldCheck className="w-3.5 h-3.5 text-heritage-forest" />
                      Terverifikasi
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-heritage-tan pt-1">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-heritage-forest shrink-0" />
                    <span className="truncate">{profile.no_whatsapp}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-heritage-amber shrink-0" />
                    <span>Terdaftar: {formattedCreatedAt}</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-heritage-tan">
                Data profil belum tersedia.
              </p>
            )}
          </div>

          {/* Form 1: Ubah Nama Profil (PATCH /api/auth/profile) */}
          <form
            onSubmit={handleUpdateProfile}
            className="p-4 rounded-2xl bg-heritage-wood border border-heritage-border space-y-3"
          >
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4 text-heritage-amber" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-heritage-cream">
                Perbarui Nama Tampilan
              </h3>
            </div>

            {profileFeedback && (
              <div
                className={`p-2.5 rounded-xl text-xs flex items-center gap-2 border ${
                  profileFeedback.type === 'success'
                    ? 'bg-heritage-forest/20 border-heritage-forest/50 text-emerald-200'
                    : 'bg-red-900/30 border-red-700/50 text-red-200'
                }`}
              >
                {profileFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{profileFeedback.text}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-profile-name"
                className="block text-[11px] font-bold text-heritage-tan"
              >
                Nama Lengkap Admin
              </label>
              <input
                id="admin-profile-name"
                type="text"
                value={namaInput}
                onChange={(e) => setNamaInput(e.target.value)}
                disabled={isLoading || isSavingProfile}
                placeholder="Nama admin pengelola"
                className="w-full bg-heritage-card border border-heritage-border focus:border-heritage-amber rounded-xl py-2.5 px-3 text-xs text-heritage-cream placeholder:text-heritage-tan/50 focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || isSavingProfile}
              className="w-full py-2.5 bg-heritage-forest hover:bg-heritage-forest-hover disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSavingProfile ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyimpan Profil...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan Profil</span>
                </>
              )}
            </button>
          </form>

          {/* Form 2: Ubah Password (PATCH /api/auth/change-password) */}
          <form
            onSubmit={handleChangePassword}
            className="p-4 rounded-2xl bg-heritage-wood border border-heritage-border space-y-3"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-heritage-amber" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-heritage-cream">
                Ubah Password Akun
              </h3>
            </div>

            {passwordFeedback && (
              <div
                className={`p-2.5 rounded-xl text-xs flex items-center gap-2 border ${
                  passwordFeedback.type === 'success'
                    ? 'bg-heritage-forest/20 border-heritage-forest/50 text-emerald-200'
                    : 'bg-red-900/30 border-red-700/50 text-red-200'
                }`}
              >
                {passwordFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{passwordFeedback.text}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-current-password"
                className="block text-[11px] font-bold text-heritage-tan"
              >
                Password Saat Ini
              </label>
              <div className="relative">
                <input
                  id="admin-current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={isChangingPassword}
                  placeholder="Masukkan password saat ini"
                  className="w-full bg-heritage-card border border-heritage-border focus:border-heritage-amber rounded-xl py-2.5 pl-3 pr-9 text-xs text-heritage-cream placeholder:text-heritage-tan/50 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-tan hover:text-heritage-amber p-1 cursor-pointer"
                  aria-label="Toggle password saat ini"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-new-password"
                  className="block text-[11px] font-bold text-heritage-tan"
                >
                  Password Baru (Min. 6)
                </label>
                <div className="relative">
                  <input
                    id="admin-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={isChangingPassword}
                    placeholder="Minimal 6 karakter"
                    className="w-full bg-heritage-card border border-heritage-border focus:border-heritage-amber rounded-xl py-2.5 pl-3 pr-9 text-xs text-heritage-cream placeholder:text-heritage-tan/50 focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-tan hover:text-heritage-amber p-1 cursor-pointer"
                    aria-label="Toggle password baru"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-[11px] font-bold text-heritage-tan"
                >
                  Konfirmasi Password Baru
                </label>
                <input
                  id="admin-confirm-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isChangingPassword}
                  placeholder="Ulangi password baru"
                  className="w-full bg-heritage-card border border-heritage-border focus:border-heritage-amber rounded-xl py-2.5 px-3 text-xs text-heritage-cream placeholder:text-heritage-tan/50 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="w-full py-2.5 bg-heritage-amber hover:bg-[#e3ab52] disabled:opacity-60 text-heritage-wood text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isChangingPassword ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Memperbarui Password...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Ubah Password</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
