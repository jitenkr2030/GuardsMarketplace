import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const favorites = await db.favorite.findMany({
      where: { userId },
      include: {
        provider: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
            reviews: { take: 1, select: { rating: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(favorites);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch favorites';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, providerId } = body;

    const existing = await db.favorite.findUnique({
      where: { userId_providerId: { userId, providerId } },
    });

    if (existing) {
      await db.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favorited: false });
    }

    const favorite = await db.favorite.create({ data: { userId, providerId } });
    return NextResponse.json({ favorited: true, favorite });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to toggle favorite';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}