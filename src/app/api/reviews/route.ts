import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const providerId = searchParams.get('providerId');

    if (!providerId) {
      return NextResponse.json({ error: 'Provider ID required' }, { status: 400 });
    }

    const reviews = await db.review.findMany({
      where: { providerId },
      include: {
        reviewer: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(reviews);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch reviews';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { providerId, reviewerId, bookingId, rating, comment } = body;

    const existingReview = await db.review.findFirst({
      where: { reviewerId, providerId, bookingId },
    });
    if (existingReview) {
      return NextResponse.json({ error: 'You have already reviewed this booking' }, { status: 400 });
    }

    const review = await db.review.create({
      data: {
        providerId,
        reviewerId,
        bookingId,
        rating: parseFloat(rating),
        comment,
      },
    });

    const allReviews = await db.review.findMany({ where: { providerId } });
    const avgRating = allReviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / allReviews.length;

    await db.providerProfile.update({
      where: { id: providerId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length,
      },
    });

    if (bookingId) {
      await db.booking.update({
        where: { id: bookingId },
        data: { rating: parseFloat(rating), review: comment },
      });
    }

    return NextResponse.json(review);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create review';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}