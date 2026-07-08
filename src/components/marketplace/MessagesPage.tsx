'use client';

import { useState, useEffect, useRef } from 'react';
import { useAppStore, ConversationData, MessageData } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, MessageSquare, ArrowLeft, Search, User } from 'lucide-react';

function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

function formatMessageTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function MessagesPage() {
  const { user, chatWithUserId, setAuthModalOpen } = useAppStore();
  const [conversations, setConversations] = useState<ConversationData[]>([]);
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ConversationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    setLoadingConversations(true);
    fetch(`/api/messages?userId=${user.id}`)
      .then((res) => res.json())
      .then((data: ConversationData[]) => {
        setConversations(data);
        // Auto-select: chatWithUserId takes priority, else first conversation
        if (chatWithUserId) {
          const match = data.find((c) => c.otherUser.id === chatWithUserId);
          if (match) {
            setSelectedConversation(match);
            setShowMobileChat(true);
          }
        } else if (data.length > 0) {
          setSelectedConversation(data[0]);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingConversations(false));
  }, [user, chatWithUserId]);

  useEffect(() => {
    if (!user || !selectedConversation) return;
    setLoadingMessages(true);
    fetch(`/api/messages?user1=${user.id}&user2=${selectedConversation.otherUser.id}`)
      .then((res) => res.json())
      .then((data: MessageData[]) => {
        setMessages(data);
      })
      .catch(() => {})
      .finally(() => setLoadingMessages(false));
  }, [user, selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectConversation = (convo: ConversationData) => {
    setSelectedConversation(convo);
    setShowMobileChat(true);
  };

  const handleBack = () => {
    setShowMobileChat(false);
  };

  const handleSendMessage = async () => {
    if (!user || !selectedConversation || !newMessage.trim()) return;

    const content = newMessage.trim();
    setNewMessage('');
    setSendingMessage(true);

    const optimisticMessage: MessageData = {
      id: `temp-${Date.now()}`,
      senderId: user.id,
      receiverId: selectedConversation.otherUser.id,
      content,
      isRead: false,
      createdAt: new Date().toISOString(),
      sender: { id: user.id, name: user.name, avatar: user.avatar || null },
      receiver: {
        id: selectedConversation.otherUser.id,
        name: selectedConversation.otherUser.name,
        avatar: selectedConversation.otherUser.avatar,
      },
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.id,
          receiverId: selectedConversation.otherUser.id,
          content,
        }),
      });
      const savedMessage: MessageData = await res.json();
      setMessages((prev) => prev.map((m) => (m.id === optimisticMessage.id ? savedMessage : m)));

      // Update last message in conversation list optimistically
      setConversations((prev) =>
        prev.map((c) =>
          c.otherUser.id === selectedConversation.otherUser.id
            ? { ...c, lastMessage: savedMessage, unreadCount: 0 }
            : c
        )
      );
    } catch {
      // Remove optimistic message on failure
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
      setNewMessage(content);
    } finally {
      setSendingMessage(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.otherUser.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
          <MessageSquare className="w-8 h-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Sign in to view messages</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          You need to be signed in to send and receive messages from service providers.
        </p>
        <Button
          onClick={() => setAuthModalOpen('login')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-80px)] border border-gray-200 rounded-xl overflow-hidden bg-white">
      {/* Conversation List Sidebar */}
      <div
        className={`w-full md:w-80 lg:w-96 border-r border-gray-200 flex flex-col shrink-0 ${
          showMobileChat && selectedConversation ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
        </div>

        {/* Conversation List */}
        <ScrollArea className="flex-1">
          {loadingConversations ? (
            <div className="p-4 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <MessageSquare className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'No conversations found' : 'No messages yet'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredConversations.map((convo) => {
                const isActive = selectedConversation?.otherUser.id === convo.otherUser.id;
                return (
                  <button
                    key={convo.otherUser.id}
                    onClick={() => handleSelectConversation(convo)}
                    className={`w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-gray-50 ${
                      isActive ? 'bg-emerald-50 border-l-2 border-l-emerald-500' : 'border-l-2 border-l-transparent'
                    }`}
                  >
                    <Avatar className="h-11 w-11 shrink-0">
                      <AvatarFallback
                        className={`text-sm font-medium ${
                          isActive ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {getInitials(convo.otherUser.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium truncate ${
                            isActive ? 'text-emerald-900' : 'text-gray-900'
                          }`}
                        >
                          {convo.otherUser.name}
                        </span>
                        {convo.lastMessage && (
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatTimeAgo(convo.lastMessage.createdAt)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-sm text-muted-foreground truncate">
                          {convo.lastMessage
                            ? convo.lastMessage.content.length > 40
                              ? convo.lastMessage.content.slice(0, 40) + '...'
                              : convo.lastMessage.content
                            : 'No messages yet'}
                        </p>
                        {convo.unreadCount > 0 && (
                          <Badge className="shrink-0 bg-red-500 text-white text-[10px] h-5 min-w-5 px-1.5 flex items-center justify-center rounded-full">
                            {convo.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          showMobileChat && selectedConversation ? 'flex' : 'hidden md:flex'
        }`}
      >
        {!selectedConversation ? (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-4">
            <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center">
              <MessageSquare className="w-10 h-10 text-emerald-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-700">Select a conversation</h3>
            <p className="text-sm text-muted-foreground text-center max-w-xs">
              Choose a conversation from the list to start messaging
            </p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 p-4 border-b border-gray-200 bg-white">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden shrink-0"
                onClick={handleBack}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="relative">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-emerald-600 text-white text-sm font-medium">
                    {getInitials(selectedConversation.otherUser.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {selectedConversation.otherUser.name}
                </h3>
                <p className="text-xs text-emerald-600 font-medium">Online</p>
              </div>
            </div>

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4">
              {loadingMessages ? (
                <div className="space-y-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex gap-2 ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}
                    >
                      {i % 2 === 0 && <Skeleton className="h-8 w-8 rounded-full shrink-0" />}
                      <div className="space-y-1">
                        <Skeleton
                          className={`h-10 ${i % 2 === 0 ? 'w-56' : 'w-48'} rounded-2xl`}
                        />
                        <Skeleton className="h-3 w-12" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-16 gap-3">
                  <User className="w-12 h-12 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">No messages yet. Say hello!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => {
                    const isSender = msg.senderId === user.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-2 ${isSender ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isSender && (
                          <Avatar className="h-8 w-8 shrink-0 mt-auto">
                            <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-medium">
                              {getInitials(msg.sender.name)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div className={`max-w-[75%] space-y-1 ${isSender ? 'items-end' : 'items-start'}`}>
                          <div
                            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                              isSender
                                ? 'bg-emerald-600 text-white rounded-br-md'
                                : 'bg-gray-100 text-gray-900 rounded-bl-md'
                            }`}
                          >
                            {msg.content}
                          </div>
                          <p
                            className={`text-[11px] text-muted-foreground px-1 ${
                              isSender ? 'text-right' : 'text-left'
                            }`}
                          >
                            {formatMessageTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <Input
                  ref={inputRef}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message..."
                  disabled={sendingMessage}
                  className="flex-1 bg-gray-50 border-gray-200 focus:bg-white"
                />
                <Button
                  type="submit"
                  disabled={!newMessage.trim() || sendingMessage}
                  size="icon"
                  className="shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}