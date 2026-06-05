import { NextRequest, NextResponse } from 'next/server';
import { extractTokenFromHeader, verifyToken, TokenPayload } from './auth';

export type AuthResult = { user: TokenPayload } | NextResponse;

/**
 * Extracts and verifies the JWT from the Authorization header.
 * Returns { user } on success, or a 401 NextResponse on failure.
 */
export async function requireAuth(req: NextRequest): Promise<AuthResult> {
  let token = extractTokenFromHeader(req.headers.get('authorization'));
  if (!token) {
    token = req.cookies.get('token')?.value || null;
  }
  
  if (!token) {
    return NextResponse.json(
      { success: false, message: 'Authentication required' },
      { status: 401 }
    );
  }
  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json(
      { success: false, message: 'Invalid or expired token' },
      { status: 401 }
    );
  }
  return { user: payload };
}

/**
 * Like requireAuth but also checks the user has one of the required roles.
 * Returns a 403 NextResponse if the role is insufficient.
 */
export async function requireRole(
  req: NextRequest,
  roles: string[]
): Promise<AuthResult> {
  const result = await requireAuth(req);
  if (result instanceof NextResponse) return result;
  if (!roles.includes(result.user.role)) {
    return NextResponse.json(
      { success: false, message: 'Insufficient permissions' },
      { status: 403 }
    );
  }
  return result;
}

/** Type guard to check if an AuthResult is authenticated */
export function isAuthenticated(
  result: AuthResult
): result is { user: TokenPayload } {
  return !(result instanceof NextResponse);
}
