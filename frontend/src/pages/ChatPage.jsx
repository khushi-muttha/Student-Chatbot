import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Chip, Stack } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import MessageList from '../components/chat/MessageList';
import ChatInput from '../components/chat/ChatInput';
import DocumentSelector from '../components/documents/DocumentSelector';
import useChat from '../hooks/useChat';
import useChatStore from '../store/chatStore';
import useDocumentStore from '../store/documentStore';
import useUiStore from '../store/uiStore';

export default function ChatPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { messages, isStreaming, connected, suggestions, sendQuestion } = useChat();
  const { activeSessionId, createNewSession, setActiveSession, fetchSessions } = useChatStore();
  const { fetchDocuments } = useDocumentStore();
  const { selectedDocumentIds, setSelectedDocumentIds } = useUiStore();

  useEffect(() => {
    fetchSessions();
    fetchDocuments();
  }, [fetchSessions, fetchDocuments]);

  useEffect(() => {
    if (sessionId && sessionId !== activeSessionId) {
      setActiveSession(sessionId);
    }
  }, [sessionId, activeSessionId, setActiveSession]);

  const handleNewSession = async () => {
    const session = await createNewSession();
    if (session) navigate(`/chat/${session.id}`);
  };

  if (!activeSessionId) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          minHeight: 400,
        }}
      >
        <Typography variant="h5" gutterBottom color="text.secondary">
          No active chat session
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Create a new session to start chatting with your documents
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleNewSession}>
          New Chat Session
        </Button>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 112px)',
      }}
    >
      {/* Document filter bar */}
      <Box sx={{ px: 2, py: 1, borderBottom: '1px solid rgba(108, 99, 255, 0.1)' }}>
        <DocumentSelector
          selectedIds={selectedDocumentIds}
          onChange={setSelectedDocumentIds}
          label="Filter by documents (optional)"
        />
      </Box>

      {/* Messages */}
      <MessageList messages={messages} />

      {/* Input */}
      <ChatInput
        onSend={sendQuestion}
        disabled={isStreaming || !connected}
        suggestions={suggestions}
      />
    </Box>
  );
}
