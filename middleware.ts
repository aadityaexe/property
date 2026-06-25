import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Extremely basic in-memory store for edge rate limiting (fallback for single instance)
// In a true serverless multi-region deployment, use Upstash Redis here.
const edgeRateLimitMap = new Map<string, { count: number, lastReset: number }>();

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // --- GLOBAL API RATE LIMITING ---
  if (pathname.startsWith('/api')) {
    // 100 requests per 15 minutes globally for APIs (except specific auth routes handled individually)
    if (!pathname.startsWith('/api/v1/auth/')) {
      const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
      const now = Date.now();
      const limit = 100;
      const windowMs = 15 * 60 * 1000; // 15 minutes

      let record = edgeRateLimitMap.get(ip);
      if (!record || (now - record.lastReset > windowMs)) {
        record = { count: 1, lastReset: now };
      } else {
        record.count += 1;
      }
      edgeRateLimitMap.set(ip, record);

      if (record.count > limit) {
        return NextResponse.json(
          { success: false, message: 'Global API rate limit exceeded.' },
          { status: 429, headers: { 'Retry-After': Math.ceil((windowMs - (now - record.lastReset))/1000).toString() } }
        );
      }
    }
  }

  // Only protect dashboard routes below
  if (!pathname.startsWith('/dashboard')) {
    return NextResponse.next();
  }

  // Get token from cookie
  const token = request.cookies.get('token')?.value;

  // If no token, redirect to login
  if (!token) {
    const url = new URL('/auth/login', request.url);
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  try {
    // Decode JWT payload (Base64Url decode)
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) throw new Error('Invalid token format');
    
    // Fix Base64 string for Edge environment and decode
    const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    const role = payload.role as string;

    // Role-based access control logic
    const pathParts = pathname.split('/');
    const dashboardSection = pathParts[2]; // e.g., 'admin', 'agent', etc.

    // Allow access to general dashboard routes for all logged-in users
    if (!dashboardSection || dashboardSection === 'chat' || dashboardSection === 'documents' || dashboardSection === 'verification' || dashboardSection === 'cases') {
      return NextResponse.next();
    }

    // Admin has unrestricted access to ALL dashboard sections
    if (role === 'admin') {
      return NextResponse.next();
    }

    // Strict role-to-section mapping (admin excluded — handled above)
    const roleAccess: Record<string, string[]> = {
      team: ['team'], 
      agent: ['agent'],
      buyer: ['user'],
      seller: ['user'],
      user: ['user'],
      renter: ['user'],
      surveyor: ['surveyor'],
      government: ['government'],
      'govt-partner': ['government'],
      // Case Transfer Hierarchy roles
      LEAD_EXECUTIVE: ['cases'],
      TEAM_LEADER: ['cases'],
      VERIFICATION_EXECUTIVE: ['cases'],
      QUALITY_CHECK: ['cases'],
      AREA_MANAGER: ['cases'],
      STATE_HEAD: ['cases'],
    };

    const allowedSections = roleAccess[role] || [];

    // Check if user's role is allowed for this section or if they hit the base /dashboard route
    if (!dashboardSection || !allowedSections.includes(dashboardSection)) {
      // Determine the canonical redirect path
      const defaultDashMap: Record<string, string> = {
        user: "user",
        buyer: "user",
        seller: "user",
        renter: "user",
        agent: "agent",
        "govt-partner": "government",
        government: "government",
        team: "team",
        admin: "admin",
        surveyor: "surveyor",
        // Case Transfer Hierarchy roles
        LEAD_EXECUTIVE: "cases",
        TEAM_LEADER: "cases",
        VERIFICATION_EXECUTIVE: "cases",
        QUALITY_CHECK: "cases",
        AREA_MANAGER: "cases",
        STATE_HEAD: "cases",
      };
      const defaultDash = defaultDashMap[role] || 'user';
      return NextResponse.redirect(new URL(`/dashboard/${defaultDash}`, request.url));
    }

    return NextResponse.next();
  } catch (error) {
    // If token decoding fails, clear cookie and redirect to login
    const response = NextResponse.redirect(new URL('/auth/login', request.url));
    response.cookies.delete('token');
    return response;
  }
}

// Configure middleware to run on dashboard and API routes
export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
};

