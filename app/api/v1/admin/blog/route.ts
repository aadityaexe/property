import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const posts = await db.blogPost.findMany({
      orderBy: { date: 'desc' },
      include: { author: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
    return NextResponse.json({ success: true, data: posts });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { title, slug, excerpt, content, category, imageUrl, date } = body || {};
    if (!title || !slug || !excerpt || !category) {
      return NextResponse.json({ success: false, error: 'Title, slug, excerpt and category are required' }, { status: 400 });
    }
    const post = await db.blogPost.create({
      data: { 
        title, slug, excerpt, content: content || '', category, imageUrl: imageUrl || null,
        authorId: auth.user.userId,
        date: date ? new Date(date) : new Date(),
      },
      include: { author: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
    return NextResponse.json({ success: true, data: post });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ success: false, error: 'A post with this slug already exists' }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { id, title, slug, content, category, imageUrl, date, authorId } = body || {};
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
    }
    const updateData: Record<string, any> = {};
    if (title !== undefined) updateData.title = title;
    if (slug !== undefined) updateData.slug = slug;
    if (content !== undefined) updateData.content = content;
    if (category !== undefined) updateData.category = category;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (date !== undefined) updateData.date = new Date(date);
    if (authorId !== undefined) updateData.authorId = authorId;
    
    const post = await db.blogPost.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json({ success: true, data: post });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });

    await db.blogPost.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
