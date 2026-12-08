'use client';

import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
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
    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
      {cards.map(({ title, value, desc, Icon, accent }) => (
        <article
          key={title}
          aria-busy={isLoading}
          className="min-w-0 bg-heritage-card border border-heritage-border hover:border-heritage-amber/50 rounded-2xl p-4 sm:p-5 shadow-xl transition-all duration-200 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-heritage-tan">{title}</span>
            <div aria-hidden="true" className="w-9 h-9 rounded-xl bg-heritage-wood border border-heritage-border flex items-center justify-center">
              <Icon className={`w-4 h-4 ${accent}`} />
            </div>
          </div>
          <div>
            {isLoading ? (
              <Skeleton label={`Memuat ${title}`} className="h-7 w-24 rounded-lg" />
            ) : (
              <p className="text-base sm:text-2xl font-extrabold text-heritage-cream tracking-tight break-words">
                {value}
              </p>
            )}
            <p className="text-[11px] text-heritage-amber font-semibold mt-0.5">{desc}</p>
          </div>
        </article>
      ))}
    </div>
  );
};
