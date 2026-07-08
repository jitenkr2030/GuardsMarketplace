import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const providerId = searchParams.get('providerId');
    const category = searchParams.get('category');

    const where: Record<string, unknown> = { isActive: true };
    if (providerId) where.providerId = providerId;
    if (category && category !== 'all') where.category = category;

    const services = await db.service.findMany({
      where,
      include: {
        provider: {
          include: { user: { select: { name: true, avatar: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(services);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch services';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { providerId, title, description, category, subCategory, basePrice, priceUnit, duration } = body;

    const service = await db.service.create({
      data: {
        providerId,
        title,
        description,
        category,
        subCategory,
        basePrice: parseFloat(basePrice),
        priceUnit: priceUnit || 'hourly',
        duration,
      },
    });

    return NextResponse.json(service);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create service';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}