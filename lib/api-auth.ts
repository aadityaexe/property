import { NextRequest, NextResponse } from 'next/server';
import { extractTokenFromHeader, verifyToken, TokenPayload } from './auth';
import db from './db';
import { hasPermission, type PermissionKey } from './permissions';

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
  // Admin always passes role checks
  const userRole = (result.user.role || '').toUpperCase();
  if (userRole === 'ADMIN') return result;
  
  const allowedRoles = roles.map(r => r.toUpperCase());
  if (!allowedRoles.includes(userRole)) {
    return NextResponse.json(
      { success: false, message: 'Insufficient permissions' },
      { status: 403 }
    );
  }
  return result;
}

/**
 * Like requireRole but also checks RBAC permission.
 * Checks both role membership AND specific permission grants.
 */
export async function requirePermission(
  req: NextRequest,
  roles: string[],
  permission: PermissionKey
): Promise<AuthResult> {
  const result = await requireRole(req, roles);
  if (result instanceof NextResponse) return result;

  // Admin always has all permissions
  const userRole = (result.user.role || '').toUpperCase();
  if (userRole === 'ADMIN') return result;

  // Fetch custom permissions for team members
  const customPerms = await getUserPermissions(result.user.userId);

  if (!hasPermission(result.user.role, customPerms, permission)) {
    return NextResponse.json(
      { success: false, message: 'You do not have permission for this action' },
      { status: 403 }
    );
  }
  return result;
}

/**
 * Fetch custom permission list for a user from the database.
 * Returns null if no custom permissions exist (uses role defaults).
 */
export async function getUserPermissions(userId: string): Promise<string[] | null> {
  try {
    const perm = await db.permission.findUnique({ where: { userId } });
    return perm?.permissions ?? null;
  } catch {
    return null;
  }
}

/** Type guard to check if an AuthResult is authenticated */
export function isAuthenticated(
  result: AuthResult
): result is { user: TokenPayload } {
  return !(result instanceof NextResponse);
}

