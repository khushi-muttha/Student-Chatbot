import { useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import MessageBubble from './MessageBubble';
import EmptyState from '../common/EmptyState';
import { Chat as ChatIcon } from '@mui/icons-material';

export default function MessageList({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!messages || messages.length === 0) {
    return (
      <EmptyState
        icon={<ChatIcon sx={{ fontSize: 64 }} />}
        title="Start a conversation"
        description="Upload documents and ask questions about them. I'll answer using only your study materials."
      />
    );
  }

  return (
    <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </Box>
  );
}
