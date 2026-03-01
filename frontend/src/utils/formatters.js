import { format, formatDistanceToNow } from 'date-fns';

export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

export function formatDate(dateString) {
  return format(new Date(dateString), 'MMM d, yyyy HH:mm');
}

export function formatRelativeDate(dateString) {
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
}

export function formatConfidence(score) {
  return `${Math.round(score * 100)}%`;
}
