import api from './api';

export async function compareDocuments(question, documentIds) {
  const response = await api.post('/api/v1/comparison', {
    question,
    document_ids: documentIds,
  });
  return response.data;
}
