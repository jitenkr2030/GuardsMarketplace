import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const city = searchParams.get('city');
    const minRating = searchParams.get('minRating');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const availability = searchParams.get('availability');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    const sort = searchParams.get('sort') || 'rating';

    const where: Record<string, unknown> = {};

    if (category && category !== 'all') {
      where.category = category;
    }
    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }
    if (minRating) {
      where.rating = { gte: parseFloat(minRating) };
    }
    if (availability && availability !== 'all') {
      where.availability = availability;
    }
    if (minPrice || maxPrice) {
      where.hourlyRate = {};
      if (minPrice) (where.hourlyRate as Record<string, unknown>).gte = parseFloat(minPrice);
      if (maxPrice) (where.hourlyRate as Record<string, unknown>).lte = parseFloat(maxPrice);
    }
    if (featured === 'true') {
      where.isFeatured = true;
    }
    if (search) {
      where.OR = [
        { businessName: { contains: search } },
        { bio: { contains: search } },
        { location: { contains: search } },
        { city: { contains: search } },
        { user: { name: { contains: search } } },
      ];
    }

    const orderBy: Record<string, string> = {};
    if (sort === 'rating') orderBy.rating = 'desc';
    else if (sort === 'price_low') orderBy.hourlyRate = 'asc';
    else if (sort === 'price_high') orderBy.hourlyRate = 'desc';
    else if (sort === 'experience') orderBy.experience = 'desc';
    else if (sort === 'newest') orderBy.createdAt = 'desc';
    else orderBy.rating = 'desc';

    const [providers, total] = await Promise.all([
      db.providerProfile.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          services: { where: { isActive: true }, take: 3 },
          reviews: { take: 1, select: { rating: true } },
        },
        orderBy,
        skip: offset,
        take: limit,
      }),
      db.providerProfile.count({ where }),
    ]);

    return NextResponse.json({ providers, total });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch providers';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId, businessName, category, subCategories, bio, experience,
      hourlyRate, location, address, city, state, zipCode,
      skills, certifications, languages, responseTime, workingHours,
      emergencyAvailable
    } = body;

    const profile = await db.providerProfile.create({
      data: {
        userId,
        businessName,
        category,
        subCategories: JSON.stringify(subCategories || []),
        bio,
        experience: parseInt(experience) || 0,
        hourlyRate: parseFloat(hourlyRate) || 0,
        location,
        address,
        city,
        state,
        zipCode,
        skills: JSON.stringify(skills || []),
        certifications: JSON.stringify(certifications || []),
        languages: JSON.stringify(languages || ['English']),
        responseTime,
        workingHours: JSON.stringify(workingHours || {}),
        emergencyAvailable: emergencyAvailable || false,
      },
    });

    return NextResponse.json(profile);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}