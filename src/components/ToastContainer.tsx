'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full px-4 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-2xl border backdrop-blur-md transition-all duration-300 animate-toast-in ${
            toast.type === 'success'
              ? 'bg-[#241913]/95 border-heritage-forest text-heritage-cream shadow-heritage-forest/20'
              : toast.type === 'warning'
              ? 'bg-[#241913]/95 border-heritage-amber text-heritage-cream shadow-heritage-amber/20'
              : 'bg-[#241913]/95 border-[#3F2D23] text-heritage-tan'
          }`}
        >
          <div className="flex items-center gap-3">
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-heritage-forest shrink-0" />}
            {toast.type === 'warning' && <AlertCircle className="w-5 h-5 text-heritage-amber shrink-0" />}
            {toast.type === 'info' && <Info className="w-5 h-5 text-heritage-amber shrink-0" />}
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-heritage-tan hover:text-heritage-cream p-1 rounded-lg transition-all duration-150 active:scale-90 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
