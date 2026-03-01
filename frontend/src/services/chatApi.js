import api from './api';

export async function sendMessage(sessionId, question, documentIds = null) {
  const response = await api.post('/api/v1/chat', {
    session_id: sessionId,
    question,
    document_ids: documentIds,
  });
  return response.data;
}

export async function getSessions() {
  const response = await api.get('/api/v1/chat/sessions');
  return response.data;
}

export async function createSession(title = null, documentIds = []) {
  const response = await api.post('/api/v1/chat/sessions', {
    title,
    document_ids: documentIds,
  });
  return response.data;
}

export async function getSessionHistory(sessionId) {
  const response = await api.get(`/api/v1/chat/sessions/${sessionId}`);
  return response.data;
}

export async function deleteSession(sessionId) {
  const response = await api.delete(`/api/v1/chat/sessions/${sessionId}`);
  return response.data;
}
