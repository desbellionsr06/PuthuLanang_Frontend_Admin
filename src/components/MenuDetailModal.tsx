'use client';

import React from 'react';
import { MenuItem } from '@/lib/db';
import { useStore } from '@/store/useStore';
import { X, ShieldCheck, Flame, Star, CheckCircle, Clock, ShoppingBag } from 'lucide-react';

interface MenuDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const MenuDetailModal: React.FC<MenuDetailModalProps> = ({ item, onClose }) => {
  const { addToCart } = useStore();

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#241913] border border-[#3F2D23] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header Image Showcase */}
        <div className="relative h-48 w-full bg-heritage-dark overflow-hidden shrink-0">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover brightness-90"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#241913] via-transparent to-black/40" />

          {/* Badge rating & category */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="px-3 py-1 bg-heritage-amber text-heritage-dark font-extrabold text-xs rounded-full shadow-lg flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-heritage-dark" /> {item.rating} ({item.reviewsCount} Ulasan)
            </span>
            <span className="px-3 py-1 bg-heritage-forest text-heritage-cream font-semibold text-xs rounded-full shadow-lg">
              Freshly Steamed
            </span>
          </div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-heritage-dark/80 backdrop-blur-md text-heritage-tan hover:text-white rounded-full border border-[#3F2D23] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div>
            <div className="flex justify-between items-start">
              <h3 className="text-xl font-bold text-heritage-cream">{item.name}</h3>
              <p className="text-xl font-extrabold text-heritage-amber">
                Rp {item.price.toLocaleString('id-ID')}
              </p>
            </div>
            <p className="text-xs text-heritage-amber font-medium mt-1">{item.portionDetails}</p>
            <p className="text-sm text-heritage-tan mt-3 leading-relaxed">{item.description}</p>
          </div>

          {/* Ingredients list */}
          <div className="bg-heritage-dark p-4 rounded-2xl border border-[#3F2D23]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-heritage-amber flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-heritage-amber" /> Komposisi Bahan Resep Otentik 1935
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {item.ingredients.map((ing, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-heritage-cream">
                  <CheckCircle className="w-3.5 h-3.5 text-heritage-forest shrink-0" />
                  <span>{ing}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Allergen & Health standard */}
          <div className="bg-heritage-dark p-4 rounded-2xl border border-[#3F2D23]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-heritage-forest flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-heritage-forest" /> Informasi Alergen & Jaminan Alami
            </h4>
            <ul className="text-xs text-heritage-tan space-y-1 list-disc list-inside">
              {item.allergens.map((alg, idx) => (
                <li key={idx}>{alg}</li>
              ))}
              <li>100% Gula Aren Murni dari Pengrajin Tradisional Trenggalek & Melaka.</li>
              <li>Tanpa pemanis buatan, tanpa pengawet kimiawi, tanpa pewarna sintetis.</li>
            </ul>
          </div>

          <div className="flex items-center gap-2 text-xs text-heritage-tan">
            <Clock className="w-4 h-4 text-heritage-amber" />
            <span>Estimasi Pengukusan Dadakan: {item.preparationTimeMins} Menit saat dipesan</span>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 bg-heritage-dark border-t border-[#3F2D23] flex gap-3">
          <button
            onClick={() => {
              addToCart(item, 1);
              onClose();
            }}
            className="flex-1 py-3 bg-heritage-forest hover:bg-heritage-forest-hover text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Tambah ke Keranjang • Rp {item.price.toLocaleString('id-ID')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
