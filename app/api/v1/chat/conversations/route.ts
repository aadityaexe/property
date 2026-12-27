import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { rateLimit } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const userId = auth.user.userId;

  // Find all conversations where this user is a participant (DB engine level filter)
  const allConversations = await db.chatConversation.findMany({
    where: {
      participants: { contains: userId },
    },
    orderBy: { updatedAt: 'desc' },
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  // Filter conversations where userId is in the participants JSON array (safety check against substring matches)
  const conversations = allConversations.filter((conv) => {
    try {
      const participants: string[] = JSON.parse(conv.participants);
      return participants.includes(userId);
    } catch {
      return false;
    }
  });

  // Gather all unique participant IDs
  const allParticipantIds = Array.from(
    new Set(
      conversations.flatMap((conv) => {
        try {
          return JSON.parse(conv.participants) as string[];
        } catch {
          return [];
        }
      })
    )
  );

  // Fetch users details
  const users = await db.user.findMany({
    where: { id: { in: allParticipantIds } },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      profile: {
        select: {
          avatarUrl: true,
        },
      },
    },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  // Enrich conversations with titles and participant details
  const enrichedConversations = conversations.map((conv) => {
    let title = conv.title;
    let participantsList: string[] = [];
    try {
      participantsList = JSON.parse(conv.participants);
    } catch {}

    if (conv.type === 'direct' && !title) {
      const otherId = participantsList.find((id) => id !== userId);
      const otherUser = otherId ? userMap.get(otherId) : null;
      if (otherUser) {
        title = `${otherUser.firstName || ''} ${otherUser.lastName || ''}`.trim() || otherUser.email;
      }
    }

    return {
      ...conv,
      title: title || 'Direct Message',
      participantDetails: participantsList
        .map((id) => {
          const u = userMap.get(id);
          return u
            ? {
                id: u.id,
                name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
                avatar: u.profile?.avatarUrl || null,
              }
            : null;
        })
        .filter(Boolean),
    };
  });

  return NextResponse.json({ success: true, data: enrichedConversations });
}

export async function POST(req: NextRequest) {
  const rl = await rateLimit(req, 20, 15 * 60 * 1000, 'chat-conversations-post');
  if (!rl.success) {
    return NextResponse.json(
      { success: false, message: 'Too many conversation creation attempts. Please try again later.' },
      { status: 429, headers: rl.headers }
    );
  }

  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { type, title, participantIds } = body || {};

  if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
    return NextResponse.json(
      { success: false, message: 'participantIds array is required' },
      { status: 400 }
    );
  }

  // Direct messaging restriction: Only admins can communicate with users
  if ((auth.user.role || '').toUpperCase() !== 'ADMIN') {
    // If the creator is not an admin, they can only invite admins
    const targetUsers = await db.user.findMany({
      where: { id: { in: participantIds } },
      select: { role: true },
    });
    
    const hasNonAdminTarget = targetUsers.some(u => (u.role as string) !== 'ADMIN' && (u.role as string) !== 'admin');
    if (hasNonAdminTarget || targetUsers.length !== participantIds.length) {
      return NextResponse.json(
        { success: false, message: 'Direct messaging is restricted to admin communications only.' },
        { status: 403 }
      );
    }
  }

  // Always include the creator
  const participants = Array.from(new Set([auth.user.userId, ...participantIds]));

  const conversation = await db.chatConversation.create({
    data: {
      type: type || 'direct',
      title: title || null,
      participants: JSON.stringify(participants),
    },
  });

  return NextResponse.json({ success: true, data: conversation }, { status: 201 });
}
