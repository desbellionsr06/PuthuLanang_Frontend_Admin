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
    <header className="bg-[#2A1D16] border-b border-[#3E2C22] sticky top-0 z-40 shadow-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        
        {/* Brand Logo & Title */}
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none min-w-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#2E7D32] border border-[#2E7D32]/50 flex items-center justify-center text-[#D49B42] shadow-md group-hover:scale-105 transition-transform shrink-0">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-[#D49B42]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-wide text-[#F8F4EC] group-hover:text-[#D49B42] transition-colors truncate">
                Puthu Lanang Admin
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 bg-[#D49B42]/20 border border-[#D49B42]/40 text-[#D49B42] text-[10px] font-extrabold rounded-md uppercase shrink-0">
                PEMANTAU
              </span>
            </div>
            <p className="text-[10px] text-[#C5B8A8] truncate">Management System • Celaket Malang</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5 bg-[#1E1510] p-1.5 rounded-2xl border border-[#3E2C22] shrink-0">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`group px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ease-out flex items-center gap-1.5 active:scale-[0.97] ${
                  isActive
                    ? 'bg-[#2E7D32] text-white shadow-lg shadow-[#2E7D32]/25 border border-[#4CAF50]/30'
                    : 'text-[#C5B8A8] hover:text-[#F8F4EC] hover:bg-[#2A1D16] hover:-translate-y-0.5'
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-105' : 'group-hover:scale-110'}`} />
                <span>{label}</span>
              </Link>
            );
          })}

          <button
            onClick={handleAiModalClick}
            className="px-4 py-2 rounded-xl text-xs font-bold text-[#D49B42] hover:bg-[#D49B42]/15 border border-[#D49B42]/30 hover:border-[#D49B42]/60 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97] flex items-center gap-1.5 cursor-pointer"
          >
            <Bot className="w-4 h-4 text-[#D49B42]" />
            <span>Rencana Fitur AI</span>
          </button>
        </nav>

        {/* Right Desktop Actions & Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-[#1E1510] border border-[#3E2C22] hover:border-[#D49B42]/40 px-2 sm:px-2.5 py-1.5 rounded-xl transition-colors">
            <button
              type="button"
              onClick={handleProfileModalClick}
              className="flex items-center gap-2 text-left hover:text-[#D49B42] transition-colors cursor-pointer px-1"
              title="Profil & Keamanan Akun Admin"
            >
              <UserCheck className="w-4 h-4 text-[#2E7D32] shrink-0" />
              <span className="hidden sm:inline text-xs font-bold text-[#F8F4EC] hover:text-[#D49B42] max-w-[130px] truncate transition-colors">
                {adminUsername}
              </span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="text-[#C5B8A8] hover:text-red-400 p-1 rounded-lg transition-all duration-200 active:scale-90 cursor-pointer"
              title="Keluar Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile/Tablet Menu Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 bg-[#1E1510] border border-[#3E2C22] text-[#F8F4EC] rounded-xl hover:border-[#D49B42] transition-all duration-200 active:scale-[0.97] cursor-pointer"
            aria-label="Toggle Mobile Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Responsive Mobile/Tablet Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#1E1510] border-t border-[#3E2C22] px-4 py-4 space-y-3 animate-fadeIn">
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-[0.98] flex items-center gap-2 ${
                  pathname.startsWith(href)
                    ? 'bg-[#2E7D32] text-white shadow-md shadow-[#2E7D32]/20'
                    : 'text-[#C5B8A8] bg-[#2A1D16] hover:text-[#F8F4EC] hover:border-[#D49B42]/40 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            ))}

            <button
              type="button"
              onClick={handleProfileModalClick}
              className="w-full px-4 py-2.5 rounded-xl text-xs font-bold text-[#F8F4EC] bg-[#2A1D16] hover:border-[#D49B42]/40 border border-[#3E2C22] transition-all duration-200 active:scale-[0.98] flex items-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#2E7D32]" />
              <span>Profil &amp; Keamanan Akun ({adminUsername})</span>
            </button>

            <button
              onClick={handleAiModalClick}
              className="w-full px-4 py-2.5 rounded-xl text-xs font-bold text-[#D49B42] bg-[#2A1D16] hover:bg-[#D49B42]/15 border border-[#D49B42]/30 transition-all duration-200 active:scale-[0.98] flex items-center gap-2 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-[#D49B42]" />
              <span>Rencana Fitur AI</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
