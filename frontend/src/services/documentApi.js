import api from './api';

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/api/v1/documents/upload', formData, {
    headers: { 'Content-Type': undefined },
    timeout: 300000,
  });
  return response.data;
}

export async function getDocuments() {
  const response = await api.get('/api/v1/documents');
  return response.data;
}

export async function getDocument(docId) {
  const response = await api.get(`/api/v1/documents/${docId}`);
  return response.data;
}

export async function getDocumentStatus(docId) {
  const response = await api.get(`/api/v1/documents/${docId}/status`);
  return response.data;
}

export async function deleteDocument(docId) {
  const response = await api.delete(`/api/v1/documents/${docId}`);
  return response.data;
}
