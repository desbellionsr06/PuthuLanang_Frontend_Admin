'use client';

import React, { useState } from 'react';
import { Utensils, Flame, Search, X, Filter, ArrowUpDown } from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState<'default' | 'name' | 'price-asc' | 'price-desc'>('default');
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('id-ID');
  const filteredMenu = menuList.filter((item) =>
    (selectedCategory === 'all' || item.category === selectedCategory) &&
    [item.name, item.description, item.category]
      .some((value) => value?.toLocaleLowerCase('id-ID').includes(normalizedQuery))
  );
  const sortedMenu = [...filteredMenu].sort((a, b) => {
    if (sortOrder === 'name') return a.name.localeCompare(b.name, 'id-ID');
    if (sortOrder === 'price-asc') return a.price - b.price;
    if (sortOrder === 'price-desc') return b.price - a.price;
    return 0;
  });

  return (
    <div className="lg:col-span-7 space-y-4">
      <div className="bg-heritage-card border border-heritage-border rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm sm:text-base font-bold text-heritage-cream flex items-center gap-2">
            <Flame className="w-4 h-4 text-heritage-amber" /> Daftar Menu Aktif
          </h2>
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div role="search" className="relative w-full sm:w-52">
            <Search aria-hidden="true" className="w-4 h-4 text-heritage-tan/70 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Cari menu berdasarkan nama, deskripsi, atau kategori"
              placeholder="Cari menu..."
              className="w-full bg-heritage-wood border border-heritage-border focus:border-heritage-amber focus:ring-2 focus:ring-heritage-amber/25 rounded-xl py-2 pl-9 pr-9 text-xs text-heritage-cream placeholder:text-heritage-tan/50 focus:outline-none"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} aria-label="Hapus pencarian menu" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-tan hover:text-white cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <label className="flex items-center gap-2 w-full sm:w-auto">
            <Filter aria-hidden="true" className="w-4 h-4 text-heritage-tan shrink-0" />
            <span className="sr-only">Filter kategori menu</span>
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              aria-label="Filter kategori menu"
              className="w-full sm:w-auto bg-heritage-wood border border-heritage-border focus:border-heritage-amber focus:ring-2 focus:ring-heritage-amber/25 rounded-xl py-2 px-3 text-xs text-heritage-cream focus:outline-none"
            >
              <option value="all">Semua kategori</option>
              <option value="pusaka">Pusaka 1935</option>
              <option value="paling_laris">Paling Laris</option>
              <option value="paket_campur">Paket Campur</option>
              <option value="besek">Hampers Besek</option>
            </select>
          </label>
          <label className="flex items-center gap-2 w-full sm:w-auto">
            <ArrowUpDown aria-hidden="true" className="w-4 h-4 text-heritage-tan shrink-0" />
            <span className="sr-only">Urutkan menu</span>
            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as typeof sortOrder)}
              aria-label="Urutkan menu"
              className="w-full sm:w-auto bg-heritage-wood border border-heritage-border focus:border-heritage-amber focus:ring-2 focus:ring-heritage-amber/25 rounded-xl py-2 px-3 text-xs text-heritage-cream focus:outline-none"
            >
              <option value="default">Urutan bawaan</option>
              <option value="name">Nama (A–Z)</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
            </select>
          </label>
          </div>
        </div>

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
        ) : filteredMenu.length === 0 ? (
          <div className="text-center py-12 text-heritage-tan text-sm">
            <Utensils className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>{menuList.length === 0 ? 'Belum ada menu di database.' : 'Tidak ada menu yang cocok dengan pencarian.'}</p>
            {menuList.length === 0 && <p className="text-xs mt-1">Tambahkan menu baru menggunakan form di sebelah kiri.</p>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {sortedMenu.map((item) => (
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
