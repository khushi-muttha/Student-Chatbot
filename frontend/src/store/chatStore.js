import { create } from 'zustand';
import { getSessions, createSession, deleteSession, getSessionHistory } from '../services/chatApi';

const useChatStore = create((set, get) => ({
  sessions: [],
  activeSessionId: null,
  messages: [],
  isStreaming: false,
  loading: false,
  error: null,

  fetchSessions: async () => {
    try {
      const sessions = await getSessions();
      set({ sessions });
    } catch (err) {
      set({ error: err.message });
    }
  },

  createNewSession: async (title, documentIds) => {
    try {
      const session = await createSession(title, documentIds);
      set((state) => ({
        sessions: [session, ...state.sessions],
        activeSessionId: session.id,
        messages: [],
      }));
      return session;
    } catch (err) {
      set({ error: err.message });
      return null;
    }
  },

  setActiveSession: async (sessionId) => {
    set({ activeSessionId: sessionId, loading: true, messages: [] });
    try {
      const history = await getSessionHistory(sessionId);
      set({
        messages: history.messages.map((msg) => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          sources: msg.sources ? JSON.parse(msg.sources) : [],
          confidence_score: msg.confidence_score,
          created_at: msg.created_at,
        })),
        loading: false,
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  addMessage: (message) => {
    set((state) => ({ messages: [...state.messages, message] }));
  },

  updateLastMessage: (updates) => {
    set((state) => {
      const msgs = [...state.messages];
      if (msgs.length > 0) {
        msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], ...updates };
      }
      return { messages: msgs };
    });
  },

  appendToLastMessage: (token) => {
    set((state) => {
      const msgs = [...state.messages];
      if (msgs.length > 0) {
        msgs[msgs.length - 1] = {
          ...msgs[msgs.length - 1],
          content: (msgs[msgs.length - 1].content || '') + token,
        };
      }
      return { messages: msgs };
    });
  },

  setStreaming: (isStreaming) => set({ isStreaming }),

  removeSession: async (sessionId) => {
    try {
      await deleteSession(sessionId);
      set((state) => ({
        sessions: state.sessions.filter((s) => s.id !== sessionId),
        activeSessionId:
          state.activeSessionId === sessionId ? null : state.activeSessionId,
        messages: state.activeSessionId === sessionId ? [] : state.messages,
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },
}));

export default useChatStore;
