import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, rating, review } = body;

    const updateData: Record<string, unknown> = {};
    if (status) {
      updateData.status = status;
      if (status === 'confirmed') {
        updateData.paymentStatus = 'paid';
      }
    }
    if (rating !== undefined) updateData.rating = parseFloat(rating);
    if (review) updateData.review = review;

    const booking = await db.booking.update({
      where: { id },
      data: updateData,
    });

    if (status === 'completed') {
      const providerProfile = await db.providerProfile.findUnique({
        where: { userId: booking.providerId },
      });
      if (providerProfile) {
        await db.providerProfile.update({
          where: { userId: booking.providerId },
          data: {
            completedJobs: { increment: 1 },
          },
        });
      }
    }

    return NextResponse.json(booking);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update booking';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.booking.update({
      where: { id },
      data: { status: 'cancelled' },
    });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to cancel booking';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}