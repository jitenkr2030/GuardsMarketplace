import { Server } from 'socket.io';

const io = new Server({
  cors: { origin: '*' },
});

io.on('connection', (socket) => {
  console.log('Chat client connected:', socket.id);

  socket.on('join', (userId: string) => {
    socket.join(userId);
    console.log(`User ${userId} joined room`);
  });

  socket.on('private_message', async (data: { senderId: string; receiverId: string; content: string; bookingId?: string }) => {
    const { senderId, receiverId, content, bookingId } = data;
    io.to(receiverId).emit('new_message', {
      id: `socket_${Date.now()}`,
      senderId,
      receiverId,
      content,
      bookingId,
      isRead: false,
      createdAt: new Date().toISOString(),
      sender: { id: senderId, name: 'User' },
      receiver: { id: receiverId, name: 'User' },
    });
  });

  socket.on('typing', (data: { senderId: string; receiverId: string }) => {
    socket.to(data.receiverId).emit('user_typing', { senderId: data.senderId });
  });

  socket.on('disconnect', () => {
    console.log('Chat client disconnected:', socket.id);
  });
});

io.listen(3004);
console.log('Chat service running on port 3004');