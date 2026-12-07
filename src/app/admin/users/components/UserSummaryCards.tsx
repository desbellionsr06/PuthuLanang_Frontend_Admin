'use client';

import React from 'react';
import { Users, UserCheck, ShoppingBag, Wallet } from 'lucide-react';

interface UserSummaryCardsProps {
  totalAccounts: number;
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  isLoading: boolean;
}

export const UserSummaryCards: React.FC<UserSummaryCardsProps> = ({
  totalAccounts,
  totalCustomers,
  totalOrders,
  totalRevenue,
  isLoading,
}) => {
  const cards = [
    {
      title: 'Total Akun Terdaftar',
      value: isLoading ? '...' : String(totalAccounts),
      desc: 'Seluruh akun di tabel users',
      Icon: Users,
      accent: 'text-heritage-amber',
    },
    {
      title: 'Pelanggan Mobile',
      value: isLoading ? '...' : String(totalCustomers),
      desc: 'Akun ber-role customer',
      Icon: UserCheck,
      accent: 'text-heritage-forest',
    },
    {
      title: 'Pesanan Terhubung',
      value: isLoading ? '...' : String(totalOrders),
      desc: 'Akumulasi order dari user',
      Icon: ShoppingBag,
      accent: 'text-heritage-amber',
    },
    {
      title: 'Total Belanja Valid',
      value: isLoading ? '...' : `Rp ${totalRevenue.toLocaleString('id-ID')}`,
      desc: 'Tidak termasuk pesanan batal',
      Icon: Wallet,
      accent: 'text-emerald-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {cards.map(({ title, value, desc, Icon, accent }) => (
        <div
          key={title}
          className="bg-heritage-card border border-heritage-border hover:border-heritage-amber/50 rounded-2xl p-5 shadow-xl transition-all duration-200 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-heritage-tan">{title}</span>
            <div className="w-9 h-9 rounded-xl bg-heritage-wood border border-heritage-border flex items-center justify-center">
              <Icon className={`w-4 h-4 ${accent}`} />
            </div>
          </div>
          <div>
            {isLoading ? (
              <div className="h-7 w-24 rounded-lg skeleton-shimmer" />
            ) : (
              <p className="text-xl sm:text-2xl font-extrabold text-heritage-cream tracking-tight">
                {value}
              </p>
            )}
            <p className="text-[11px] text-heritage-amber font-semibold mt-0.5">{desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
