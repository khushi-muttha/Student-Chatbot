import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Chip,
  LinearProgress,
  Tooltip,
} from '@mui/material';
import {
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
  Slideshow as PptIcon,
  Article as TxtIcon,
  Delete as DeleteIcon,
  CheckCircle as ReadyIcon,
  Error as ErrorIcon,
  HourglassEmpty as ProcessingIcon,
} from '@mui/icons-material';
import { formatFileSize, formatRelativeDate } from '../../utils/formatters';

const typeIcons = {
  pdf: <PdfIcon color="error" />,
  docx: <DocIcon color="primary" />,
  pptx: <PptIcon color="warning" />,
  txt: <TxtIcon color="info" />,
};

const statusConfig = {
  ready: { color: 'success', icon: <ReadyIcon fontSize="small" />, label: 'Ready' },
  processing: { color: 'warning', icon: <ProcessingIcon fontSize="small" />, label: 'Processing' },
  uploading: { color: 'info', icon: <ProcessingIcon fontSize="small" />, label: 'Uploading' },
  queued: { color: 'info', icon: <ProcessingIcon fontSize="small" />, label: 'Queued' },
  error: { color: 'error', icon: <ErrorIcon fontSize="small" />, label: 'Error' },
};

export default function DocumentCard({ document, onDelete }) {
  const status = statusConfig[document.status] || statusConfig.error;
  const isProcessing = ['uploading', 'queued', 'processing'].includes(document.status);

  return (
    <Card
      sx={{
        position: 'relative',
        '&:hover .delete-btn': { opacity: 1 },
      }}
    >
      {isProcessing && (
        <LinearProgress
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            borderRadius: '12px 12px 0 0',
          }}
        />
      )}
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
          <Box sx={{ mt: 0.5 }}>
            {typeIcons[document.file_type] || typeIcons.txt}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap>
              {document.filename}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              {formatFileSize(document.file_size)}
              {document.page_count && ` | ${document.page_count} pages`}
              {document.chunk_count > 0 && ` | ${document.chunk_count} chunks`}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Chip
                icon={status.icon}
                label={status.label}
                size="small"
                color={status.color}
                variant="outlined"
                sx={{ height: 22, fontSize: '0.7rem' }}
              />
              <Typography variant="caption" color="text.secondary">
                {formatRelativeDate(document.created_at)}
              </Typography>
            </Box>
            {document.error_message && (
              <Typography variant="caption" color="error" display="block" mt={0.5}>
                {document.error_message}
              </Typography>
            )}
          </Box>
          <Tooltip title="Delete document">
            <IconButton
              className="delete-btn"
              size="small"
              onClick={() => onDelete?.(document.id)}
              sx={{ opacity: 0, transition: 'opacity 0.2s' }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
}
