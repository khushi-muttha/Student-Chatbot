import api from './api';

export async function generateMindMap(documentId, maxDepth = 3, maxTopics = 8) {
  const response = await api.post('/api/v1/mindmap/generate', {
    document_id: documentId,
    max_depth: maxDepth,
    max_topics: maxTopics,
  });
  return response.data;
}

export async function generateQueryMindMap(question, documentIds) {
  const response = await api.post('/api/v1/mindmap/query', {
    question,
    document_ids: documentIds,
  });
  return response.data;
}
