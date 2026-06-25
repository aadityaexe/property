import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (slug) {
      const post = await db.blogPost.findUnique({ where: { slug } });
      if (!post) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: post });
    }

    const posts = await db.blogPost.findMany({
      orderBy: { date: 'desc' },
    });
    return NextResponse.json({ success: true, data: posts });
  } catch (error: any) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
