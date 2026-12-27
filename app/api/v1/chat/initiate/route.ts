import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const currentUserId = auth.user.userId;

  try {
    const body = await req.json();
    const { targetUserId, targetRole } = body || {};

    let targetUser = null;

    if (targetUserId) {
      targetUser = await db.user.findUnique({ where: { id: targetUserId } });
    } else if (targetRole) {
      const normalizedTargetRole = String(targetRole).trim().toUpperCase();
      targetUser = await db.user.findFirst({ where: { role: normalizedTargetRole as any, status: 'active' } });
    }

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: 'Target user not found' },
        { status: 404 }
      );
    }

    // Direct messaging restriction: Only admins can communicate with users
    // (Users can only communicate with admins, admins can communicate with anyone)
    const isTargetAdmin = String(targetUser.role || '').toUpperCase() === 'ADMIN';
    const isAuthAdmin = String(auth.user.role || '').toUpperCase() === 'ADMIN';
    if (!isAuthAdmin && !isTargetAdmin) {
      return NextResponse.json(
        { success: false, message: 'Direct messaging is restricted to admin communications only.' },
        { status: 403 }
      );
    }

    // Check if conversation already exists
    // The participants field is stored as a JSON string of an array of strings.
    // We fetch all conversations for the current user and find one that has exactly both users.
    const allConversations = await db.chatConversation.findMany({
      where: {
        type: 'direct',
        participants: { contains: currentUserId },
      }
    });

    let existingConversation = null;
    for (const conv of allConversations) {
      try {
        const participants = JSON.parse(conv.participants);
        if (
          participants.includes(currentUserId) &&
          participants.includes(targetUser.id) &&
          participants.length === 2
        ) {
          existingConversation = conv;
          break;
        }
      } catch (e) {
        // Ignore JSON parse errors
      }
    }

    if (existingConversation) {
      return NextResponse.json({ success: true, data: existingConversation });
    }

    // Create a new conversation
    const newConversation = await db.chatConversation.create({
      data: {
        type: 'direct',
        title: null, // Title is null for direct messages usually
        participants: JSON.stringify([currentUserId, targetUser.id]),
      },
    });

    return NextResponse.json({ success: true, data: newConversation }, { status: 201 });
  } catch (error: any) {
    console.error('Initiate Chat Error:', error);
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
