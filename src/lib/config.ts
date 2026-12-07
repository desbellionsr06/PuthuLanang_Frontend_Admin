// =============================================================
// config.ts — Konfigurasi koneksi ke Backend (Node.js/Express)
// Default mengarah langsung ke Backend Railway Production dan
// dapat dioverride melalui NEXT_PUBLIC_BACKEND_URL jika perlu.
// =============================================================

export const DEFAULT_BACKEND_URL =
  'https://puthulanangbackend-production.up.railway.app';

export const BACKEND_URL = (
  process.env.NEXT_PUBLIC_BACKEND_URL?.trim() || DEFAULT_BACKEND_URL
).replace(/\/+$/, '');

