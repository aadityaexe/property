import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { ROLE_ACCESS, DEFAULT_DASH_MAP } from '@/lib/roles';
import { rateLimit } from '@/lib/rate-limit';

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // --- GLOBAL API RATE LIMITING ---
  if (pathname.startsWith('/api')) {
    const isSessionReadOrLogout =
      pathname === '/api/v1/auth/me' || pathname === '/api/v1/auth/logout';
    if (!isSessionReadOrLogout) {
      const windowMs = 15 * 60 * 1000; // 15 minutes
      // Tighter cap on sensitive auth mutation routes (login, OTP, register, reset)
      const maxRequests = pathname.startsWith('/api/v1/auth/') ? 60 : 300;
      const rlResult = await rateLimit(request, maxRequests, windowMs);
      if (!rlResult.success) {
        return applySecurityHeaders(NextResponse.json(
          { success: false, message: 'Global API rate limit exceeded.' },
          { status: 429, headers: rlResult.headers }
        ));
      }
    }
  }

  // Only protect dashboard routes below
  if (!pathname.toLowerCase().startsWith('/dashboard')) {
    return applySecurityHeaders(NextResponse.next());
  }

  // Enforce lowercase paths for all dashboard routes to prevent Linux filesystem 404s on cloud platforms like Vercel
  if (pathname !== pathname.toLowerCase()) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return applySecurityHeaders(NextResponse.redirect(url));
  }

  // Get token from cookie
  const token = request.cookies.get('token')?.value;

  // If no token, redirect to login
  if (!token) {
    const url = new URL('/auth/login', request.url);
    url.searchParams.set('callbackUrl', pathname);
    return applySecurityHeaders(NextResponse.redirect(url));
  }

  try {
    // Verify JWT payload securely with jose
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('FATAL: JWT_SECRET environment variable is missing.');
      const response = NextResponse.redirect(new URL('/auth/login', request.url));
      response.cookies.delete('token');
      return applySecurityHeaders(response);
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ['HS512'] }
    );
    const role = (payload.role as string || '').trim();

    // Role-based access control logic
    const pathParts = pathname.split('/');
    const dashboardSection = pathParts[2]; // e.g., 'admin', 'agent', etc.

    // Allow access to general dashboard routes for all logged-in users
    if (!dashboardSection || dashboardSection === 'chat' || dashboardSection === 'documents' || dashboardSection === 'verification') {
      return applySecurityHeaders(NextResponse.next());
    }

    // Admin has unrestricted access to ALL dashboard sections
    const normalizedRole = role.toUpperCase();
    if (normalizedRole === 'ADMIN') {
      return applySecurityHeaders(NextResponse.next());
    }

    const allowedSections = ROLE_ACCESS[role] || ROLE_ACCESS[normalizedRole] || ROLE_ACCESS[role.toLowerCase()] || [];

    // Check if user's role is allowed for this section or if they hit the base /dashboard route
    if (!dashboardSection || !allowedSections.includes(dashboardSection)) {
      // Determine the canonical redirect path
      const defaultDash = (DEFAULT_DASH_MAP[role] || DEFAULT_DASH_MAP[normalizedRole] || DEFAULT_DASH_MAP[role.toLowerCase()] || 'user').toLowerCase();
      return applySecurityHeaders(NextResponse.redirect(new URL(`/dashboard/${defaultDash}`, request.url)));
    }

    return applySecurityHeaders(NextResponse.next());
  } catch (error) {
    // If token decoding fails, clear cookie and redirect to login
    const response = NextResponse.redirect(new URL('/auth/login', request.url));
    response.cookies.delete('token');
    return applySecurityHeaders(response);
  }
}

// Configure middleware to run on dashboard and API routes
export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
};

