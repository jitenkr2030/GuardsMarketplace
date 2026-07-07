import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId1 = searchParams.get('user1');
    const userId2 = searchParams.get('user2');

    if (!userId1 || !userId2) {
      const userId = searchParams.get('userId');
      if (!userId) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

      const conversations = await db.message.groupBy({
        by: ['senderId', 'receiverId'],
        where: {
          OR: [{ senderId: userId }, { receiverId: userId }],
        },
        _max: { createdAt: true },
        _count: { id: true },
        orderBy: { _max: { createdAt: 'desc' } },
      });

      const enriched = await Promise.all(
        conversations.map(async (conv) => {
          const otherId = conv.senderId === userId ? conv.receiverId : conv.senderId;
          const otherUser = await db.user.findUnique({
            where: { id: otherId },
            select: { id: true, name: true, avatar: true },
          });
          const lastMessage = await db.message.findFirst({
            where: {
              OR: [
                { senderId: userId, receiverId: otherId },
                { senderId: otherId, receiverId: userId },
              ],
            },
            orderBy: { createdAt: 'desc' },
          });
          const unreadCount = await db.message.count({
            where: { senderId: otherId, receiverId: userId, isRead: false },
          });
          return {
            otherUser,
            lastMessage,
            unreadCount,
          };
        })
      );

      return NextResponse.json(enriched);
    }

    const messages = await db.message.findMany({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    await db.message.updateMany({
      where: { senderId: userId2, receiverId: userId1, isRead: false },
      data: { isRead: true },
    });

    return NextResponse.json(messages);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch messages';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { senderId, receiverId, bookingId, content } = body;

    const message = await db.message.create({
      data: { senderId, receiverId, bookingId, content },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
      },
    });

    await db.notification.create({
      data: {
        userId: receiverId,
        title: 'New Message',
        message: `${message.sender.name}: ${content.substring(0, 50)}`,
        type: 'message',
      },
    });

    return NextResponse.json(message);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send message';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}