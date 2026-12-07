import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { BACKEND_URL } from '@/lib/config';

interface ExtendedAdminSession {
  user?: {
    name?: string | null;
    email?: string | null;
  };
  role?: string;
  backendJwt?: string;
}

/**
 * GET /api/admin/session-token
 * Mengembalikan JWT Bearer aktif untuk client Admin:
 * 1. Jika sesi NextAuth sudah membawa backendJwt dari login langsung (/api/auth/user-login),
 *    validasi melalui GET /api/auth/me lalu kembalikan token tersebut.
 * 2. Jika login via Google OAuth / kredensial manual, tukar sesi server menjadi JWT manajer
 *    melalui POST /api/auth/manager-token di backend Railway.
 */
export async function GET() {
  const session = (await auth()) as ExtendedAdminSession | null;
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  }

  // 1. Jika sudah ada JWT dari backend login, verifikasi via GET /api/auth/me
  if (session.backendJwt) {
    try {
      const meRes = await fetch(`${BACKEND_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.backendJwt}`,
        },
        cache: 'no-store',
      });
      if (meRes.ok) {
        const meJson = await meRes.json().catch(() => ({}));
        return NextResponse.json({
          jwt_token: session.backendJwt,
          user: meJson.data ?? {
            nama: session.user.name || 'Admin Puthu Lanang',
            no_whatsapp: session.user.email,
            role: session.role || 'owner',
          },
        });
      }
    } catch {
      // Lanjut ke penukaran manager-token di bawah
    }
  }

  // 2. Tukar sesi NextAuth menjadi Bearer JWT melalui /api/auth/manager-token
  const adminSecret =
    process.env.ADMIN_SECRET ||
    process.env.NEXT_PUBLIC_ADMIN_KEY ||
    'puthu-admin-2026';

  const normalizedEmail = session.user.email.trim().toLowerCase();
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const managerEmail = isValidEmail ? normalizedEmail : 'admin@puthulanang.com';

  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/manager-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Key': adminSecret,
      },
      body: JSON.stringify({
        email: managerEmail,
        nama: session.user.name || 'Admin Puthu Lanang',
        role: managerEmail.includes('kasir') ? 'cashier' : 'owner',
      }),
      cache: 'no-store',
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: errJson.message || 'Gagal memperoleh token JWT manajer dari backend.' },
        { status: res.status }
      );
    }

    const json = await res.json();
    return NextResponse.json({
      jwt_token: json.jwt_token,
      user: json.user,
    });
  } catch {
    return NextResponse.json(
      { error: 'Backend tidak dapat dijangkau saat menukar token sesi.' },
      { status: 503 }
    );
  }
}

