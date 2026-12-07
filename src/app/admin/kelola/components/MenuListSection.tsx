'use client';

import React from 'react';
import { Utensils, Flame } from 'lucide-react';
import { MenuItemModel } from '@/types';
import { MenuItemCard } from './MenuItemCard';

interface MenuListSectionProps {
  menuList: MenuItemModel[];
  isLoading: boolean;
  onEditClick: (item: MenuItemModel) => void;
  onDeleteClick: (id: string, name: string) => void;
}

// Section: daftar menu aktif (kartu + foto dari Cloud Storage)
export const MenuListSection: React.FC<MenuListSectionProps> = ({
  menuList,
  isLoading,
  onEditClick,
  onDeleteClick,
}) => {
  return (
    <div className="lg:col-span-7 space-y-4">
      <div className="bg-heritage-card border border-heritage-border rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
        <h2 className="text-sm sm:text-base font-bold text-heritage-cream flex items-center gap-2">
          <Flame className="w-4 h-4 text-heritage-amber" /> Daftar Menu Aktif
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="bg-heritage-wood border border-heritage-border rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="w-full aspect-square skeleton-shimmer" />
                <div className="p-3 space-y-2.5">
                  <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                  <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                  <div className="h-8 w-full rounded-xl skeleton-shimmer mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : menuList.length === 0 ? (
          <div className="text-center py-12 text-heritage-tan text-sm">
            <Utensils className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Belum ada menu di database.</p>
            <p className="text-xs mt-1">Tambahkan menu baru menggunakan form di sebelah kiri.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {menuList.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onEditClick={onEditClick}
                onDeleteClick={onDeleteClick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
