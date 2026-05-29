import { NextResponse } from 'next/server';

// Stateless JWT — logout is handled client-side by deleting the token.
// This endpoint exists so the client can call it gracefully.
export async function POST() {
  return NextResponse.json({ success: true, message: 'Logged out successfully' });
}
