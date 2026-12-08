'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Flame, LayoutDashboard, Users, Utensils, Bot, Sparkles, LogOut, UserCheck, Menu, X } from 'lucide-react';

export interface AdminSidebarNavbarProps {
  onOpenAiModal: () => void;
  onOpenProfileModal: () => void;
  onLogout: () => void;
  adminUsername: string;
}

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/admin/users', label: 'Pelanggan', Icon: Users },
  { href: '/admin/ai-verification', label: 'Verifikasi AI', Icon: Sparkles },
  { href: '/admin/kelola', label: 'Kelola Menu', Icon: Utensils },
] as const;

export const AdminSidebarNavbar: React.FC<AdminSidebarNavbarProps> = ({
  onOpenAiModal,
  onOpenProfileModal,
  onLogout,
  adminUsername
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Tab aktif ditentukan dari URL (routing berbasis folder app/admin/*)
  const pathname = usePathname();

  const handleAiModalClick = () => {
    onOpenAiModal();
    setIsMobileMenuOpen(false);
  };

  const handleProfileModalClick = () => {
    onOpenProfileModal();
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="bg-heritage-card border-b border-heritage-border sticky top-0 z-40 shadow-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        
        {/* Brand Logo & Title */}
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none min-w-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-heritage-forest border border-heritage-forest/50 flex items-center justify-center text-heritage-amber shadow-md group-hover:scale-105 transition-transform shrink-0">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-heritage-amber" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-wide text-heritage-cream group-hover:text-heritage-amber transition-colors truncate">
                Puthu Lanang Admin
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 bg-heritage-amber/20 border border-heritage-amber/40 text-heritage-amber text-[10px] font-extrabold rounded-md uppercase shrink-0">
                PEMANTAU
              </span>
            </div>
            <p className="text-[10px] text-heritage-tan truncate">Management System • Celaket Malang</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5 bg-heritage-wood p-1.5 rounded-2xl border border-heritage-border shrink-0">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`group px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ease-out flex items-center gap-1.5 active:scale-[0.97] ${
                  isActive
                    ? 'bg-heritage-forest text-white shadow-lg shadow-heritage-forest/25 border border-[#4CAF50]/30'
                    : 'text-heritage-tan hover:text-heritage-cream hover:bg-heritage-card hover:-translate-y-0.5'
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-105' : 'group-hover:scale-110'}`} />
                <span>{label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleAiModalClick}
            className="px-4 py-2 rounded-xl text-xs font-bold text-heritage-amber hover:bg-heritage-amber/15 border border-heritage-amber/30 hover:border-heritage-amber/60 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97] flex items-center gap-1.5 cursor-pointer"
          >
            <Bot className="w-4 h-4 text-heritage-amber" />
            <span>Rencana Fitur AI</span>
          </button>
        </nav>

        {/* Right Desktop Actions & Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-heritage-wood border border-heritage-border hover:border-heritage-amber/40 px-2 sm:px-2.5 py-1.5 rounded-xl transition-colors">
            <button
              type="button"
              onClick={handleProfileModalClick}
              className="flex items-center gap-2 text-left hover:text-heritage-amber transition-colors cursor-pointer px-1"
              title="Profil & Keamanan Akun Admin"
            >
              <UserCheck className="w-4 h-4 text-heritage-forest shrink-0" />
              <span className="hidden sm:inline text-xs font-bold text-heritage-cream hover:text-heritage-amber max-w-[130px] truncate transition-colors">
                {adminUsername}
              </span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="text-heritage-tan hover:text-red-400 p-1 rounded-lg transition-all duration-200 active:scale-90 cursor-pointer"
              title="Keluar Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile/Tablet Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="admin-mobile-navigation"
            aria-label={isMobileMenuOpen ? 'Tutup navigasi admin' : 'Buka navigasi admin'}
            className="lg:hidden p-2 bg-heritage-wood border border-heritage-border text-heritage-cream rounded-xl hover:border-heritage-amber transition-all duration-200 active:scale-[0.97] cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Responsive Mobile/Tablet Drawer */}
      {isMobileMenuOpen && (
        <nav id="admin-mobile-navigation" aria-label="Navigasi admin mobile" onKeyDown={(event) => { if (event.key === 'Escape') setIsMobileMenuOpen(false); }} className="lg:hidden bg-heritage-wood border-t border-heritage-border px-4 py-4 space-y-3 animate-fadeIn">
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsMobileMenuOpen(false)}
                aria-current={pathname.startsWith(href) ? 'page' : undefined}
                className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-[0.98] flex items-center gap-2 ${
                  pathname.startsWith(href)
                    ? 'bg-heritage-forest text-white shadow-md shadow-heritage-forest/20'
                    : 'text-heritage-tan bg-heritage-card hover:text-heritage-cream hover:border-heritage-amber/40 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            ))}

            <button
              type="button"
              onClick={handleProfileModalClick}
              className="w-full px-4 py-2.5 rounded-xl text-xs font-bold text-heritage-cream bg-heritage-card hover:border-heritage-amber/40 border border-heritage-border transition-all duration-200 active:scale-[0.98] flex items-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-heritage-forest" />
              <span>Profil &amp; Keamanan Akun ({adminUsername})</span>
            </button>

            <button
              type="button"
              onClick={handleAiModalClick}
              className="w-full px-4 py-2.5 rounded-xl text-xs font-bold text-heritage-amber bg-heritage-card hover:bg-heritage-amber/15 border border-heritage-amber/30 transition-all duration-200 active:scale-[0.98] flex items-center gap-2 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-heritage-amber" />
              <span>Rencana Fitur AI</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
