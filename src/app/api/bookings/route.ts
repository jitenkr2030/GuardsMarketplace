import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (userId && role === 'seeker') where.seekerId = userId;
    else if (userId && role === 'provider') where.providerId = userId;
    if (status && status !== 'all') where.status = status;

    const bookings = await db.booking.findMany({
      where,
      include: {
        service: { include: { provider: { include: { user: { select: { name: true, avatar: true } } } } } },
        seeker: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
        provider: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(bookings);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch bookings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { serviceId, seekerId, providerId, startDate, endDate, address, city, notes, totalAmount } = body;

    const service = await db.service.findUnique({ where: { id: serviceId } });
    if (!service) return NextResponse.json({ error: 'Service not found' }, { status: 404 });

    const booking = await db.booking.create({
      data: {
        serviceId,
        seekerId,
        providerId,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        address,
        city,
        notes,
        totalAmount: parseFloat(totalAmount),
      },
    });

    await db.notification.create({
      data: {
        userId: providerId,
        title: 'New Booking Request',
        message: `You have a new booking request for "${service.title}"`,
        type: 'booking',
      },
    });

    return NextResponse.json(booking);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create booking';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}