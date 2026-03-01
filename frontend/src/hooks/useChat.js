import { useCallback, useState } from 'react';
import useChatStore from '../store/chatStore';
import useUiStore from '../store/uiStore';
import useWebSocket from './useWebSocket';

export default function useChat() {
  const {
    activeSessionId,
    messages,
    isStreaming,
    addMessage,
    appendToLastMessage,
    updateLastMessage,
    setStreaming,
  } = useChatStore();

  const { selectedDocumentIds } = useUiStore();
  const [suggestions, setSuggestions] = useState([]);

  const handleWsMessage = useCallback(
    (data) => {
      switch (data.type) {
        case 'stream_start':
          addMessage({
            id: data.message_id || Date.now().toString(),
            role: 'assistant',
            content: '',
            sources: [],
            confidence: null,
          });
          setStreaming(true);
          break;

        case 'stream_token':
          appendToLastMessage(data.token);
          break;

        case 'stream_end':
          setStreaming(false);
          break;

        case 'sources':
          updateLastMessage({ sources: data.data || [] });
          break;

        case 'confidence':
          updateLastMessage({ confidence: data.data });
          break;

        case 'suggestions':
          setSuggestions(data.data || []);
          break;

        case 'error':
          setStreaming(false);
          addMessage({
            id: Date.now().toString(),
            role: 'assistant',
            content: `Error: ${data.data}`,
            sources: [],
            confidence: null,
          });
          break;
      }
    },
    [addMessage, appendToLastMessage, updateLastMessage, setStreaming]
  );

  const { connected, sendMessage: wsSend } = useWebSocket(
    activeSessionId,
    handleWsMessage
  );

  const sendQuestion = useCallback(
    (question) => {
      if (!question.trim() || !activeSessionId || isStreaming) return;

      // Add user message
      addMessage({
        id: Date.now().toString(),
        role: 'user',
        content: question,
      });

      setSuggestions([]);

      // Send via WebSocket
      wsSend({
        type: 'question',
        content: question,
        document_ids: selectedDocumentIds.length > 0 ? selectedDocumentIds : null,
      });
    },
    [activeSessionId, isStreaming, addMessage, wsSend, selectedDocumentIds]
  );

  return {
    messages,
    isStreaming,
    connected,
    suggestions,
    sendQuestion,
  };
}
