import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const profile = await db.providerProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
        services: { where: { isActive: true } },
        reviews: {
          include: {
            reviewer: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch provider';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const profile = await db.providerProfile.update({
      where: { id },
      data: {
        ...body,
        subCategories: body.subCategories ? JSON.stringify(body.subCategories) : undefined,
        skills: body.skills ? JSON.stringify(body.skills) : undefined,
        certifications: body.certifications ? JSON.stringify(body.certifications) : undefined,
        languages: body.languages ? JSON.stringify(body.languages) : undefined,
        workingHours: body.workingHours ? JSON.stringify(body.workingHours) : undefined,
      },
    });

    return NextResponse.json(profile);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}