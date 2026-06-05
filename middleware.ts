import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Only protect dashboard routes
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
    if (!dashboardSection || dashboardSection === 'chat' || dashboardSection === 'documents' || dashboardSection === 'verification') {
      return NextResponse.next();
    }

    // Admin has unrestricted access to ALL dashboard sections
    if (role === 'admin') {
      return NextResponse.next();
    }

    // Strict role-to-section mapping (admin excluded — handled above)
    const roleAccess: Record<string, string[]> = {
      team: ['admin'], // team defaults to admin now since CRM is removed
      agent: ['agent'],
      buyer: ['buyer', 'user'],
      seller: ['seller', 'user'],
      user: ['user'],
      renter: ['user'],
      surveyor: ['surveyor'],
      government: ['government', 'govt-services'],
      'govt-partner': ['government', 'govt-services'],
    };

    const allowedSections = roleAccess[role] || [];

    // Check if user's role is allowed for this section or if they hit the base /dashboard route
    if (!dashboardSection || !allowedSections.includes(dashboardSection)) {
      // Determine the canonical redirect path
      const defaultDash = role === 'admin' ? 'admin' : role === 'team' ? 'admin' : role === 'user' || role === 'buyer' || role === 'seller' || role === 'renter' ? 'user' : role;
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

// Configure middleware to only run on dashboard routes
export const config = {
  matcher: ['/dashboard/:path*'],
};

