export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
export const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

export const ALLOWED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'text/plain': ['.txt'],
};

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export const FILE_TYPE_ICONS = {
  pdf: 'PictureAsPdf',
  docx: 'Description',
  pptx: 'Slideshow',
  txt: 'Article',
};

export const CONFIDENCE_COLORS = {
  high: '#4CAF50',
  medium: '#FF9800',
  low: '#F44336',
  uncertain: '#9E9E9E',
};

export const CONFIDENCE_LABELS = {
  high: 'High Confidence',
  medium: 'Medium Confidence',
  low: 'Low Confidence',
  uncertain: 'Uncertain',
};

export const MINDMAP_NODE_COLORS = {
  root: '#6C63FF',
  topic: '#9C27B0',
  subtopic: '#00BCD4',
  detail: '#78909C',
};
